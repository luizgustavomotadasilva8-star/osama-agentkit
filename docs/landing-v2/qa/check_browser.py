"""Optional release QA. See ../audit-v2.1.md for prerequisites and invocation."""
import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[3]
CATALOG = json.loads((ROOT / "docs/landing-v2/translations.json").read_text())
STORAGE = "osama-agentkit.locale.v2"
SIZES = [(320, 740), (390, 844), (768, 1024), (1440, 900)]
# Area checks deliberately exclude decoration and intentional nested targets.
GEOMETRY = """() => {
  const issues = [];
  const rect = el => el.getBoundingClientRect();
  const visible = el => el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden';
  const targets = [...document.querySelectorAll('a,button')].filter(el => visible(el) && !el.matches('.skip'));
  if (document.documentElement.scrollWidth > innerWidth) issues.push('horizontal overflow');
  for (const el of targets) {
    const a = rect(el);
    if (a.width < 43.9 || a.height < 43.9) issues.push('target size: ' + el.textContent.trim());
    if (a.left < -1 || a.right > innerWidth+1) issues.push('offscreen: ' + el.textContent.trim());
    for (const other of targets.slice(targets.indexOf(el)+1)) {
      const b = rect(other);
      if (Math.min(a.right,b.right)-Math.max(a.left,b.left)>1 &&
          Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1) issues.push('overlap: '+el.textContent+' / '+other.textContent);
    }
  }
  const blocks = [...document.querySelectorAll('h1,h2,.lead,.drawing,.hero .actions,.skill code,.skill span,.metrics dt,.metrics dd,.terminal li,pre')].filter(visible);
  for (const [i,el] of blocks.entries()) {
    const a = rect(el);
    if (el.scrollWidth > el.clientWidth+1 && getComputedStyle(el).display !== 'inline') issues.push('clipped: '+el.className+' '+el.textContent.trim().slice(0,40));
    for (const other of blocks.slice(i+1)) {
      if (el.contains(other) || other.contains(el)) continue;
      const b = rect(other);
      if (Math.min(a.right,b.right)-Math.max(a.left,b.left)>1 && Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1) issues.push('content overlap: '+el.tagName+' / '+other.tagName);
    }
  }
  return issues;
}"""
BINDINGS = """copy => {
  const problems = [];
  for (const [attr,prop] of [['data-i18n',null],['data-i18n-content','content'],['data-i18n-aria','aria-label']]) {
    for (const el of document.querySelectorAll('['+attr+']')) {
      if ((prop ? el.getAttribute(prop) : el.textContent) !== copy[el.getAttribute(attr)]) problems.push(el.getAttribute(attr));
    }
  }
  return problems;
}"""
PERF = """() => {
  const nav = performance.getEntriesByType('navigation')[0];
  const resources = performance.getEntriesByType('resource');
  return {loadMs: Math.round(nav.loadEventEnd), decodedBytes: nav.decodedBodySize + resources.reduce((n,r)=>n+r.decodedBodySize,0),
    externalRequests: resources.filter(r=>new URL(r.name).origin!==location.origin).length,
    resourceCount: resources.length+1};
}"""


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


def check_matrix(browser, url, axe, output):
    rows = []
    for width, height in SIZES:
        for locale, copy in CATALOG.items():
            with browser.new_context(viewport={"width": width, "height": height}, locale=locale) as ctx:
                page = ctx.new_page()
                errors, bad_responses = [], []
                page.on("pageerror", lambda exc: errors.append(str(exc)))
                page.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" else None)
                page.on("response", lambda r: bad_responses.append([r.status, r.url]) if r.status >= 400 else None)
                page.on("requestfailed", lambda r: bad_responses.append([r.failure, r.url]))
                page.goto(url, wait_until="networkidle")
                assert page.locator("html").get_attribute("lang") == locale
                assert page.locator("html").get_attribute("data-theme") == locale
                assert page.title() == copy["meta.title"]
                assert page.locator(".locale-picker [aria-pressed=true]").get_attribute("data-locale") == locale
                assert page.evaluate(BINDINGS, copy) == []
                assert page.locator('a[href^="#"]').evaluate_all("(els) => els.every(e=>document.getElementById(e.hash.slice(1)))")
                perf = page.evaluate(PERF)
                layout = page.evaluate(GEOMETRY)
                page.screenshot(path=output / f"{locale}-{width}.png", full_page=True)
                if width == 1440:
                    page.screenshot(path=output / f"{locale}-hero.png")
                page.add_script_tag(path=axe)
                result = page.evaluate("""async () => {
                  const r = await axe.run(document, {runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22a','wcag22aa']}});
                  return {version:axe.version, violations:r.violations.map(v=>({rule:v.id,targets:v.nodes.map(n=>n.target)})),
                          incomplete:r.incomplete.map(v=>({rule:v.id,targets:v.nodes.map(n=>n.target)}))};
                }""")
                # Resize text independently of the viewport, in addition to the 320px reflow case.
                page.add_style_tag(content="html{font-size:200%}")
                enlarged = page.evaluate(GEOMETRY)
                row = dict(locale=locale, width=width, height=height, layout=layout, text200=enlarged,
                           accessibility=result, errors=errors, httpErrors=bad_responses, performance=perf)
                rows.append(row)
                print(locale, width, "layout", layout, "200%", enlarged, "axe", result["violations"], flush=True)
    return rows


def interactions(browser, url):
    outcomes = []
    with browser.new_context(locale="en-US", permissions=["clipboard-read","clipboard-write"]) as ctx:
        page = ctx.new_page()
        page.goto(url)
        page.keyboard.press("Tab")
        assert page.locator(".skip").evaluate("e=>e === document.activeElement && e.getBoundingClientRect().top>=0")
        page.keyboard.press("Enter")
        assert page.locator("#main").evaluate("e=>e === document.activeElement")
        page.goto(url)
        page.reload()
        for target in page.locator("a, button").all():
            if target.is_visible():
                page.keyboard.press("Tab")
                assert target.evaluate("e=>e===document.activeElement && getComputedStyle(e).outlineStyle!=='none'"), target.text_content()
        outcomes.append("Skip link and complete visible keyboard focus order")
        commands = page.locator("#commands").text_content()
        initial_links = page.locator("a").evaluate_all("(els)=>els.map(e=>e.getAttribute('href'))")
        page.goto(url+"#top")
        page.evaluate("window.qaDocument = document")
        for i,(a,b) in enumerate((a,b) for a in CATALOG for b in CATALOG if a!=b):
            page.locator(f'[data-locale="{a}"]').click()
            target = page.locator(f'[data-locale="{b}"]')
            target.focus()
            scroll_before = page.evaluate("scrollY")
            page.keyboard.press("Space" if i%2 else "Enter")
            assert page.evaluate(BINDINGS,CATALOG[b]) == []
            assert target.get_attribute("aria-pressed") == "true"
            assert page.locator("#locale-status").text_content() == CATALOG[b]["locale.changed"]
            assert page.evaluate("document === window.qaDocument && location.hash === '#top'")
            assert page.evaluate("scrollY") == scroll_before
            assert target.evaluate("e=>document.activeElement===e")
            assert page.locator("#commands").text_content() == commands
            assert page.locator("a").evaluate_all("(els)=>els.map(e=>e.getAttribute('href'))") == initial_links
            assert page.evaluate("(key)=>localStorage.getItem(key)",STORAGE) == b
            page.locator("#copy").click()
            page.wait_for_function("(s)=>document.querySelector('#copy-status').textContent===s",arg=CATALOG[b]["copy.ok"])
            assert page.evaluate("navigator.clipboard.readText()") == commands
            outcomes.append(f"{a} → {b} with native keyboard activation and exact clipboard")
        page.reload()
        assert page.locator("html").get_attribute("lang") == b
        page.evaluate("(key)=>localStorage.setItem(key,'invalid')",STORAGE)
        page.reload()
        assert page.locator("html").get_attribute("lang") == "en-US"
        page.emulate_media(reduced_motion="reduce")
        page.locator('[data-locale="es-ES"]').click()
        assert page.evaluate("getComputedStyle(document.body).transitionDuration==='0s' && getComputedStyle(document.documentElement).scrollBehavior==='auto'")
        outcomes.append("Persisted and invalid preferences on reload; reduced motion")
    with browser.new_context(locale="pt-PT") as ctx:
        ctx.add_init_script("""Object.defineProperty(window,'localStorage',{get(){throw new Error('Storage disabled for QA')}})""")
        page=ctx.new_page()
        page.goto(url)
        assert page.locator("html").get_attribute("lang") == "pt-BR"
        page.locator('[data-locale="es-ES"]').click()
        assert page.locator("html").get_attribute("lang") == "es-ES"
        # Deterministic permission refusal to exercise the error message.
        page.evaluate("Object.defineProperty(navigator.clipboard,'writeText',{value:async()=>{throw new Error('Denied for QA')}})")
        page.locator("#copy").click()
        page.wait_for_function("(s)=>document.querySelector('#copy-status').textContent===s",arg=CATALOG["es-ES"]["copy.error"])
        page.locator('[data-locale="pt-BR"]').click()
        assert page.locator("#copy-status").text_content() == ""
        outcomes.append("Blocked storage, regional browser preference, simulated clipboard refusal and feedback reset")
    with browser.new_context(java_script_enabled=False,locale="pt-BR") as ctx:
        page=ctx.new_page()
        page.goto(url)
        assert page.title()==CATALOG['en-US']['meta.title']
        assert page.locator("html").get_attribute("lang") == "en-US"
        assert page.locator("#locale-picker").is_hidden() and page.locator("#copy").is_hidden()
        assert page.locator(".skill").count() == 10
        assert page.locator("#commands").inner_text() == commands
        page.locator('nav [href="#start"]').click()
        assert page.url.endswith("#start")
        outcomes.append("English fallback, catalog, visible commands and quick-start navigation without JavaScript")
    return outcomes


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--browser",help="Chromium executable, or omit for Playwright Chromium")
    parser.add_argument("--axe",required=True,type=Path,help="Installed axe-core/axe.min.js")
    parser.add_argument("--output",required=True,type=Path)
    args=parser.parse_args()
    args.output.mkdir(parents=True,exist_ok=True)
    with ThreadingHTTPServer(("127.0.0.1",0), partial(Handler,directory=ROOT/"site")) as server:
        Thread(target=server.serve_forever,daemon=True).start()
        url=f"http://127.0.0.1:{server.server_port}/"
        with sync_playwright() as pw:
            browser=pw.chromium.launch(executable_path=args.browser)
            report={"browser":browser.version,"matrix":check_matrix(browser,url,args.axe,args.output)}
            (args.output/"results.json").write_text(json.dumps(report,indent=2)+"\n")
            report["interactions"]=interactions(browser,url)
            (args.output/"results.json").write_text(json.dumps(report,indent=2)+"\n")
            browser.close()
        server.shutdown()
    if any(r["layout"] or r["text200"] or r["accessibility"]["violations"] or r["errors"] or r["httpErrors"] or r["performance"]["externalRequests"] for r in report["matrix"]):
        raise SystemExit("Browser matrix contains findings; see results.json")


if __name__ == "__main__":
    main()

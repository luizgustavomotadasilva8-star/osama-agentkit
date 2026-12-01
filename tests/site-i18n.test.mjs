import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const source=read('site/i18n.js'),script=read('site/site.js'),html=read('site/index.html'),css=read('site/styles.css');
const expected=JSON.parse(read('docs/landing-v2/translations.json')),themes=JSON.parse(read('docs/landing-v2/themes.json'));
const context=vm.createContext({});vm.runInContext(source,context);const api=context.AgentKitI18n;
test('catalog parity and key coverage',()=>{assert.deepEqual(JSON.parse(JSON.stringify(api.catalog)),expected);for(const locale of api.supported){assert.deepEqual(Object.keys(expected[locale]).sort(),Object.keys(expected['en-US']).sort());for(const v of Object.values(expected[locale]))assert.ok(v.trim());}});
test('locale resolution and fallback',()=>{assert.equal(api.resolve('pt-BR',['en-US']),'pt-BR');assert.equal(api.resolve('invalid',['fr-FR','es-MX']),'es-ES');assert.equal(api.resolve(null,['pt-PT']),'pt-BR');assert.equal(api.resolve(null,['de-DE']),'en-US');assert.equal(api.resolve(null,['constructor']),'en-US');assert.equal(api.translate('invalid','hero.title1'),expected['en-US']['hero.title1']);});
test('all static binding keys and flags exist',()=>{const bindings=[...html.matchAll(/data-i18n(?:-aria|-content)?="([^"]+)"/g)].map(m=>m[1]);for(const key of bindings)assert.ok(Object.hasOwn(expected['en-US'],key),key);for(const key of Object.keys(expected['en-US']))if(!['locale.changed','copy.ok','copy.error'].includes(key))assert.ok(bindings.includes(key),key);for(const name of ['br','us','es'])assert.match(read('site/assets/flags/'+name+'.svg'),/<svg/);});
test('theme token parity and English fallback',()=>{for(const [locale,theme] of Object.entries(themes)){const block=css.split(':root[data-theme="'+locale+'"] {')[1].split('}')[0];for(const [key,val] of Object.entries(theme))assert.ok(block.includes('--'+(key==='onAccent'?'on-accent':key)+': '+val+';'));}assert.match(html,/lang="en-US" data-theme="en-US"/);assert.match(html,/<noscript>/);});
function harness({saved=null,blocked=false,languages=['en-US'],rejectCopy=false}={}){
 const make=(dataset={})=>({dataset,attrs:{},listeners:{},textContent:'',hidden:true,setAttribute(k,v){this.attrs[k]=v},addEventListener(k,v){this.listeners[k]=v}});
 const groups={'[data-i18n]':Object.keys(expected['en-US']).map(i18n=>make({i18n})),'[data-i18n-aria]':[make({i18nAria:'nav.label'})],'[data-i18n-content]':[make({i18nContent:'meta.description'})],'[data-locale]':Object.keys(expected).map(locale=>make({locale}))};
 const ids=Object.fromEntries(['#locale-picker','#locale-status','#copy','#copy-status','#commands'].map(k=>[k,make()]));ids['#commands'].textContent='npm run demo';let copied;const root={dataset:{}};const storage={getItem(){if(blocked)throw Error('denied');return saved},setItem(k,v){if(blocked)throw Error('denied');saved=v}};
 const ctx=vm.createContext({document:{documentElement:root,querySelector:k=>ids[k],querySelectorAll:k=>groups[k]},navigator:{languages,clipboard:{async writeText(v){if(rejectCopy)throw Error('denied');copied=v}}},localStorage:storage});
 vm.runInContext(source,ctx);vm.runInContext(script,ctx);
 return {root,ids,groups,select(locale){groups['[data-locale]'].find(x=>x.dataset.locale===locale).listeners.click()},saved:()=>saved,copied:()=>copied};
}
test('all six directed locale transitions update state and bindings',()=>{const h=harness();for(const [a,b] of [['en-US','pt-BR'],['pt-BR','es-ES'],['es-ES','en-US'],['en-US','es-ES'],['es-ES','pt-BR'],['pt-BR','en-US']]){h.select(a);h.select(b);assert.equal(h.root.lang,b);assert.equal(h.root.dataset.theme,b);assert.equal(h.saved(),b);for(const el of h.groups['[data-i18n]'])assert.equal(el.textContent,expected[b][el.dataset.i18n]);for(const el of h.groups['[data-locale]'])assert.equal(el.attrs['aria-pressed'],String(el.dataset.locale===b));assert.equal(h.groups['[data-i18n-aria]'][0].attrs['aria-label'],expected[b]['nav.label']);assert.equal(h.groups['[data-i18n-content]'][0].attrs.content,expected[b]['meta.description']);}assert.equal(h.ids['#locale-picker'].hidden,false);});
test('saved preference and blocked storage',()=>{assert.equal(harness({saved:'es-ES',languages:['pt-BR']}).root.lang,'es-ES');const h=harness({blocked:true,languages:['pt-BR']});assert.equal(h.root.lang,'pt-BR');h.select('es-ES');assert.equal(h.root.lang,'es-ES');});
test('clipboard preserves commands and localizes success or failure',async()=>{const h=harness();h.select('pt-BR');await h.ids['#copy'].listeners.click();assert.equal(h.copied(),'npm run demo');assert.equal(h.ids['#copy-status'].textContent,expected['pt-BR']['copy.ok']);h.select('es-ES');assert.equal(h.ids['#copy-status'].textContent,'');const denied=harness({rejectCopy:true});denied.select('es-ES');await denied.ids['#copy'].listeners.click();assert.equal(denied.ids['#copy-status'].textContent,expected['es-ES']['copy.error']);});

test('initial locale is applied before color transitions are enabled', () => {
  const page = harness({ saved: 'pt-BR' });
  assert.equal(page.root.dataset.theme, 'pt-BR');
  assert.equal(page.root.dataset.switching, undefined);
  page.select('es-ES');
  assert.equal(page.root.dataset.switching, 'enabled');
});

test('copy block matches the first-use guide and the catalog links match disk', () => {
  // HTML parsers normalize checkout line endings before copying textContent.
  const guide = read('docs/first-use.md').replace(/\r\n/g, '\n');
  const commands = html.replace(/\r\n/g, '\n').match(/<pre id="commands"><code>([\s\S]*?)<\/code><\/pre>/)[1];
  assert.equal(commands, guide.match(/```sh\n([\s\S]*?)\n```/)[1]);
  const skills = [...html.matchAll(/\/skills\/([a-z-]+)\/SKILL\.md"/g)].map(match => match[1]);
  assert.deepEqual(skills, Object.keys(expected['en-US']).filter(key => key.startsWith('skill.')).map(key => key.slice('skill.'.length)));
  for (const name of skills) assert.ok(read('skills/' + name + '/SKILL.md').includes('name: ' + name));
});

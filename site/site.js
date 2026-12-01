(function () {
  'use strict';

  const { supported, storageKey, resolve, translate } = globalThis.AgentKitI18n;
  const root = document.documentElement;
  const picker = document.querySelector('#locale-picker');
  const buttons = document.querySelectorAll('[data-locale]');
  const copy = document.querySelector('#copy');
  const commands = document.querySelector('#commands');
  const copyStatus = document.querySelector('#copy-status');
  const localeStatus = document.querySelector('#locale-status');

  let saved;
  try {
    saved = localStorage.getItem(storageKey);
  } catch {
    // Some privacy settings disable storage even on a first visit.
  }
  let active = resolve(saved, navigator.languages?.length ? navigator.languages : [navigator.language]);

  function applyLocale(locale, explicit = false) {
    if (!supported.includes(locale)) return;
    active = locale;
    if (explicit) root.dataset.switching = 'enabled';
    root.lang = locale;
    root.dataset.theme = locale;

    for (const el of document.querySelectorAll('[data-i18n]')) {
      el.textContent = translate(locale, el.dataset.i18n);
    }
    for (const el of document.querySelectorAll('[data-i18n-aria]')) {
      el.setAttribute('aria-label', translate(locale, el.dataset.i18nAria));
    }
    for (const el of document.querySelectorAll('[data-i18n-content]')) {
      el.setAttribute('content', translate(locale, el.dataset.i18nContent));
    }
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(button.dataset.locale === locale));
    }
    copyStatus.textContent = '';
    if (explicit) {
      try {
        localStorage.setItem(storageKey, locale);
      } catch {
        // Keep the active selection for this visit.
      }
      localeStatus.textContent = translate(locale, 'locale.changed');
    }
  }

  applyLocale(active);
  for (const button of buttons) {
    button.addEventListener('click', () => applyLocale(button.dataset.locale, true));
  }
  picker.hidden = false;

  if (typeof navigator.clipboard?.writeText === 'function') {
    copy.hidden = false;
    copy.addEventListener('click', async () => {
      let message = 'copy.ok';
      try {
        await navigator.clipboard.writeText(commands.textContent);
      } catch {
        message = 'copy.error';
      }
      copyStatus.textContent = translate(active, message);
    });
  }
})();

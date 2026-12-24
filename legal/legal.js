// Язык страницы: ?lang=…, иначе — язык телефона. Тема — как на устройстве.
(() => {
  const root = document.documentElement, dark = matchMedia('(prefers-color-scheme: dark)');
  const theme = () => { root.dataset.theme = dark.matches ? 'aura-dark' : 'aura'; root.dataset.mode = dark.matches ? 'dark' : 'light'; };
  theme(); dark.addEventListener('change', theme);
  const LANGS = ['uk', 'ru', 'en'], asked = new URLSearchParams(location.search).get('lang');
  const show = (l) => { root.lang = l; root.dataset.show = l; document.querySelectorAll('.tabs button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.to === l)); };
  show([asked, ...navigator.languages.map((x) => x.slice(0, 2))].find((l) => LANGS.includes(l)) || 'en');
  addEventListener('DOMContentLoaded', () => {
    show(root.dataset.show);
    document.querySelectorAll('.tabs button').forEach((b) => b.addEventListener('click', () => { show(b.dataset.to); history.replaceState(null, '', '?lang=' + b.dataset.to); }));
  });
})();

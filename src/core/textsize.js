// Размер текста iPhone (Настройки → Экран и яркость → Размер текста). Чем он больше, тем уже мы просим страницу:
// телефон растягивает её на весь экран, и крупнее становится всё сразу — буквы, кнопки, отступы. Уже 320 не бывает: на такой ширине проверены все экраны.
const BODY = 17;   // обычный размер текста в iOS
const NARROW = 320;
const BASE = 'initial-scale=1, viewport-fit=cover';

export const widthFor = (screenW, body) => (body > BODY ? Math.min(screenW, Math.max(NARROW, Math.round(screenW * BODY / body))) : screenW);

function bodySize() {
  if (!CSS.supports('font', '-apple-system-body')) return BODY;
  const i = document.createElement('i');
  i.style.cssText = 'font: -apple-system-body; position: absolute; visibility: hidden';
  document.body.append(i);
  const n = parseFloat(getComputedStyle(i).fontSize); i.remove();
  return n || BODY;
}

export function applyTextSize(body = bodySize()) {
  const meta = document.querySelector('meta[name="viewport"]'), w = Math.min(screen.width, screen.height), need = widthFor(w, body);
  const next = need < w ? `width=${need}, viewport-fit=cover` : `width=device-width, ${BASE}`;
  if (meta && meta.content !== next) meta.content = next;
}

export function watchTextSize() {
  applyTextSize();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) applyTextSize(); });
}

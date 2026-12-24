// Размер текста iPhone (Настройки → Экран и яркость → Размер текста). Чем он больше, тем уже мы просим страницу:
// телефон растягивает её на весь экран, и крупнее становится всё сразу — буквы, кнопки, отступы. Уже 320 не бывает: на такой ширине проверены все экраны.
const BODY = 17;   // обычный размер текста в iOS
const NARROW = 320;
const BASE = 'initial-scale=1, viewport-fit=cover';

export const widthFor = (w, body) => (body > BODY ? Math.min(w, Math.max(NARROW, Math.round(w * BODY / body))) : w);

function bodySize() {
  if (!CSS.supports('font', '-apple-system-body')) return BODY;
  const i = document.createElement('i');
  i.style.cssText = 'font: -apple-system-body; position: absolute; visibility: hidden';
  document.body.append(i);
  const n = parseFloat(getComputedStyle(i).fontSize); i.remove();
  return n || BODY;
}

// Ширина окна в точках экрана, какой бы ширины ни была страница: поворот её меняет, а на iPad окно бывает уже экрана (Split View)
const windowW = () => { const v = window.visualViewport; return v ? Math.round(v.width * v.scale) : screen.width; };

let size = BODY, now = 0;   // now — какую ширину страницы попросили; 0 — обычная
export function applyTextSize(body = (size = bodySize())) {
  const meta = document.querySelector('meta[name="viewport"]'), w = windowW(), need = widthFor(w, body), next = need < w ? need : 0;
  if (!meta || next === now || (next && now && Math.abs(next - now) < 4)) return;   // разница в пару точек — округление
  now = next;
  meta.content = next ? `width=${next}, viewport-fit=cover` : `width=device-width, ${BASE}`;
}

export function watchTextSize() {
  applyTextSize();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) applyTextSize(); });
  if (window.visualViewport) visualViewport.addEventListener('resize', () => applyTextSize(size));   // поворот, Split View
}

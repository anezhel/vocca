// Лёгкий тактильный отклик при нажатии на кнопки, как в приложениях (просьба дизайнера, 09.12.2026).
// iPhone: в Safari нет API вибрации. Работает обходной путь: нажатие на скрытый <input type="checkbox" switch>
// даёт системный отклик (iOS 18+; в iOS 17.4 переключатель есть, отклика нет). Сила одна, настроить нельзя;
// если в iOS выключено «Звуки и тактильные сигналы → Системные тактильные сигналы» — отклика не будет.
// Android: navigator.vibrate. Компьютер: ничего не происходит.
const TAPPABLE = 'button, a[href], [role="button"], [role="switch"], [role="tab"], .tw, .word-row, .learned-row__top';

let label = null;
function iosTick() {
  if (!label) {
    label = document.createElement('label');
    label.setAttribute('aria-hidden', 'true');
    label.style.cssText = 'position:fixed;left:-9999px;top:0;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none';
    const input = document.createElement('input');
    input.type = 'checkbox'; input.setAttribute('switch', ''); input.tabIndex = -1;
    label.appendChild(input);
    document.body.appendChild(label);
  }
  label.click();
}

const canVibrate = typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';
const isIOS = typeof navigator !== 'undefined' && (/iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));

export function haptic() {
  try {
    if (canVibrate) navigator.vibrate(10);
    else if (isIOS) iosTick();
  } catch (e) { /* без отклика — не страшно */ }
}

// Один слушатель на весь документ: отклик у любой нажатой кнопки. Отклик нужен внутри события нажатия — иначе Safari его не даёт.
export function initHaptics() {
  if (!canVibrate && !isIOS) return;
  document.addEventListener('click', (e) => {
    const el = e.target;
    if (!el || !el.closest || (label && label.contains(el))) return;   // наш скрытый переключатель
    const b = el.closest(TAPPABLE);
    if (!b || b.disabled || b.getAttribute('aria-disabled') === 'true') return;
    haptic();
  }, true);
}

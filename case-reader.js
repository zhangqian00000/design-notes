// Keep the theme's dialog, caption, focus handling and close controls.
document.addEventListener('DOMContentLoaded', () => {
  const dialog = document.querySelector('[data-td-image-zoom-dialog]');
  if (!dialog || !document.querySelector('.case-diagram')) return;
  const img = dialog.querySelector('[data-td-image-zoom-image]');
  const figure = img.closest('figure');
  const frame = document.createElement('div');
  const controls = document.createElement('div');
  frame.className = 'case-canvas';
  frame.tabIndex = 0;
  frame.setAttribute('aria-label', '架构图，放大后可上下左右滚动');
  controls.className = 'case-controls';
  img.before(frame);
  frame.append(img);
  figure.before(controls);
  dialog.classList.add('case-view');
  let step = 0;
  function setScale(level) {
    const rx = (frame.scrollLeft + frame.clientWidth / 2) / (frame.scrollWidth || 1);
    const ry = (frame.scrollTop + frame.clientHeight / 2) / (frame.scrollHeight || 1);
    step = Math.min(4, Math.max(0, level));
    frame.classList.toggle('is-zoomed', step > 0);
    if (step > 0) {
      const fit = Math.min(window.innerWidth - 42, (.85 * window.innerHeight - 80) * img.naturalWidth / img.naturalHeight, img.naturalWidth);
      frame.style.setProperty('--case-size', Math.round(fit * 1.6 ** step) + 'px');
      frame.scrollLeft = rx * frame.scrollWidth - frame.clientWidth / 2;
      frame.scrollTop = ry * frame.scrollHeight - frame.clientHeight / 2;
    }
    plus.disabled = step === 4;
    minus.disabled = reset.disabled = step === 0;
  }
  function button(label, onClick) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = label;
    btn.addEventListener('click', onClick);
    controls.append(btn);
    return btn;
  }
  const plus = button('放大', () => setScale(step + 1));
  const minus = button('缩小', () => setScale(step - 1));
  const reset = button('适应屏幕', () => setScale(0));
  dialog.addEventListener('close', () => setScale(0));
  dialog.addEventListener('keydown', event => {
    if (event.key === '+' || event.key === '=') setScale(step + 1);
    if (event.key === '-') setScale(step - 1);
    if (event.key === '0') setScale(0);
  });
  setScale(0);
});

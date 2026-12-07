/* Solo para el catálogo: muestras de color, selector de marca y toasts de ejemplo */
(() => {
  document.querySelectorAll('[data-swatch]').forEach((el) => el.style.setProperty('--c', `var(${el.dataset.swatch})`));
  const picker = document.querySelector('[data-brand-picker]');
  const current = getComputedStyle(document.documentElement).getPropertyValue('--brand').trim();
  if (/^#[0-9a-f]{6}$/i.test(current)) picker.value = current;
  picker.addEventListener('input', () => document.documentElement.style.setProperty('--brand', picker.value));
  document.querySelector('[data-sg-toast]').addEventListener('click', () => UI.toast('Cambios guardados', { action: 'Deshacer', onAction: () => UI.toast('Se deshizo') }));
  document.querySelector('[data-sg-toast-error]').addEventListener('click', () => UI.toast('No se pudo guardar. Probá de nuevo.', { type: 'error' }));
})();

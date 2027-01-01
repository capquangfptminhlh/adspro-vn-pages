const parts = document.querySelectorAll('[data-part]');
const entries = document.querySelectorAll('[data-area]');
function highlight() {
  const expanded = document.querySelector('[data-area][open]');
  parts.forEach(part => part.classList.toggle('is-on', part.dataset.part === expanded?.dataset.area));
}
entries.forEach(entry => entry.addEventListener('toggle', highlight));
highlight();

(() => {
  const menu = document.querySelector('.contents');
  const toggle = menu.querySelector('button');
  const links = Array.from(menu.querySelectorAll('a'));
  const headings = links.map(link => document.querySelector(link.hash));
  toggle.addEventListener('click', () => {
    toggle.setAttribute('aria-expanded', String(toggle.getAttribute('aria-expanded') !== 'true'));
  });
  links.forEach(link => link.addEventListener('click', () => toggle.setAttribute('aria-expanded', 'false')));
  let current = -1;
  function markSection() {
    let index = 0;
    headings.forEach((heading, i) => {
      if (heading.getBoundingClientRect().top <= 120) index = i;
    });
    if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
      index = headings.length - 1;
    }
    if (index === current) return;
    if (current >= 0) links[current].removeAttribute('aria-current');
    current = index;
    const link = links[current];
    link.setAttribute('aria-current', 'location');
    if (menu.scrollHeight > menu.clientHeight) {
      const y = link.offsetTop;
      if (y < menu.scrollTop || y + link.offsetHeight > menu.scrollTop + menu.clientHeight) {
        menu.scrollTop = y - menu.clientHeight / 2;
      }
    }
  }
  window.addEventListener('scroll', markSection, {passive:true});
  window.addEventListener('resize', markSection);
  markSection();
})();

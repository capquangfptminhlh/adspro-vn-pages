(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const flash = el => {
    if (!el || reduce.matches || !el.animate) return;
    el.animate([{opacity:.45,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:280,easing:'ease-out'});
  };
  const picked = document.querySelector('#picked');
  function update() {
    const checked = document.querySelector('input[name="nguong"]:checked');
    if (picked && checked) picked.textContent = checked.value;
  }
  addEventListener('pageshow',update);
  document.querySelectorAll('.choices input').forEach(input => input.addEventListener('change', () => {
    update();
    flash(picked || document.querySelector('#chosen'));
  }));
  document.querySelectorAll('#estimate .presets button').forEach(button => button.addEventListener('click',() => {
    flash(document.querySelector('#quickSpend'));
    flash(document.querySelector('#quickFee'));
  }));
  if (!reduce.matches && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(({target,isIntersecting}) => {
        if (!isIntersecting) return;
        observer.unobserve(target);
        if (!reduce.matches && target.animate) target.animate([{opacity:.35,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:420,easing:'ease-out'});
      });
    });
    document.querySelectorAll('.catalog a,.sample-info details,.product dl>div').forEach(el => observer.observe(el));
  }
})();

const walk = document.querySelector('#walk');
if (walk && walk.beginElement && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const marker = walk.parentElement;
  const route = document.querySelector('#walk-route');
  const startWalk = () => {
    marker.classList.add('moving');
    walk.beginElement();
  };
  walk.addEventListener('endEvent', () => marker.classList.remove('moving'));
  route.addEventListener('animationstart', startWalk, {once:true});
}

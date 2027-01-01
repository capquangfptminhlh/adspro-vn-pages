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


(() => {
  const triggers = document.querySelectorAll('.photo-open');
  if (!triggers.length || !window.HTMLDialogElement) return;
  const viewer = document.createElement('dialog');
  viewer.className = 'photo-view';
  viewer.setAttribute('aria-label','Ảnh chụp minh họa');
  viewer.innerHTML = '<header>Ảnh chụp minh họa<button type="button" autofocus>Đóng ×</button></header><img alt=""><footer><a target="_blank" rel="noopener noreferrer">Ảnh gốc</a><a target="_blank" rel="noopener noreferrer">Mở ảnh 2.000 px</a></footer>';
  document.body.append(viewer);
  const image = viewer.querySelector('img');
  const [credit, full] = viewer.querySelectorAll('a');
  viewer.querySelector('button').onclick = () => viewer.close();
  viewer.onclick = e => { if (e.target === viewer) viewer.close(); };
  triggers.forEach(link => {
    link.setAttribute('aria-haspopup','dialog');
    const open = e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      image.src = full.href = link.href;
      image.alt = link.previousElementSibling.alt;
      credit.textContent = link.dataset.credit + ' · Unsplash ↗';
      credit.href = link.dataset.source;
      viewer.showModal();
    };
    link.addEventListener('click',open);
    link.previousElementSibling.addEventListener('click',open);
    link.previousElementSibling.style.cursor = 'zoom-in';
  });
})();

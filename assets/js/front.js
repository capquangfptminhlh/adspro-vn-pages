(() => {
  function redirectMap() {
    if (location.hash === '#loi-ich-google-map') location.replace('/adspro-vn-pages/dich-vu-google-map.html#ho-so-mau');
  }
  redirectMap();
  window.addEventListener('hashchange', redirectMap);
  const request = new URLSearchParams(location.search).get('map');
  const note = document.querySelector('#fMsg');
  const mapNote = request === 'tao-moi' ? 'Tôi muốn nhận báo giá tạo hồ sơ Google Map mới.'
    : request === 'toi-uu' ? 'Tôi muốn nhận báo giá tối ưu hồ sơ Google Map đã có.' : '';
  if (!note.value && mapNote) note.value = mapNote;
  const picker = document.querySelector('.picker');
  const output = document.querySelector('#chosen');
  const threshold = document.querySelector('#fThreshold');
  const sync = () => {
    output.textContent = picker.elements.nguong.value;
  };
  if (threshold.value) picker.elements.nguong.value = threshold.value;
  picker.addEventListener('change', sync);
  threshold.addEventListener('change', () => {
    if (threshold.value) picker.elements.nguong.value = threshold.value;
    sync();
  });
  picker.addEventListener('submit', event => {
    event.preventDefault();
    threshold.value = picker.elements.nguong.value;
    const dest = new URL(location.href);
    if (mapNote && note.value === mapNote) note.value = '';
    dest.searchParams.delete('map');
    dest.searchParams.set('nguong', threshold.value);
    dest.hash = 'lien-he';
    history.replaceState(null, '', dest);
    document.querySelector('#lien-he').scrollIntoView();
    document.querySelector('#fName').focus({preventScroll:true});
  });
  window.addEventListener('pageshow',sync);
  sync();
})();

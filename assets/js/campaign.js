(() => {
  const buttons = document.querySelectorAll('#estimate [data-spend]');
  const money = new Intl.NumberFormat('vi-VN');
  function showAmount(id, amount) {
    document.getElementById(id).textContent = money.format(amount) + ' ₫';
  }
  function selectSpend(selected) {
    const spend = Number(selected.dataset.spend);
    const fee = Math.round(spend * 0.05);
    buttons.forEach(button => button.setAttribute('aria-pressed', String(button === selected)));
    showAmount('quickSpend', spend);
    showAmount('quickFee', fee);
    showAmount('googleSpend', spend);
    showAmount('managementFee', fee);
    showAmount('monthlyTotal', spend + fee);
  }
  buttons.forEach(button => button.addEventListener('click', () => selectSpend(button)));
})();

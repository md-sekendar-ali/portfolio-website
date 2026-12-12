(() => {
  const $ = (s, r = document) => [...r.querySelectorAll(s)];
  const boxes = $('.pick input'), sheets = $('.sheet'), tabs = $('.tabs button'), note = $('.note')[0], live = $('.live')[0];
  const money = n => n.toFixed(2);
  const set = (k, v) => $(`[data-v="${k}"]`).forEach(e => { e.textContent = v; });

  function bill(added) {
    const on = boxes.filter(b => b.checked).map(b => ({ name: b.value, price: +b.dataset.price }));
    const subtotal = on.reduce((t, x) => t + x.price, 0);
    const discount = subtotal > 150 ? 150 : 0, payable = subtotal - discount, received = Math.min(1000, payable);
    sheets.forEach(s => {
      const body = s.querySelector('.items tbody'), priced = !s.classList.contains('lab');
      body.replaceChildren(...on.map((x, i) => {
        const tr = document.createElement('tr');
        (priced ? [i + 1, x.name, money(x.price)] : [i + 1, x.name]).forEach(t => { const td = document.createElement('td'); td.textContent = t; tr.append(td); });
        if (x.name === added) tr.className = 'new';
        return tr;
      }));
    });
    set('subtotal', money(subtotal)); set('discount', money(discount)); set('payable', money(payable));
    set('received', money(received)); set('due', money(payable - received));
    live.textContent = live.dataset.text.replace('{n}', on.length).replace('{p}', money(payable));
  }
  boxes.forEach(b => b.addEventListener('change', () => bill(b.checked ? b.value : '')));

  function front(copy) {
    const order = ['customer', 'counter', 'lab'], at = order.indexOf(copy);
    sheets.forEach(s => { s.style.cssText = `--i:${(order.indexOf(s.dataset.copy) - at + 3) % 3}`; });
    tabs.forEach(t => { const me = t.dataset.copy === copy; t.setAttribute('aria-pressed', me); if (me) note.textContent = t.dataset.note; });
  }
  tabs.forEach(t => t.addEventListener('click', () => front(t.dataset.copy)));
  sheets.forEach(s => s.addEventListener('click', () => front(s.dataset.copy)));

  const goals = $('.goals button');
  goals.forEach(g => g.addEventListener('click', () => {
    goals.forEach(x => x.setAttribute('aria-pressed', x === g));
    $('[data-g]').forEach(e => { e.textContent = g.dataset[e.dataset.g]; });
  }));

  $('[data-copy-text]').forEach(b => b.addEventListener('click', async () => {
    const was = b.textContent;
    try { await navigator.clipboard.writeText(b.dataset.copyText); b.textContent = b.dataset.done; }
    catch { b.textContent = b.dataset.copyText; }
    setTimeout(() => { b.textContent = was; }, 2500);
  }));

  const still = matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData;
  if (!still && 'IntersectionObserver' in window) {
    const seen = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? e.target.play().catch(() => {}) : e.target.pause()), { threshold: .6 });
    $('.mosaic video').forEach(v => seen.observe(v));
  }
})();

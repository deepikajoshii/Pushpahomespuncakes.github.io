(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const WA = '919882710608';

  /* NAV */
  const toggle = $('.nav-toggle'), links = $('.nav-links');
  toggle.addEventListener('click', () => {
    toggle.setAttribute('aria-expanded', links.classList.toggle('open'));
  });
  links.addEventListener('click', e => {
    if (e.target.tagName === 'A') { links.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); }
  });

  /* HERO: sprinkles + drag-to-tilt cake */
  const hero = $('#heroCake'), cake = $('img', hero);
  const colors = ['#e59aae', '#f6d365', '#ffffff', '#c9a27a'];
  for (let i = 0; i < 18; i++) {
    const s = document.createElement('span');
    s.className = 'sprinkle';
    s.style.cssText = `left:${Math.random() * 100}%;--c:${colors[i % 4]};--d:${5 + Math.random() * 5}s;--x:${(Math.random() - .5) * 80}px;animation-delay:${-Math.random() * 9}s`;
    hero.appendChild(s);
  }
  const hint = document.createElement('span');
  hint.className = 'drag-hint'; hint.textContent = 'Drag me';
  hero.appendChild(hint);

  let dragging = false;
  const tilt = e => {
    const r = hero.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    cake.style.transform = `rotateY(${x * 32}deg) rotateX(${-y * 32}deg) scale(1.04)`;
  };
  const rest = () => { dragging = false; cake.style.transition = ''; cake.style.transform = ''; };
  hero.addEventListener('pointerdown', e => {
    dragging = true; hint.remove(); cake.style.transition = 'none'; tilt(e);
    hero.setPointerCapture(e.pointerId);
  });
  hero.addEventListener('pointermove', e => {
    if (dragging) tilt(e);
    else if (e.pointerType === 'mouse') { cake.style.transition = 'transform .2s'; tilt(e); }
  });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(t => hero.addEventListener(t, rest));

  /* BASKET */
  const basket = {};
  const fab = $('#fab'), fabCount = $('#fabCount'), list = $('#basketList');
  const fmt = p => (typeof p === 'number' ? '\u20B9' + p : p);

  function renderBasket() {
    const entries = Object.entries(basket);
    const count = entries.reduce((n, [, v]) => n + v.q, 0);
    fabCount.textContent = count;
    list.classList.remove('warn');
    if (!entries.length) {
      list.innerHTML = '<h4>Your basket</h4><p class="note">Empty. Tap + on any menu item or best seller to add it.</p>';
      return;
    }
    list.innerHTML = '<h4>Your basket</h4>' + entries.map(([name, v]) =>
      `<div class="b-line"><span>${name} (${fmt(v.price)})</span>
        <button type="button" data-act="dec" data-name="${name}" aria-label="Remove one ${name}">&minus;</button>
        <b>${v.q}</b>
        <button type="button" data-act="inc" data-name="${name}" aria-label="Add one ${name}">+</button></div>`).join('');
  }
  function addItem(name, price) {
    basket[name] = basket[name] || { price, q: 0 };
    basket[name].q++;
    renderBasket();
    fab.classList.add('pop'); setTimeout(() => fab.classList.remove('pop'), 250);
  }
  list.addEventListener('click', e => {
    const b = e.target.closest('button[data-act]'); if (!b) return;
    const item = basket[b.dataset.name];
    item.q += b.dataset.act === 'inc' ? 1 : -1;
    if (item.q <= 0) delete basket[b.dataset.name];
    renderBasket();
  });

  // add "+" buttons to every menu line
  $$('.menu-card li').forEach(li => {
    const name = li.querySelector('span').firstChild.textContent.trim();
    const raw = li.querySelector('b').textContent.trim();
    const price = /^\u20B9\d+$/.test(raw) ? Number(raw.slice(1)) : raw;
    const btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'add'; btn.textContent = '+';
    btn.setAttribute('aria-label', 'Add ' + name + ' to basket');
    btn.addEventListener('click', () => addItem(name, price));
    li.appendChild(btn);
  });

  /* CAROUSEL */
  const picks = [
    ['Almond and Condensed Milk Cake', 760, 'Best Seller'],
    ['Rasmalai Cake', 649, 'Best Seller'],
    ['Chocolate Truffle Cake', 598, 'Recommended'],
    ['Biscoff Cake', 800, 'Recommended'],
    ['Nutella Bomboloni', 220, 'Recommended'],
    ['Roasted Almond Bomboloni', 240, 'Recommended'],
    ['Lotus Biscoff Cheesecake', 320, 'Recommended'],
    ['Coconut Cookies (1 kg)', 700, 'Recommended'],
    ['Chocochip Cookies (1 kg)', 629, 'Recommended']
  ];
  const car = $('#carousel');
  car.innerHTML = picks.map(([n, p, t]) =>
    `<article class="card"><span class="tag ${t === 'Best Seller' ? 'best' : 'rec'}">${t}</span>
     <h3>${n}</h3><b>${fmt(p)}</b>
     <button type="button" class="btn" data-name="${n}" data-price="${p}">Add to basket</button></article>`).join('');
  car.addEventListener('click', e => {
    const b = e.target.closest('button[data-name]'); if (!b) return;
    const p = isNaN(b.dataset.price) ? b.dataset.price : Number(b.dataset.price);
    addItem(b.dataset.name, p);
  });
  $('#carPrev').addEventListener('click', () => car.scrollBy({ left: -240, behavior: 'smooth' }));
  $('#carNext').addEventListener('click', () => car.scrollBy({ left: 240, behavior: 'smooth' }));
  let startX = 0, startScroll = 0, down = false;
  car.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse' || e.target.closest('button')) return;
    down = true; startX = e.clientX; startScroll = car.scrollLeft; car.classList.add('dragging');
  });
  window.addEventListener('pointermove', e => { if (down) car.scrollLeft = startScroll - (e.clientX - startX); });
  window.addEventListener('pointerup', () => { down = false; car.classList.remove('dragging'); });

  /* GALLERY LIGHTBOX */
  $$('.gallery img').forEach(img => img.addEventListener('click', () => {
    const box = document.createElement('div');
    box.className = 'lightbox';
    box.innerHTML = `<img src="${img.src}" alt="${img.alt}">`;
    const close = () => { box.remove(); document.removeEventListener('keydown', esc); };
    const esc = e => { if (e.key === 'Escape') close(); };
    box.addEventListener('click', close);
    document.addEventListener('keydown', esc);
    document.body.appendChild(box);
  }));

  /* REVIEWS: peel-off notes */
  const stack = $('#noteStack');
  let notes = $$('blockquote', stack);
  const layout = () => notes.forEach((n, i) => n.style.setProperty('--pos', Math.min(i, 3)));
  layout();
  stack.addEventListener('click', e => {
    const top = e.target.closest('blockquote');
    if (!top || top !== notes[0] || top.classList.contains('peel')) return;
    top.classList.add('peel');
    setTimeout(() => {
      notes.push(notes.shift());
      top.classList.remove('peel');
      layout();
    }, 500);
  });

  /* ORDER FORMS */
  const today = new Date().toISOString().split('T')[0];
  $$('input[type=date]').forEach(d => d.min = today);

  $$('.order-form').forEach(f => f.addEventListener('submit', e => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(f));
    const L = [`*${f.dataset.type}* - Pushpa Home Spun Cakes`, `Name: ${d.name}`, `Place: ${d.place}`];
    if (f.id === 'formMenu') {
      const k = Object.entries(basket);
      if (!k.length) { list.classList.add('warn'); list.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
      L.push(`Order preference: ${d.pref}`);
      L.push('Items:', ...k.map(([n, v]) => `- ${n} x ${v.q} (${fmt(v.price)})`));
    } else {
      L.push(`Order: ${d.item}`, `Occasion: ${d.occasion}`, `Theme/design: ${d.theme}`);
    }
    L.push(`Date needed: ${d.date}`);
    if (d.details) L.push(`Details: ${d.details}`);
    if (d.custom) L.push(`Customization: ${d.custom}`);
    window.open(`https://wa.me/${WA}?text=${encodeURIComponent(L.join('\n'))}`, '_blank');
  }));

  renderBasket();
})();

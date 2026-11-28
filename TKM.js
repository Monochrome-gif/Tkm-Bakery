(function () {
  var PHONE = '2348027432880';
  var $ = function (s) { return document.querySelector(s); };
  var naira = function (n) { return '\u20A6' + n.toLocaleString('en-NG'); };

  var MENU = [
    { id: 'bread', name: 'Fresh Bread', desc: 'Soft and freshly baked bread.', price: 1500, img: 'BREAD.png', cat: 'bread' },
    { id: 'sardine', name: 'Sardine Bread', desc: 'Soft bread baked with a tasty sardine filling.', price: 1500, img: 'SA.png', cat: 'bread' },
    { id: 'choco', name: 'Chocolate Cake', desc: 'Rich and moist, perfect for birthdays and events.', price: 15000, img: 'CHOCO.png', cat: 'cake' },
    { id: 'vanilla', name: 'Vanilla Cake', desc: 'Light, creamy and perfect for birthdays and events.', price: 15000, img: 'CAKE.png', cat: 'cake' },
    { id: 'cupcake', name: 'Cupcake', desc: 'Soft and fluffy with swirled frosting.', price: 1500, img: 'CUPCAKE.png', cat: 'cake' },
    { id: 'pie', name: 'Meat Pie', desc: 'Crispy pastry with a tasty filling.', price: 800, img: 'FISH.png', cat: 'pastry' }
  ];
  var cart = {};
  var burger = $('#burger'), links = $('#links');
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* menu render */
  var grid = $('#grid');
  grid.innerHTML = MENU.map(function (m) {
    return '<article class="item r3d" data-cat="' + m.cat + '"><img src="' + m.img + '" alt="' + m.name + '" loading="lazy">' +
      '<div class="body"><h3>' + m.name + '</h3><p>' + m.desc + '</p><div class="row"><span class="price">' + naira(m.price) +
      '</span><button class="add" data-id="' + m.id + '">Add to order</button></div></div></article>';
  }).join('');

  /* filters */
  $('#filters').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    document.querySelectorAll('#filters button').forEach(function (x) { x.classList.toggle('on', x === b); });
    document.querySelectorAll('.item').forEach(function (i) {
      i.classList.toggle('hide', b.dataset.f !== 'all' && i.dataset.cat !== b.dataset.f);
    });
  });

  /* cart */
  var toastT;
  function toast(t) { var el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function () { el.classList.remove('on'); }, 1800); }
  function drawer(open) {
    $('#drawer').classList.toggle('on', open); $('#scrim').classList.toggle('on', open);
    $('#drawer').setAttribute('aria-hidden', !open);
    $('#drawer').inert = !open;
    document.body.classList.toggle('lock', open);
    if (open) $('#cartClose').focus(); else $('#cartOpen').focus({ preventScroll: true });
  }
  function save() { try { localStorage.setItem('tkmCart', JSON.stringify(cart)); } catch (e) {} }
  function load() {
    try {
      var c = JSON.parse(localStorage.getItem('tkmCart') || '{}');
      Object.keys(c).forEach(function (id) { if (MENU.some(function (m) { return m.id === id; }) && c[id] > 0) cart[id] = c[id]; });
    } catch (e) {}
  }
  function renderCart() {
    var ids = Object.keys(cart), count = 0, total = 0, msg = 'Hello TKM Bakery, I would like to order:\n';
    $('#cartList').innerHTML = ids.map(function (id) {
      var m = MENU.find(function (x) { return x.id === id; }), q = cart[id];
      count += q; total += q * m.price; msg += '- ' + q + ' x ' + m.name + ' (' + naira(q * m.price) + ')\n';
      return '<li><div><b>' + m.name + '</b><br>' + naira(m.price) + '</div><div class="qty"><button data-d="-1" data-id="' + id + '" aria-label="Remove one ' + m.name + '">&minus;</button><span>' + q + '</span><button data-d="1" data-id="' + id + '" aria-label="Add one ' + m.name + '">+</button></div></li>';
    }).join('');
    $('#cartEmpty').style.display = ids.length ? 'none' : 'block';
    $('#cartCount').textContent = count;
    $('#cartTotal').textContent = naira(total);
    var c = $('#checkout');
    c.classList.toggle('off', !ids.length);
    c.href = 'https://wa.me/' + PHONE + '?text=' + encodeURIComponent(msg + 'Total: ' + naira(total));
    save();
  }
  function change(id, d) { cart[id] = (cart[id] || 0) + d; if (cart[id] <= 0) delete cart[id]; renderCart(); }
  grid.addEventListener('click', function (e) {
    var b = e.target.closest('.add'); if (!b) return;
    change(b.dataset.id, 1);
    toast(MENU.find(function (x) { return x.id === b.dataset.id; }).name + ' added to your order');
  });
  $('#cartList').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (b) change(b.dataset.id, +b.dataset.d);
  });
  $('#cartOpen').addEventListener('click', function () { drawer(true); });
  $('#cartClose').addEventListener('click', function () { drawer(false); });
  $('#scrim').addEventListener('click', function () { drawer(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { drawer(false); links.classList.remove('open'); burger.setAttribute('aria-expanded', false); }
  });
  var hello = 'https://wa.me/' + PHONE + '?text=' + encodeURIComponent('Hello TKM Bakery, I have a question.');
  $('#waDirect').href = hello; $('#waFloat').href = hello;
  load();
  renderCart();


  /* service request form -> WhatsApp */
  var form = $('#reqForm'), fName = $('#fName'), fService = $('#fService'), fDate = $('#fDate'), fMsg = $('#fMsg'), fErr = $('#fErr');
  var HINTS = {
    'Bake a cake': 'Tell us the flavour, size, design ideas and how many people it should serve.',
    'Event catering': 'Tell us the event, number of guests, venue and what you would like served.',
    'Rental services': 'Tell us what you would like to rent, the quantity and the dates.'
  };
  var today = new Date(); today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
  fDate.min = today.toISOString().slice(0, 10);
  fMsg.placeholder = 'Write your message here.';
  fService.addEventListener('change', function () { fMsg.placeholder = HINTS[fService.value] || 'Write your message here.'; });
  fMsg.addEventListener('input', function () { $('#fCount').textContent = fMsg.value.length + ' / 800'; });
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-service]'); if (!b) return;
    e.preventDefault();
    fService.value = b.dataset.service; fService.dispatchEvent(new Event('change'));
    $('#request').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    setTimeout(function () { (fName.value ? fMsg : fName).focus({ preventScroll: true }); }, reduce ? 0 : 600);
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var bad = [];
    [[fName, 'your name'], [fService, 'a service'], [fMsg, 'your message']].forEach(function (p) {
      var ok = p[0].value.trim() !== ''; p[0].classList.toggle('bad', !ok); if (!ok) bad.push(p[1]);
    });
    if (bad.length) { fErr.textContent = 'Please add ' + bad.join(', ') + '.'; return; }
    fErr.textContent = '';
    var lines = ['Hello TKM Bakery,', '', 'Name: ' + fName.value.trim(), 'Service: ' + fService.value];
    if (fDate.value) lines.push('Date needed: ' + new Date(fDate.value + 'T00:00').toLocaleDateString('en-NG', { day: 'numeric', month: 'long', year: 'numeric' }));
    lines.push('', 'Message:', fMsg.value.trim());
    var url = 'https://wa.me/' + PHONE + '?text=' + encodeURIComponent(lines.join('\n'));
    var w = window.open(url, '_blank', 'noopener');
    if (!w) location.href = url;
    toast('Opening WhatsApp...');
    form.reset(); $('#fCount').textContent = '0 / 800';
  });
  [fName, fService, fMsg].forEach(function (el) { el.addEventListener('input', function () { el.classList.remove('bad'); }); });

  /* mobile nav */
  burger.addEventListener('click', function () {
    var o = links.classList.toggle('open'); burger.setAttribute('aria-expanded', o);
  });
  links.addEventListener('click', function (e) {
    if (e.target.tagName === 'A') { links.classList.remove('open'); burger.setAttribute('aria-expanded', false); }
  });

  /* 3D reveal on scroll */
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.15 });
  document.querySelectorAll('.r3d').forEach(function (el, i) { el.style.transitionDelay = (i % 3) * 0.12 + 's'; io.observe(el); });

  /* counters */
  var cio = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return; cio.unobserve(e.target);
      var el = e.target, n = +el.dataset.n, t0 = performance.now();
      (function tick(t) {
        var p = Math.min((t - t0) / 1200, 1); el.textContent = Math.round(n * p);
        if (p < 1) requestAnimationFrame(tick);
      })(t0);
    });
  }, { threshold: 0.6 });
  document.querySelectorAll('[data-n]').forEach(function (el) { cio.observe(el); });

  /* scroll-driven: progress bar, nav, hero parallax, 3D ring */
  var ring = $('#ringEl'), wrap = $('#ring'), ticking = false;
  function onScroll() {
    var y = window.scrollY, h = document.documentElement.scrollHeight - innerHeight;
    $('#progress').style.transform = 'scaleX(' + (h > 0 ? y / h : 0) + ')';
    $('#nav').classList.toggle('solid', y > 40);
    $('#totop').classList.toggle('on', y > 600);
    if (!reduce) {
      document.documentElement.style.setProperty('--sy', Math.min(y, innerHeight));
    }
    var r = wrap.getBoundingClientRect(), span = r.height - innerHeight;
    var p = Math.max(0, Math.min(1, -r.top / span));
    ring.style.setProperty('--rot', (-p * 360) + 'deg');
    ticking = false;
  }
  addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* mouse tilt for logo and menu cards */
  if (!reduce && matchMedia('(hover:hover)').matches) {
    document.addEventListener('mousemove', function (e) {
      var t = e.target.closest && e.target.closest('.item, .tilt'); if (!t) return;
      var r = t.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      t.style.transform = 'perspective(800px) rotateY(' + x * 14 + 'deg) rotateX(' + -y * 14 + 'deg) scale(1.03)';
      t.style.transitionDelay = '0s';
    });
    document.addEventListener('mouseout', function (e) {
      var t = e.target.closest && e.target.closest('.item, .tilt');
      if (t && !t.contains(e.relatedTarget)) t.style.transform = '';
    });
  }
})();

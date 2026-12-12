import { PRODUCTS, CATEGORIES, CONFIG } from './products.js';
import { createStage, preload } from './scene3d.js';

/* ---------------- Yordamchilar ---------------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const app = $('#app');
const IMG = 'public/img/p/';
const big = (n) => `${IMG}${n}.webp`;
const small = (n) => `${IMG}${n}-sm.webp`;
const money = (n) => `${String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} ${CONFIG.currency}`;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const catName = (id) => (CATEGORIES.find((c) => c.id === id) || {}).name || '';
const catSingle = { helmet: 'Kaska', jacket: 'Kurtka', gloves: 'Qo‘lqop' };
const byId = (id) => PRODUCTS.find((p) => p.id === id);
const modelOf = (p) => p.model || CONFIG.defaultModel || null;
const colorModel = (p, k) => p.colors[k]?.model || modelOf(p);
const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Faol 3D sahnalar — sahifa almashganda tozalanadi */
const stages3d = new Set();
function killStages() { stages3d.forEach((s) => s.dispose()); stages3d.clear(); }
const sizeLabel = (s) => s || 'o‘lcham tanlanmagan';
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* ignore */ } },
};

const ICON = {
  cube: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M12 2.8 20 7.2v9.6L12 21.2 4 16.8V7.2z"/><path d="M4 7.2l8 4.5 8-4.5M12 11.7v9.5"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l11-6.5z"/></svg>',
  zoom: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2M11 8.5v5M8.5 11h5"/></svg>',
  full: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
  truck: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M3 6h11v10H3zM14 9h4l3 3.5V16h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17.5" cy="17.5" r="1.8"/></svg>',
  shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.2 7.5 9.5 4.3-1.3 7.5-4.9 7.5-9.5V6z"/><path d="m9 12 2.2 2.2L15.5 10"/></svg>',
  swap: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h13l-3.5-3.5M20 16H7l3.5 3.5"/></svg>',
  bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 7h12l-1 13H7L6 7z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  chevron: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
};

/* ---------------- Router ---------------- */
function parseRoute() {
  const h = location.hash.replace(/^#/, '') || '/';
  const [path, qs] = h.split('?');
  return { path, q: new URLSearchParams(qs || '') };
}
let lastPath = null;
function route() {
  const { path, q } = parseRoute();
  const m = path.match(/^\/p\/([\w-]+)/);
  const samePage = lastPath === path;
  if (!samePage) killStages();
  if (m && byId(m[1])) renderProduct(byId(m[1]), +(q.get('color') || 0));
  else renderCatalog(q.get('c') || 'all', samePage);
  lastPath = path;
  document.body.classList.remove('noscroll');
  const cat = m ? byId(m[1])?.category : (q.get('c') || 'all');
  $$('.menu a').forEach((a) => a.classList.toggle('active', a.dataset.cat === cat));
  if (!samePage) window.scrollTo({ top: 0, behavior: 'instant' });
  if (!m && q.get('c')) requestAnimationFrame(() => $('#catalog')?.scrollIntoView({ behavior: samePage ? 'smooth' : 'instant' }));
  observeReveal();
}
// Sahifalar orasida silliq o'tish (View Transitions)
addEventListener('hashchange', () => {
  const { path } = parseRoute();
  if (document.startViewTransition && !REDUCE && path !== lastPath) {
    document.documentElement.classList.add('vt-page');
    const vt = document.startViewTransition(route);
    vt.finished.finally(() => document.documentElement.classList.remove('vt-page'));
  } else route();
});

/* ---------------- Katalog ---------------- */
function cardHTML(p, i = 0) {
  const c0 = p.colors[0];
  const second = c0.images[1] || (p.colors[1] && p.colors[1].images[0]);
  const imgCount = p.colors.reduce((s, c) => s + c.images.length, 0);
  return `
  <a class="card reveal" style="--d:${Math.min(i, 8) * 60}ms" href="#/p/${p.id}" data-id="${p.id}">
    <div class="card-media">
      <img class="ci ci-a" src="${small(c0.images[0])}" alt="${esc(p.name)} — ${esc(c0.name)}" loading="lazy" width="640" height="800" />
      ${second ? `<img class="ci ci-b" src="${small(second)}" alt="" loading="lazy" width="640" height="800" />` : ''}
      <div class="card-badges">
        ${p.badge ? `<span class="tag tag-gold">${esc(p.badge)}</span>` : ''}
        ${modelOf(p) ? `<span class="tag">${ICON.cube} 3D</span>` : ''}
        ${p.video ? `<span class="tag">${ICON.play} Video</span>` : ''}
      </div>
      <span class="card-count">${imgCount} ta rasm</span>
    </div>
    <div class="card-body">
      <div class="card-top">
        <span class="card-cat">${catSingle[p.category]}</span>
        <div class="dots">${p.colors.map((c, k) => `<button type="button" class="dot${k === 0 ? ' on' : ''}" style="--c:${c.hex}" data-k="${k}" aria-label="${esc(c.name)}" title="${esc(c.name)}"></button>`).join('')}</div>
      </div>
      <h3>${esc(p.name)}</h3>
      <p class="card-tag">${esc(p.tagline)}</p>
      <div class="card-foot">
        <div class="price">${money(p.price)}${p.oldPrice ? `<s>${money(p.oldPrice)}</s>` : ''}</div>
        <span class="card-go" aria-hidden="true">${ICON.arrow}</span>
      </div>
    </div>
  </a>`;
}

function renderCatalog(cat, keepHero) {
  const list = cat === 'all' ? PRODUCTS : PRODUCTS.filter((p) => p.category === cat);
  const chips = CATEGORIES.map((c) => {
    const n = c.id === 'all' ? PRODUCTS.length : PRODUCTS.filter((p) => p.category === c.id).length;
    return `<a href="#/${c.id === 'all' ? '' : '?c=' + c.id}" class="chip${c.id === cat ? ' on' : ''}">${esc(c.name)} <small>${n}</small></a>`;
  }).join('');

  if (keepHero && $('#grid')) {
    $('.chips').innerHTML = chips;
    $('#grid').innerHTML = list.map(cardHTML).join('');
    bindCards();
    return;
  }
  document.title = 'Deft Moto — Mototsikl ekipirovkasi';
  const steps = cineSteps();
  app.innerHTML = `
  <section class="cine" id="cine" style="--steps:${steps.length}">
    <div class="cine-sticky">
      <canvas class="cine-canvas" id="cineCanvas" aria-hidden="true"></canvas>
      <div class="cine-vignette"></div>
      <div class="cine-load" id="cineLoad"><i></i></div>
      <div class="cine-copy">
        ${steps.map((st, i) => `
        <article class="cine-step ${st.side}${i === 0 ? ' on' : ''}" data-i="${i}">
          ${i === 0 ? `
            <p class="eyebrow">Mototsikl ekipirovkasi</p>
            <h1>Yo‘lda <span class="gold">ishonch</span> bilan</h1>
            <p class="cine-sub">Har bir mahsulotni 360° aylantirib, yaqindan ko‘ring.</p>
            <div class="cine-cta"><a class="btn btn-primary" href="#/p/${st.p.id}">${ICON.cube} 3D’da ko‘rish</a><a class="btn btn-ghost" href="#/?c=all" data-to-catalog>Katalog</a></div>`
          : `
            <p class="cine-num">0${i} <span>${esc(catName(st.p.category))}</span></p>
            <h2>${esc(st.p.name)}</h2>
            <p class="cine-sub">${esc(st.p.tagline)}</p>
            <ul class="cine-specs">${st.p.specs.slice(0, 3).map(([k, v]) => `<li><span>${esc(k)}</span><b>${esc(v)}</b></li>`).join('')}</ul>
            <div class="cine-cta"><a class="btn btn-primary" href="#/p/${st.p.id}">Batafsil ${ICON.arrow}</a><span class="cine-price">${money(st.p.price)}</span></div>`}
        </article>`).join('')}
      </div>
      <div class="cine-progress" aria-hidden="true">${steps.map((st, i) => `<span class="${i === 0 ? 'on' : ''}"><i></i><em>${i === 0 ? 'Deft Moto' : esc(catSingle[st.p.category])}</em></span>`).join('')}</div>
      <div class="cine-scroll" aria-hidden="true"><span>Pastga suring</span><i></i></div>
    </div>
  </section>
  <section class="catalog wrap" id="catalog">
    <div class="catalog-head">
      <h2>Katalog</h2>
      <div class="chips">${chips}</div>
    </div>
    <div class="grid" id="grid">${list.map(cardHTML).join('')}</div>
  </section>`;
  bindCards();
  $('[data-to-catalog]')?.addEventListener('click', (e) => { e.preventDefault(); $('#catalog').scrollIntoView({ behavior: 'smooth' }); });
  startCine(steps);
}

/* ---------------- Kinematografik bosh sahna ---------------- */
// 0 — kirish (asosiy mahsulot), keyin har bir toifadan bittadan mahsulot
function cineSteps() {
  const firstOf = (c) => PRODUCTS.find((p) => p.category === c);
  const cats = CATEGORIES.filter((c) => c.id !== 'all').map((c) => firstOf(c.id)).filter(Boolean);
  const hero = PRODUCTS.find((p) => p.model) || cats[0];
  return [{ p: hero, side: 'center' }, ...cats.map((p, i) => ({ p, side: i % 2 ? 'right' : 'left' }))];
}

function startCine(steps) {
  const canvas = $('#cineCanvas'), sec = $('#cine');
  const load = $('#cineLoad');
  const viewer = createStage(canvas, {
    controls: false,
    onProgress: (k) => load.style.setProperty('--p', k),
    onLoad: () => load.classList.add('done'),
    onError: () => load.classList.add('done'),
  });
  stages3d.add(viewer);
  const stepEls = $$('.cine-step', sec), dots = $$('.cine-progress span', sec);
  let step = -1, url = null;
  // keyingi modellarni oldindan yuklab qo'yamiz
  setTimeout(() => steps.forEach((st) => preload(modelOf(st.p)).catch(() => {})), 1500);

  const onScroll = () => {
    if (!sec.isConnected) { removeEventListener('scroll', onScroll); return; }
    const r = sec.getBoundingClientRect();
    const span = r.height - innerHeight;
    const prog = Math.min(1, Math.max(0, -r.top / Math.max(span, 1)));
    const n = steps.length;
    const s = Math.min(n - 1, Math.floor(prog * n * 0.999));
    const local = prog * n - s; // 0..1 shu qadam ichida
    const mobile = innerWidth < 820;
    const side = steps[s].side;
    viewer.setView({
      az: 0.35 + prog * Math.PI * 2.2 + (local - 0.5) * 0.35,
      pol: 1.28 - Math.sin(local * Math.PI) * 0.12,
      distMul: s === 0 ? (mobile ? 1.18 : 1.6) - local * 0.12 : (mobile ? 1.02 : 1.15) - Math.sin(local * Math.PI) * 0.12,
      offX: mobile ? 0 : side === 'left' ? 0.2 : side === 'right' ? -0.2 : 0,
      offY: mobile ? (s === 0 ? -0.14 : -0.17) : (s === 0 ? -0.15 : 0),
    });
    if (s !== step) {
      step = s;
      stepEls.forEach((el, i) => el.classList.toggle('on', i === s));
      dots.forEach((d, i) => { d.classList.toggle('on', i === s); d.classList.toggle('past', i < s); });
      const u = modelOf(steps[s].p);
      if (u && u !== url) { url = u; viewer.setModel(u); }
    }
    dots.forEach((d, i) => d.style.setProperty('--f', i < s ? 1 : i === s ? local : 0));
    sec.classList.toggle('done', prog > 0.985);
  };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();
  // qadam nuqtasini bossa — o'sha joyga scroll
  dots.forEach((d, i) => d.addEventListener('click', () => {
    const r = sec.getBoundingClientRect();
    const span = r.height - innerHeight;
    scrollTo({ top: scrollY + r.top + span * ((i + 0.35) / steps.length), behavior: 'smooth' });
  }));
}

const canHover = matchMedia('(hover: hover) and (pointer: fine)').matches;
function bindCards(scope = document) {
  $$('.card', scope).forEach((card) => {
    const p = byId(card.dataset.id);
    // 3D egilish + yaltirash (faqat sichqoncha bilan)
    if (canHover && !REDUCE) {
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        card.style.setProperty('--rx', `${(0.5 - y) * 9}deg`);
        card.style.setProperty('--ry', `${(x - 0.5) * 11}deg`);
        card.style.setProperty('--mx', `${x * 100}%`);
        card.style.setProperty('--my', `${y * 100}%`);
      });
      card.addEventListener('pointerleave', () => { card.style.setProperty('--rx', '0deg'); card.style.setProperty('--ry', '0deg'); });
      card.addEventListener('pointerenter', () => preload(modelOf(p)).catch(() => {}), { once: true });
    }
    $$('.dot', card).forEach((d) => d.addEventListener('click', (e) => {
      e.preventDefault(); e.stopPropagation();
      const k = +d.dataset.k;
      const c = p.colors[k];
      $$('.dot', card).forEach((x) => x.classList.toggle('on', x === d));
      const a = $('.ci-a', card), b = $('.ci-b', card);
      a.src = small(c.images[0]);
      if (b) b.src = small(c.images[1] || c.images[0]);
      card.href = `#/p/${p.id}?color=${k}`;
    }));
  });
}

/* ---------------- Mahsulot sahifasi ---------------- */
const pdp = { p: null, color: 0, idx: 0, mode: 'photo', size: null, qty: 1 };

function renderProduct(p, color = 0) {
  pdp.p = p; pdp.color = Math.min(color, p.colors.length - 1); pdp.idx = 0; pdp.mode = modelOf(p) ? '3d' : 'photo'; pdp.size = null; pdp.qty = 1; pdp.viewer = null; pdp.modelUrl = null;
  document.title = `${p.name} — Deft Moto`;
  const related = PRODUCTS.filter((x) => x.id !== p.id).sort((a, b) => (b.category === p.category) - (a.category === p.category)).slice(0, 4);
  const discount = p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;

  app.innerHTML = `
  <div class="wrap pdp">
    <nav class="crumbs" aria-label="Yo‘l">
      <a href="#/">Katalog</a><i>/</i><a href="#/?c=${p.category}">${catName(p.category)}</a><i>/</i><span>${esc(p.name)}</span>
    </nav>

    <div class="pdp-grid">
      <div class="gallery">
        <div class="stage" id="stage"></div>
        <div class="thumbs" id="thumbs"></div>
      </div>

      <div class="info">
        <div class="info-head">
          <div class="info-top">
            <span class="card-cat">${catSingle[p.category]}</span>
            ${p.badge ? `<span class="tag tag-gold">${esc(p.badge)}</span>` : ''}
          </div>
          <h1>${esc(p.name)}</h1>
          <p class="info-tag">${esc(p.tagline)}</p>
          <div class="info-price">
            <b>${money(p.price)}</b>
            ${p.oldPrice ? `<s>${money(p.oldPrice)}</s><span class="save">−${discount}%</span>` : ''}
          </div>
        </div>

        <div class="opt">
          <div class="opt-h">Rang: <b id="colorName"></b></div>
          <div class="swatches" id="swatches">
            ${p.colors.map((c, k) => `
              <button type="button" class="swatch" data-k="${k}" aria-label="${esc(c.name)}">
                <img src="${small(c.images[0])}" alt="" loading="lazy" />
                <span style="--c:${c.hex}"></span>
              </button>`).join('')}
          </div>
        </div>

        <div class="opt opt-sizes">
          <div class="opt-h">O‘lcham <span class="opt-hint" id="sizeHint">— tanlang</span></div>
          <div class="sizes" id="sizes">${p.sizes.map((s) => `<button type="button" class="size" data-s="${s}">${s}</button>`).join('')}</div>
        </div>

        <dl class="specs">
          ${p.specs.map(([k, v]) => `<div class="spec"><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}
        </dl>

        <div class="about" id="about">
          <h2 class="about-h">Tavsif</h2>
          <div class="about-text" id="aboutText">
            <p>${esc(p.description)}</p>
            ${p.features?.length ? `<ul class="features">${p.features.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>` : ''}
          </div>
          <button class="more-btn" id="moreBtn" type="button" hidden aria-expanded="false"><span>Batafsil o‘qish</span>${ICON.chevron}</button>
        </div>

        <div class="buy">
          <div class="qty" aria-label="Miqdor">
            <button type="button" data-q="-1" aria-label="Kamaytirish">−</button>
            <output id="qty">1</output>
            <button type="button" data-q="1" aria-label="Ko‘paytirish">+</button>
          </div>
          <button class="btn btn-ghost" id="addCart" type="button">${ICON.bag}<span>Savatga</span></button>
          <button class="btn btn-primary" id="buyNow" type="button">Sotib olish</button>
        </div>

        <ul class="perks">
          <li>${ICON.truck}Tez yetkazish</li>
          <li>${ICON.shield}Kiyib ko‘rib to‘lash</li>
          <li>${ICON.swap}14 kun almashtirish</li>
        </ul>
      </div>
    </div>

    <section class="related">
      <h2>Sizga yoqishi mumkin</h2>
      <div class="grid">${related.map(cardHTML).join('')}</div>
    </section>
  </div>`;

  bindCards($('.related'));
  $$('.swatch').forEach((b) => b.addEventListener('click', () => setColor(+b.dataset.k)));
  $$('.size').forEach((b) => b.addEventListener('click', () => {
    // Savatda shu mahsulot o'lchamsiz turgan bo'lsa — o'lchamini yangilaymiz (ikkinchi nusxa yaratmaymiz)
    const pending = cart.find((it) => it.id === pdp.p.id && it.color === pdp.color && !it.size);
    pdp.size = b.dataset.s;
    if (pending && !cart.some((it) => keyOf(it) === keyOf(currentItem()))) { pending.size = pdp.size; saveCart(); }
    $$('.size').forEach((x) => x.classList.toggle('on', x === b));
    $('#sizeHint').textContent = '';
    $('#sizes').classList.remove('need');
    updateAddBtn();
  }));
  $$('.qty button').forEach((b) => b.addEventListener('click', () => {
    pdp.qty = Math.max(1, Math.min(9, pdp.qty + +b.dataset.q));
    $('#qty').textContent = pdp.qty;
  }));
  $('#buyNow').addEventListener('click', () => { if (needSize()) return; openOrder([currentItem()]); });
  // Savatga: o'lcham shart emas. Savatda bo'lsa — qayta qo'shmaydi, savatni ochadi.
  $('#addCart').addEventListener('click', () => {
    if (inCart()) { openDrawer(); return; }
    flyToCart();
    addToCart(currentItem());
    updateAddBtn();
  });

  // Tavsif: uzun bo'lsa qisqartirib, "Batafsil" tugmasini ko'rsatamiz
  const about = $('#about'), aboutText = $('#aboutText'), more = $('#moreBtn');
  requestAnimationFrame(() => { more.hidden = aboutText.scrollHeight <= aboutText.clientHeight + 2; });
  more.addEventListener('click', () => {
    const open = about.classList.toggle('open');
    more.setAttribute('aria-expanded', open);
    $('span', more).textContent = open ? 'Yopish' : 'Batafsil o‘qish';
    if (open) aboutText.animate([{ opacity: 0.4, transform: 'translateY(-4px)' }, { opacity: 1, transform: 'none' }], { duration: 350, easing: 'ease-out' });
  });
  setColor(pdp.color, true);
}

// Mahsulot rasmi savat tugmasiga "uchib" boradi
function flyToCart() {
  const src = $('.stage-img') || $('.stage-canvas') || $('.swatch.on img');
  const target = $('#cartBtn');
  if (!src || !target || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const a = src.getBoundingClientRect(), b = target.getBoundingClientRect();
  const size = Math.min(a.width, 140);
  const img = document.createElement('img');
  img.src = small(pdp.p.colors[pdp.color].images[0]);
  img.className = 'fly';
  Object.assign(img.style, { left: `${a.left + a.width / 2 - size / 2}px`, top: `${a.top + a.height / 2 - size * 0.6}px`, width: `${size}px`, height: `${size * 1.2}px` });
  document.body.appendChild(img);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
  img.animate([
    { transform: 'translate(0,0) scale(1) rotate(0)', opacity: 1 },
    { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 80}px) scale(.55) rotate(-8deg)`, opacity: 1, offset: 0.55 },
    { transform: `translate(${dx}px, ${dy}px) scale(.12) rotate(-16deg)`, opacity: 0.3 },
  ], { duration: 850, easing: 'cubic-bezier(.5,0,.3,1)' }).onfinish = () => img.remove();
}

function needSize() {
  if (pdp.size) return false;
  const s = $('#sizes');
  s.classList.remove('need'); void s.offsetWidth; s.classList.add('need');
  $('#sizeHint').textContent = '— avval o‘lchamni tanlang';
  s.scrollIntoView({ behavior: 'smooth', block: 'center' });
  return true;
}
const currentItem = () => ({ id: pdp.p.id, color: pdp.color, size: pdp.size, qty: pdp.qty });
const inCart = () => cart.some((it) => keyOf(it) === keyOf(currentItem()));
function updateAddBtn() {
  const b = $('#addCart');
  if (!b) return;
  const on = inCart();
  b.classList.toggle('added', on);
  b.innerHTML = on ? `${ICON.check}<span>Savatda</span>` : `${ICON.bag}<span>Savatga</span>`;
  b.title = on ? 'Savatni ochish' : 'Savatga qo‘shish';
}

/* ---------------- 3D / rasmni to'liq ekranda ko'rish (barcha telefonlarda ishlaydi) ---------------- */
function setExpanded(on) {
  const stage = $('#stage');
  if (!stage) return;
  stage.classList.toggle('expanded', on);
  document.body.classList.toggle('noscroll', on);
  const btn = $('.stage-full', stage);
  if (btn) { btn.innerHTML = on ? '✕' : ICON.full; btn.setAttribute('aria-label', on ? 'Yopish' : 'To‘liq ekran'); }
}

function setColor(k, initial) {
  const p = pdp.p;
  pdp.color = k; pdp.idx = 0;
  if (pdp.mode === 'video') pdp.mode = 'photo';
  $('#colorName').textContent = p.colors[k].name;
  $$('.swatch').forEach((b) => b.classList.toggle('on', +b.dataset.k === k));
  if (!initial) history.replaceState(null, '', `#/p/${p.id}${k ? '?color=' + k : ''}`);
  renderThumbs();
  renderStage();
  updateAddBtn();
}

function renderThumbs() {
  const p = pdp.p, imgs = p.colors[pdp.color].images;
  // 3D va Video tugmalari birinchi turadi — telefonda ham darhol ko'rinadi
  $('#thumbs').innerHTML =
    (modelOf(p) ? `<button type="button" class="thumb thumb-x${pdp.mode === '3d' ? ' on' : ''}" data-m="3d">${ICON.cube}<span>3D</span></button>` : '') +
    (p.video ? `<button type="button" class="thumb thumb-x${pdp.mode === 'video' ? ' on' : ''}" data-m="video">${ICON.play}<span>Video</span></button>` : '') +
    imgs.map((n, i) => `<button type="button" class="thumb${pdp.mode === 'photo' && i === pdp.idx ? ' on' : ''}" data-i="${i}" aria-label="Rasm ${i + 1}"><img src="${small(n)}" alt="" /></button>`).join('');
  $$('.thumb', $('#thumbs')).forEach((t) => t.addEventListener('click', () => {
    if (t.dataset.m) pdp.mode = t.dataset.m;
    else { pdp.mode = 'photo'; pdp.idx = +t.dataset.i; }
    renderThumbs(); renderStage();
    if (t.dataset.m) showStageOnMobile();
  }));
}

function renderStage() {
  const p = pdp.p, stage = $('#stage'), imgs = p.colors[pdp.color].images;
  if (!stage) return;
  stage.className = `stage mode-${pdp.mode}${stage.classList.contains('expanded') && pdp.mode === '3d' ? ' expanded' : ''}`;
  if (pdp.mode !== '3d' && document.body.classList.contains('noscroll') && !$('.stage.expanded')) document.body.classList.remove('noscroll');

  if (pdp.mode === '3d') {
    const url = colorModel(p, pdp.color);
    // sahna allaqachon bor bo'lsa — faqat modelni almashtiramiz (rang o'zgarganda)
    if (pdp.viewer && $('.stage-canvas', stage)) {
      if (pdp.modelUrl !== url) { pdp.modelUrl = url; pdp.viewer.setModel(url); }
      return;
    }
    stage.innerHTML = `
      <canvas class="stage-canvas" aria-label="${esc(p.name)} 3D modeli"></canvas>
      <div class="mv-load"><i></i><span>3D yuklanmoqda…</span></div>
      <div class="stage-hint">Aylantirish uchun torting · Yaqinlashtirish uchun g‘ildirak yoki 2 barmoq</div>
      <span class="stage-badge">${ICON.cube} 360°</span>
      <button class="stage-btn stage-full" type="button" aria-label="To‘liq ekran">${ICON.full}</button>`;
    const bar = $('.mv-load', stage);
    const viewer = createStage($('.stage-canvas', stage), {
      controls: true,
      onProgress: (k) => { bar.style.setProperty('--p', k); },
      onLoad: () => bar.classList.add('done'),
      onInteract: () => $('.stage-hint', stage)?.classList.add('hide'),
      onError: () => {
        if (pdp.viewer !== viewer) return;
        stages3d.delete(viewer); viewer.dispose(); pdp.viewer = null;
        stage.innerHTML = `<div class="mv-error"><p>3D model yuklanmadi.<br />Internet aloqasini tekshirib, qayta urinib ko‘ring.</p><button class="btn btn-ghost" type="button">Qayta urinish</button></div>`;
        $('button', stage).addEventListener('click', renderStage);
      },
    });
    stages3d.add(viewer);
    pdp.viewer = viewer; pdp.modelUrl = url;
    viewer.setModel(url);
    $('.stage-full', stage).addEventListener('click', () => setExpanded(!stage.classList.contains('expanded')));
    return;
  }
  // 3D dan boshqa rejimga o'tilsa — GPU'ni bo'shatamiz
  if (pdp.viewer) { stages3d.delete(pdp.viewer); pdp.viewer.dispose(); pdp.viewer = null; pdp.modelUrl = null; }

  if (pdp.mode === 'video') {
    const v = p.video;
    stage.innerHTML = v.youtube
      ? `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(v.youtube)}?rel=0" title="${esc(p.name)} video" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen></iframe>`
      : `<video src="${v.src}" ${v.poster ? `poster="${big(v.poster)}"` : ''} controls playsinline preload="metadata"></video>`;
    return;
  }

  const n = imgs.length;
  stage.innerHTML = `
    <img class="stage-img" src="${big(imgs[pdp.idx])}" alt="${esc(p.name)} — ${esc(p.colors[pdp.color].name)}, rasm ${pdp.idx + 1}" />
    ${n > 1 ? `<button class="stage-nav prev" type="button" aria-label="Oldingi rasm">‹</button><button class="stage-nav next" type="button" aria-label="Keyingi rasm">›</button>` : ''}
    <span class="stage-count">${pdp.idx + 1} / ${n}</span>
    <button class="stage-btn" type="button" aria-label="Kattalashtirib ko‘rish">${ICON.zoom}</button>
    ${modelOf(p) ? `<button class="stage-chip try3d" type="button">${ICON.cube} 3D ko‘rish</button>` : ''}`;
  const img = $('.stage-img', stage);
  img.addEventListener('load', () => img.classList.add('loaded'), { once: true });
  if (img.complete) img.classList.add('loaded');
  const go = (d) => { pdp.idx = (pdp.idx + d + n) % n; renderThumbs(); renderStage(); };
  $('.prev', stage)?.addEventListener('click', (e) => { e.stopPropagation(); go(-1); });
  $('.next', stage)?.addEventListener('click', (e) => { e.stopPropagation(); go(1); });
  $('.try3d', stage)?.addEventListener('click', (e) => { e.stopPropagation(); pdp.mode = '3d'; renderThumbs(); renderStage(); showStageOnMobile(); });
  $('.stage-btn', stage).addEventListener('click', () => openLightbox(imgs, pdp.idx));
  img.addEventListener('click', () => openLightbox(imgs, pdp.idx));
  swipe(stage, go);
}

// Telefonda 3D/video tanlanganda sahna ekranga to'liq ko'rinsin
function showStageOnMobile() {
  if (innerWidth > 980) return;
  const r = $('#stage').getBoundingClientRect();
  window.scrollBy({ top: r.top - 70, behavior: 'smooth' });
}

function swipe(el, go) {
  let x0 = null;
  el.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') x0 = e.clientX; });
  el.addEventListener('pointerup', (e) => {
    if (x0 === null) return;
    const dx = e.clientX - x0; x0 = null;
    if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
  });
}

/* ---------------- Lightbox (to'liq ekran) ---------------- */
const lb = { el: $('#lightbox'), img: $('#lbImg'), stage: $('#lbStage'), list: [], i: 0, zoom: false };
function openLightbox(list, i) {
  lb.list = list; lb.i = i;
  lb.el.hidden = false; document.body.classList.add('noscroll');
  showLb();
}
function showLb() {
  lb.zoom = false; lb.stage.classList.remove('zoom');
  lb.img.style.transformOrigin = '50% 50%';
  lb.img.src = big(lb.list[lb.i]);
  $$('.lb-nav', lb.el).forEach((b) => (b.hidden = lb.list.length < 2));
}
function closeLb() { lb.el.hidden = true; document.body.classList.remove('noscroll'); }
const lbGo = (d) => { lb.i = (lb.i + d + lb.list.length) % lb.list.length; showLb(); };
$('.lb-prev').addEventListener('click', () => lbGo(-1));
$('.lb-next').addEventListener('click', () => lbGo(1));
$('[data-close]', lb.el).addEventListener('click', closeLb);
lb.stage.addEventListener('click', (e) => {
  if (e.target !== lb.img) { closeLb(); return; }
  lb.zoom = !lb.zoom;
  lb.stage.classList.toggle('zoom', lb.zoom);
  setOrigin(e);
});
lb.stage.addEventListener('pointermove', (e) => { if (lb.zoom) setOrigin(e); });
function setOrigin(e) {
  const r = lb.img.getBoundingClientRect();
  const x = ((e.clientX - r.left) / r.width) * 100, y = ((e.clientY - r.top) / r.height) * 100;
  lb.img.style.transformOrigin = `${Math.max(0, Math.min(100, x))}% ${Math.max(0, Math.min(100, y))}%`;
}
swipe(lb.stage, (d) => { if (!lb.zoom) lbGo(d); });

/* ---------------- Savat ---------------- */
let cart = store.get('dm_cart2', []).filter((it) => byId(it.id));
const keyOf = (it) => `${it.id}|${it.color}|${it.size || ''}`;
function saveCart() { store.set('dm_cart2', cart); updateCartBadge(); updateAddBtn(); }
function updateCartBadge() {
  const n = cart.reduce((s, it) => s + it.qty, 0);
  $('#cartCount').textContent = n;
  $('#cartCount').classList.toggle('zero', n === 0);
}
function addToCart(item) {
  const ex = cart.find((it) => keyOf(it) === keyOf(item));
  if (ex) ex.qty = Math.min(9, ex.qty + item.qty); else cart.push({ ...item });
  saveCart();
  const b = $('#cartBtn'); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump');
  const p = byId(item.id);
  toast(`<b>${esc(p.name)}</b> savatga qo‘shildi`, 'Savatni ochish', openDrawer, small(p.colors[item.color].images[0]));
}
const itemTotal = (it) => byId(it.id).price * it.qty;
function renderCart() {
  const list = $('#cartList');
  if (!cart.length) {
    list.innerHTML = `<div class="empty"><div>${ICON.bag}</div><p>Savat hozircha bo‘sh</p><a href="#/" class="btn btn-ghost" data-close>Katalogga o‘tish</a></div>`;
    $$('[data-close]', list).forEach((b) => b.addEventListener('click', closeDrawer));
  } else {
    list.innerHTML = cart.map((it, i) => {
      const p = byId(it.id), c = p.colors[it.color];
      return `<div class="ci-row">
        <img src="${small(c.images[0])}" alt="" />
        <div class="ci-info">
          <b>${esc(p.name)}</b>
          <span>${esc(c.name)} · ${esc(sizeLabel(it.size))}</span>
          <div class="ci-qty"><button data-i="${i}" data-q="-1" type="button" aria-label="Kamaytirish">−</button><output>${it.qty}</output><button data-i="${i}" data-q="1" type="button" aria-label="Ko‘paytirish">+</button></div>
        </div>
        <div class="ci-right"><b>${money(itemTotal(it))}</b><button class="ci-del" data-del="${i}" type="button">O‘chirish</button></div>
      </div>`;
    }).join('');
    $$('[data-q]', list).forEach((b) => b.addEventListener('click', () => {
      const it = cart[+b.dataset.i];
      it.qty = Math.max(1, Math.min(9, it.qty + +b.dataset.q)); saveCart(); renderCart();
    }));
    $$('[data-del]', list).forEach((b) => b.addEventListener('click', () => { cart.splice(+b.dataset.del, 1); saveCart(); renderCart(); }));
  }
  $('#cartTotal').textContent = money(cart.reduce((s, it) => s + itemTotal(it), 0));
  $('#cartCheckout').disabled = !cart.length;
}
const drawer = $('#drawer');
function openDrawer() { $('#toast').classList.remove('show'); renderCart(); drawer.hidden = false; document.body.classList.add('noscroll'); requestAnimationFrame(() => drawer.classList.add('open')); }
function closeDrawer() { drawer.classList.remove('open'); document.body.classList.remove('noscroll'); setTimeout(() => (drawer.hidden = true), 300); }
$('#cartBtn').addEventListener('click', openDrawer);
$$('#drawer > [data-close], .drawer-head [data-close]').forEach((b) => b.addEventListener('click', closeDrawer));
$('#cartCheckout').addEventListener('click', () => { closeDrawer(); openOrder(cart.map((it) => ({ ...it })), true); });

/* ---------------- Buyurtma ---------------- */
const modal = $('#orderModal');
let orderItems = [], orderFromCart = false;
function openOrder(items, fromCart = false) {
  orderItems = items; orderFromCart = fromCart;
  $('#orderStep1').hidden = false; $('#orderStep2').hidden = true; $('#formErr').hidden = true;
  const total = items.reduce((s, it) => s + itemTotal(it), 0);
  $('#orderSummary').innerHTML = items.map((it) => {
    const p = byId(it.id), c = p.colors[it.color];
    return `<div class="os-row"><img src="${small(c.images[0])}" alt="" /><div><b>${esc(p.name)}</b><span>${esc(c.name)} · ${esc(sizeLabel(it.size))} · ${it.qty} dona</span></div><b>${money(itemTotal(it))}</b></div>`;
  }).join('') + `<div class="os-total"><span>Jami</span><b>${money(total)}</b></div>`;
  modal.hidden = false; document.body.classList.add('noscroll');
  requestAnimationFrame(() => modal.classList.add('open'));
  setTimeout(() => $('#orderForm [name=name]').focus(), 250);
}
function closeModal() { modal.classList.remove('open'); document.body.classList.remove('noscroll'); setTimeout(() => (modal.hidden = true), 250); }
$$('[data-close]', modal).forEach((b) => b.addEventListener('click', closeModal));

$('#orderForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = new FormData(e.target);
  const name = f.get('name').trim(), phone = f.get('phone').trim(), address = f.get('address').trim();
  if (!name || phone.replace(/\D/g, '').length < 9) { $('#formErr').hidden = false; return; }
  const total = orderItems.reduce((s, it) => s + itemTotal(it), 0);
  const lines = orderItems.map((it) => { const p = byId(it.id); return `• ${p.name} — ${p.colors[it.color].name}, ${sizeLabel(it.size)}, ${it.qty} dona = ${money(itemTotal(it))}`; });
  const text = `Yangi buyurtma (Deft Moto)\n${lines.join('\n')}\nJami: ${money(total)}\n\nIsm: ${name}\nTelefon: ${phone}${address ? `\nManzil: ${address}` : ''}`;
  const btn = $('button[type=submit]', e.target);
  btn.disabled = true;
  let doneText;
  if (CONFIG.orderEndpoint) {
    try {
      const r = await fetch(CONFIG.orderEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, phone, address, items: orderItems, total, text }) });
      if (!r.ok) throw new Error(r.status);
      doneText = `Buyurtmangiz qabul qilindi. Operatorimiz ${esc(phone)} raqamiga tez orada qo‘ng‘iroq qiladi.`;
    } catch {
      btn.disabled = false;
      $('#formErr').textContent = 'Yuborib bo‘lmadi. Iltimos, qayta urinib ko‘ring yoki qo‘ng‘iroq qiling: ' + CONFIG.phone;
      $('#formErr').hidden = false;
      return;
    }
  } else {
    let copied = false;
    try { await navigator.clipboard.writeText(text); copied = true; } catch { /* ignore */ }
    window.open(`https://t.me/${CONFIG.telegram}`, '_blank', 'noopener');
    doneText = copied
      ? `Telegram ochildi. Buyurtma matni nusxalandi — <b>@${esc(CONFIG.telegram)}</b> chatiga joylashtirib (Paste) yuboring.`
      : `Buyurtmani <b>@${esc(CONFIG.telegram)}</b> ga Telegramda yuboring yoki qo‘ng‘iroq qiling: <b>${esc(CONFIG.phone)}</b>.`;
  }
  btn.disabled = false;
  if (orderFromCart) { cart = []; saveCart(); }
  $('#orderDoneText').innerHTML = doneText;
  $('#orderStep1').hidden = true; $('#orderStep2').hidden = false;
  e.target.reset();
});

/* ---------------- Toast ---------------- */
let toastT;
function toast(html, action, fn, img) {
  const t = $('#toast');
  t.innerHTML = `${img ? `<img src="${img}" alt="" />` : ''}<span>${html}</span>${action ? `<button type="button">${action}</button>` : ''}`;
  if (action) $('button', t).addEventListener('click', () => { t.classList.remove('show'); fn(); });
  t.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 3500);
}

/* ---------------- Klaviatura ---------------- */
addEventListener('keydown', (e) => {
  if (!lb.el.hidden) {
    if (e.key === 'Escape') closeLb();
    if (e.key === 'ArrowLeft') lbGo(-1);
    if (e.key === 'ArrowRight') lbGo(1);
    return;
  }
  if (e.key === 'Escape') { if ($('.stage.expanded')) setExpanded(false); else if (!modal.hidden) closeModal(); else if (!drawer.hidden) closeDrawer(); }
});

/* ---------------- Paydo bo'lish animatsiyasi ---------------- */
const io = 'IntersectionObserver' in window
  ? new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px' })
  : null;
function observeReveal() { $$('.reveal:not(.in)').forEach((el) => (io ? io.observe(el) : el.classList.add('in'))); }

/* ---------------- Header ---------------- */
const header = $('.header');
addEventListener('scroll', () => header.classList.toggle('scrolled', scrollY > 10), { passive: true });

/* ---------------- Yorug' / qorong'i rejim ---------------- */
const root = document.documentElement;
$('#themeBtn').addEventListener('click', (e) => {
  const next = root.dataset.theme === 'light' ? 'dark' : 'light';
  try { localStorage.setItem('dm_theme', next); } catch { /* ignore */ }
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!document.startViewTransition || reduce) {
    // eski brauzerlar: ranglar silliq o'tadi
    root.classList.add('theme-fade');
    root.dataset.theme = next;
    setTimeout(() => root.classList.remove('theme-fade'), 600);
    return;
  }
  // zamonaviy brauzerlar: tugmadan doira bo'lib yoyiladi
  const r = e.currentTarget.getBoundingClientRect();
  const x = r.left + r.width / 2, y = r.top + r.height / 2;
  const end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  document.startViewTransition(() => { root.dataset.theme = next; }).ready.then(() => {
    root.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${end}px at ${x}px ${y}px)`] },
      { duration: 650, easing: 'cubic-bezier(.65,0,.35,1)', pseudoElement: '::view-transition-new(root)' });
  });
});

/* ---------------- Start ---------------- */
$('#ftPhone').innerHTML = `<a href="tel:${CONFIG.phone.replace(/\s/g, '')}">${esc(CONFIG.phone)}</a>`;
$('#ftTg').innerHTML = `<a href="https://t.me/${esc(CONFIG.telegram)}" target="_blank" rel="noopener">Telegram: @${esc(CONFIG.telegram)}</a>`;
updateCartBadge();
route();

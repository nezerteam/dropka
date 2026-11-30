/* Dropka — логика сайта. Всё работает в браузере, прогресс в localStorage. */
(() => {
'use strict';

/* ================= утилиты ================= */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const fmt = n => Math.round(n).toLocaleString('ru-RU');
const money = n => fmt(n) + ' ₽';
const esc = s => String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
const rand = (a, b) => a + Math.random() * (b - a);
const pickOne = arr => arr[Math.floor(Math.random() * arr.length)];
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const sleep = ms => new Promise(r => setTimeout(r, ms));

function weighted(list, w) {
  const total = list.reduce((a, x) => a + w(x), 0);
  let r = Math.random() * total;
  for (const x of list) { r -= w(x); if (r <= 0) return x; }
  return list[list.length - 1];
}

/* ================= состояние ================= */
const KEY = 'dropka_v1';
const START_BALANCE = 10000;
const BONUS_COOLDOWN = 5 * 60 * 1000;

function freshState() {
  return {
    balance: START_BALANCE,
    inv: [],               // {u: uid, id: skinId, t: time}
    stats: { opened: 0, spent: 0, won: 0, best: null, upTotal: 0, upWin: 0, contracts: 0, mines: 0, minesWon: 0, clicks: 0 },
    clickLvl: 1,
    bonusAt: 0,
    promos: [],
    sound: true,
    fast: false,
  };
}
let S = freshState();
try {
  const raw = localStorage.getItem(KEY);
  if (raw) S = Object.assign(freshState(), JSON.parse(raw));
  S.stats = Object.assign(freshState().stats, S.stats);
} catch (e) { /* хранилище недоступно — играем без сохранения */ }

let saveTimer = 0;
function save() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }, 150);
}

function setBalance(delta) {
  S.balance = Math.max(0, Math.round((S.balance + delta) * 100) / 100);
  save();
  const el = $('#balance');
  el.textContent = fmt(S.balance);
  const pill = el.parentElement;
  pill.classList.remove('bump'); void pill.offsetWidth; pill.classList.add('bump');
}
function updInvCount() { $('#invCount').textContent = S.inv.length; }
function invValue() { return S.inv.reduce((a, it) => a + SKINS[it.id].price, 0); }
function addItem(skin) {
  const it = { u: uid(), id: skin.id, t: Date.now() };
  S.inv.unshift(it);
  if (!S.stats.best || skin.price > SKINS[S.stats.best].price) S.stats.best = skin.id;
  updInvCount(); save();
  return it;
}
function removeItems(uids) {
  const set = new Set(uids);
  S.inv = S.inv.filter(it => !set.has(it.u));
  updInvCount(); save();
}
function sellItems(uids) {
  const set = new Set(uids);
  const sum = S.inv.filter(it => set.has(it.u)).reduce((a, it) => a + SKINS[it.id].price, 0);
  removeItems(uids);
  if (sum > 0) { setBalance(sum); sfx.coin(); }
  return sum;
}

/* ================= звук ================= */
let actx = null;
function ac() {
  if (!actx) { try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } }
  if (actx.state === 'suspended') actx.resume();
  return actx;
}
function beep(freq, dur = 0.05, type = 'square', vol = 0.04, when = 0) {
  if (!S.sound) return;
  const a = ac(); if (!a) return;
  const t = a.currentTime + when;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
}
const sfx = {
  tick: () => beep(1400, 0.025, 'square', 0.025),
  coin: () => { beep(988, 0.08, 'square', 0.04); beep(1319, 0.18, 'square', 0.04, 0.07); },
  win: (r) => {
    const big = r === 'cv' || r === 'g';
    [523, 659, 784, big ? 1047 : 0, big ? 1319 : 0].forEach((f, i) => f && beep(f, 0.18, 'triangle', 0.06, i * 0.09));
  },
  lose: () => { beep(220, 0.25, 'sawtooth', 0.05); beep(150, 0.35, 'sawtooth', 0.05, 0.15); },
  gem: () => beep(880 + Math.random() * 300, 0.09, 'triangle', 0.05),
  click: () => beep(600 + Math.random() * 200, 0.03, 'triangle', 0.04),
};
function renderSoundIcon() {
  $('#soundBtn').classList.toggle('on', S.sound);
  $('#soundIcon').setAttribute('d', S.sound
    ? 'M4 9h4l5-4v14l-5-4H4z M16 9a4 4 0 0 1 0 6 M18.5 6.5a8 8 0 0 1 0 11'
    : 'M4 9h4l5-4v14l-5-4H4z M16 9l5 6 M21 9l-5 6');
}

/* ================= разметка скинов и кейсов ================= */
function splitName(name) {
  const i = name.indexOf(' | ');
  return i === -1 ? [name, ''] : [name.slice(0, i), name.slice(i + 3)];
}
function gunSvg(type) {
  return `<svg class="gun" viewBox="0 0 120 48" aria-hidden="true"><path d="${SILHOUETTE[type] || SILHOUETTE.rifle}"/></svg>`;
}
/* настоящая картинка скина; если не загрузилась — показываем силуэт */
function skinPic(skin) {
  if (!skin.img) return gunSvg(skin.type);
  return `<span class="pic"><img src="${skin.img}" alt="" decoding="async" draggable="false" onerror="this.parentNode.classList.add('noimg')">${gunSvg(skin.type)}</span>`;
}
function skinCard(skin, o = {}) {
  const [w, f] = splitName(skin.name);
  const cls = ['skin', o.cls || '', (skin.r === 'g' || skin.r === 'cv') && o.glow ? 'gold-glow' : ''].join(' ');
  return `<div class="${cls}" style="--rc:${RARITY[skin.r].color}" ${o.attrs || ''} title="${esc(skin.name)} — ${RARITY[skin.r].name}">
    ${o.odds != null ? `<span class="odds">${o.odds}</span>` : ''}
    ${skinPic(skin)}
    <span class="w">${esc(w)}</span>
    <span class="n">${esc(f || w)}</span>
    <span class="p">${money(skin.price)}</span>
    ${o.extra || ''}
  </div>`;
}
function crate(c, lg) {
  return `<div class="crate${lg ? ' lg' : ''}" style="--cc:${c.color}" aria-hidden="true">
    <div class="body"></div><div class="lid"></div><div class="lock"></div><div class="mascot">${c.icon}</div>
  </div>`;
}
function oddsText(p) {
  if (p >= 0.1) return (p * 100).toFixed(1) + '%';
  if (p >= 0.01) return (p * 100).toFixed(2) + '%';
  return (p * 100).toFixed(3) + '%';
}

/* ================= модалка и тосты ================= */
let modalLocked = false;
function openModal(html, bind) {
  $('#modalCard').innerHTML = html;
  $('#modal').hidden = false;
  if (bind) bind($('#modalCard'));
  const first = $('#modalCard button'); if (first) first.focus();
}
function closeModal() { if (modalLocked) return; $('#modal').hidden = true; $('#modalCard').innerHTML = ''; }
$('#modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

function confirmBox(title, text, okLabel, onOk, danger) {
  openModal(`<h2>${esc(title)}</h2><p class="sub">${esc(text)}</p>
    <div class="modal-actions"><button class="btn" data-x="no">Отмена</button><button class="btn ${danger ? 'red' : 'gold'}" data-x="ok">${esc(okLabel)}</button></div>`,
  card => {
    $('[data-x=no]', card).onclick = closeModal;
    $('[data-x=ok]', card).onclick = () => { closeModal(); onOk(); };
  });
}

function toast(msg, kind = '') {
  const t = document.createElement('div');
  t.className = 'toast ' + kind; t.textContent = msg;
  $('#toasts').appendChild(t);
  setTimeout(() => { t.style.transition = 'opacity .3s'; t.style.opacity = '0'; setTimeout(() => t.remove(), 300); }, 2600);
}

/* ================= лента ================= */
function pushFeed(skin, who, where, me) {
  const el = document.createElement('div');
  el.className = 'feed-item' + (me ? ' me' : '');
  el.style.setProperty('--rc', RARITY[skin.r].color);
  el.title = skin.name;
  el.innerHTML = `${skinPic(skin)}<b>${esc(splitName(skin.name)[1] || skin.name)}</b><small>${esc(who)} · ${esc(where)}</small>`;
  const track = $('#feed');
  track.prepend(el);
  while (track.children.length > 30) track.lastChild.remove();
}
function botDrop() {
  const c = weighted(CASES, c => 1 / Math.sqrt(c.price));
  const o = weighted(c.odds, o => o.p);
  pushFeed(o.skin, pickOne(BOT_NAMES), c.name, false);
}
for (let i = 0; i < 14; i++) botDrop();
(function loop() { setTimeout(() => { if (!document.hidden) botDrop(); loop(); }, rand(2200, 5200)); })();

/* ================= роутер ================= */
const app = $('#app');
let cleanup = null;
const ROUTES = {
  cases: renderHome,
  inventory: renderInventory,
  upgrade: renderUpgrade,
  contract: renderContract,
  mines: renderMines,
  bonus: renderBonus,
  profile: renderProfile,
};
function route() {
  if (cleanup) { cleanup(); cleanup = null; }
  if (modalLocked) { modalLocked = false; }
  closeModal();
  const h = (location.hash || '#cases').slice(1);
  let navKey = h;
  if (h.startsWith('case-') && CASE_BY_ID[h.slice(5)]) { renderCasePage(CASE_BY_ID[h.slice(5)]); navKey = 'cases'; }
  else (ROUTES[h] || renderHome)();
  if (!ROUTES[navKey]) navKey = 'cases';
  $$('[data-nav]').forEach(a => a.classList.toggle('on', a.dataset.nav === navKey));
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);

/* ================= главная ================= */
function renderHome() {
  const best = S.stats.best != null ? SKINS[S.stats.best] : null;
  app.innerHTML = `
  <section class="hero">
    <div class="hero-main">
      <div class="eyebrow">Стартовый баланс 10 000 ₽</div>
      <h1>Открывай кейсы. <em>Лови нож.</em></h1>
      <p>${CASES.length} кейсов, апгрейды, контракты, сапёр и колесо бонусов. Деньги виртуальные, так что можно рисковать сколько угодно.</p>
      <div class="open-row">
        <button class="btn gold big" data-act="random-case">Случайный кейс</button>
        <a class="btn big" href="#bonus">Бесплатное колесо</a>
      </div>
      <div class="hero-art">${crate({ color: '#e4ae39', icon: '🔪' }, true)}</div>
    </div>
    <div class="hero-side">
      <div class="stat"><small>Баланс</small><b class="num">${money(S.balance)}</b></div>
      <div class="stat"><small>Инвентарь</small><b class="num">${money(invValue())}</b></div>
      <div class="stat"><small>Открыто кейсов</small><b class="num">${fmt(S.stats.opened)}</b></div>
      <div class="stat" style="--rc:${best ? RARITY[best.r].color : 'var(--muted)'}"><small>Лучший дроп</small>
        <b class="best">${best ? esc(best.name) : 'Пока пусто'}</b></div>
    </div>
  </section>
  ${CASE_GROUPS.map(g => `
    <section class="group">
      <div class="group-head"><h2>${esc(g.title)}</h2></div>
      <div class="case-grid">
        ${g.cases.map(c => `
          <a class="case-card" href="#case-${c.id}" style="--cc:${c.color}">
            ${crate(c)}
            <h3>${esc(c.name)}</h3>
            <div class="top-drop">топ: ${esc(c.odds[0].skin.name)}</div>
            <div class="price">${money(c.price)} <small>за открытие</small></div>
          </a>`).join('')}
      </div>
    </section>`).join('')}`;
  $('[data-act=random-case]').onclick = () => {
    const can = CASES.filter(c => c.price <= S.balance);
    location.hash = 'case-' + (can.length ? pickOne(can) : CASES.reduce((a, b) => a.price < b.price ? a : b)).id;
  };
}

/* ================= страница кейса ================= */
function renderCasePage(c) {
  let count = 1;
  let busy = false;
  app.innerHTML = `
  <div class="case-page-top">
    <div>${crate(c, true)}</div>
    <div>
      <a class="back" href="#cases">← Все кейсы</a>
      <h1>${esc(c.name)}</h1>
      <div class="meta">${c.items.length} предметов · шанс на топ ${oddsText(c.odds[0].p)}</div>
      <div class="open-row">
        <div class="seg" id="cnt">${[1, 2, 3, 4, 5].map(n => `<button data-n="${n}" class="${n === 1 ? 'on' : ''}">x${n}</button>`).join('')}</div>
        <button class="btn gold big" id="openBtn"></button>
        <label class="fast"><input type="checkbox" id="fast" ${S.fast ? 'checked' : ''}> Быстро</label>
      </div>
    </div>
  </div>
  <div class="rolls" id="rolls"></div>
  <h2 class="section-title">Содержимое кейса</h2>
  <div class="skin-grid">${c.odds.map(o => skinCard(o.skin, { odds: oddsText(o.p) })).join('')}</div>`;

  const openBtn = $('#openBtn');
  const updBtn = () => {
    const cost = c.price * count;
    openBtn.innerHTML = `Открыть за <span class="num">${money(cost)}</span>`;
    openBtn.disabled = busy || S.balance < cost;
  };
  const drawIdle = () => {
    const rolls = $('#rolls');
    rolls.innerHTML = Array.from({ length: count }, () => `<div class="roll${count > 1 ? ' compact' : ''}"><div class="marker"></div><div class="strip"></div></div>`).join('');
    $$('.roll', rolls).forEach(r => {
      const items = Array.from({ length: 24 }, () => weighted(c.odds, o => o.p).skin);
      const strip = $('.strip', r);
      strip.innerHTML = items.map(s => skinCard(s)).join('');
      const card = strip.firstElementChild;
      const step = card.offsetWidth + 8;
      strip.style.transform = `translateX(${r.clientWidth / 2 - step * 10 - card.offsetWidth / 2}px)`;
    });
  };
  updBtn(); drawIdle();

  $('#cnt').onclick = e => {
    const b = e.target.closest('button'); if (!b || busy) return;
    count = +b.dataset.n;
    $$('#cnt button').forEach(x => x.classList.toggle('on', x === b));
    updBtn(); drawIdle();
  };
  $('#fast').onchange = e => { S.fast = e.target.checked; save(); };

  openBtn.onclick = async () => {
    const cost = c.price * count;
    if (busy) return;
    if (S.balance < cost) { toast('Не хватает денег. Загляни в бонусы', 'bad'); return; }
    busy = true; updBtn();
    setBalance(-cost);
    S.stats.opened += count; S.stats.spent += cost;
    $('.crate.lg').classList.add('open');

    const wins = Array.from({ length: count }, () => weighted(c.odds, o => o.p).skin);
    const fast = S.fast;
    const rolls = $$('#rolls .roll');
    await Promise.all(rolls.map((r, i) => spinRoll(r, c, wins[i], fast, i === 0)));

    const its = wins.map(s => addItem(s));
    const total = wins.reduce((a, s) => a + s.price, 0);
    S.stats.won += total; save();
    wins.forEach(s => pushFeed(s, 'Ты', c.name, true));
    const topR = wins.reduce((a, s) => (s.price > a.price ? s : a), wins[0]).r;
    sfx.win(topR);
    $('.crate.lg') && $('.crate.lg').classList.remove('open');
    busy = false; updBtn();
    showWin(wins, its, total, c, () => { updBtn(); });
  };
}

function spinRoll(roll, c, winSkin, fast, ticks) {
  return new Promise(resolve => {
    const N = 60, W = 52;
    const items = Array.from({ length: N }, (_, i) => i === W ? winSkin : weighted(c.odds, o => o.p).skin);
    const strip = $('.strip', roll);
    strip.style.transform = 'translateX(0px)';
    strip.innerHTML = items.map(s => skinCard(s)).join('');
    const card = strip.firstElementChild;
    const cw = card.offsetWidth, step = cw + 8;
    const center = roll.clientWidth / 2;
    const startX = center - step * 3 - cw / 2;
    const endX = center - (W * step + cw / 2) + rand(-cw * 0.38, cw * 0.38);
    const dur = fast ? 1400 : 6200 + rand(-400, 400);
    const ease = t => 1 - Math.pow(1 - t, 4.2);
    const t0 = performance.now();
    let lastIdx = -1;
    strip.style.transform = `translateX(${startX}px)`;
    function frame(now) {
      const t = Math.min(1, (now - t0) / dur);
      const x = startX + (endX - startX) * ease(t);
      strip.style.transform = `translateX(${x}px)`;
      const idx = Math.floor((center - x) / step);
      if (ticks && idx !== lastIdx) { if (lastIdx !== -1) sfx.tick(); lastIdx = idx; }
      if (t < 1) requestAnimationFrame(frame);
      else { strip.children[W].classList.add('win'); setTimeout(resolve, fast ? 250 : 500); }
    }
    requestAnimationFrame(frame);
  });
}

function showWin(wins, its, total, c, after) {
  const one = wins.length === 1;
  openModal(`
    <h2>${one ? 'Выпало!' : 'Твой дроп'}</h2>
    <p class="sub">${one ? esc(RARITY[wins[0].r].name) : `${wins.length} предмета на ${money(total)}`}</p>
    <div class="win-list ${one ? 'win-one' : ''}">${wins.map(s => skinCard(s, { glow: true })).join('')}</div>
    <div class="modal-actions">
      <button class="btn green" data-x="sell">Продать за <span class="num">${money(total)}</span></button>
      <button class="btn" data-x="keep">В инвентарь</button>
      ${c && S.balance >= c.price * wins.length ? `<button class="btn gold" data-x="again">Ещё раз</button>` : ''}
    </div>`,
  card => {
    $('[data-x=sell]', card).onclick = () => { sellItems(its.map(i => i.u)); closeModal(); toast('Продано: +' + money(total), 'good'); after && after(); };
    $('[data-x=keep]', card).onclick = () => { closeModal(); after && after(); };
    const again = $('[data-x=again]', card);
    if (again) again.onclick = () => { closeModal(); after && after(); $('#openBtn') && $('#openBtn').click(); };
  });
}

/* ================= инвентарь ================= */
function renderInventory() {
  let sort = 'new';
  const draw = () => {
    const list = S.inv.slice();
    if (sort === 'up') list.sort((a, b) => SKINS[a.id].price - SKINS[b.id].price);
    if (sort === 'down') list.sort((a, b) => SKINS[b.id].price - SKINS[a.id].price);
    app.innerHTML = `
      <div class="page-head"><div><div class="eyebrow">Инвентарь</div><h1>Твои скины</h1>
        <p>${S.inv.length} предметов на <span class="inv-sum">${money(invValue())}</span></p></div></div>
      ${S.inv.length ? `
      <div class="toolbar">
        <div class="seg" id="sort">
          <button data-s="new" class="${sort === 'new' ? 'on' : ''}">Новые</button>
          <button data-s="down" class="${sort === 'down' ? 'on' : ''}">Дороже</button>
          <button data-s="up" class="${sort === 'up' ? 'on' : ''}">Дешевле</button>
        </div>
        <span class="grow"></span>
        <button class="btn green" id="sellAll">Продать всё за <span class="num">${money(invValue())}</span></button>
      </div>
      <div class="skin-grid">${list.map(it => skinCard(SKINS[it.id], {
        extra: `<div class="actions"><button class="btn small" data-sell="${it.u}">Продать</button><a class="btn small" href="#upgrade" data-up="${it.u}">Апгрейд</a></div>`,
      })).join('')}</div>`
      : `<div class="empty"><b>Здесь пусто</b>Открой кейс, и скины появятся здесь.<br><a class="btn gold" href="#cases">К кейсам</a></div>`}`;
    const sortEl = $('#sort');
    if (sortEl) sortEl.onclick = e => { const b = e.target.closest('button'); if (b) { sort = b.dataset.s; draw(); } };
    const sa = $('#sellAll');
    if (sa) sa.onclick = () => confirmBox('Продать всё?', `${S.inv.length} предметов уйдут за ${money(invValue())}.`, 'Продать всё', () => {
      const sum = sellItems(S.inv.map(i => i.u)); toast('Продано: +' + money(sum), 'good'); draw();
    });
    $$('[data-sell]').forEach(b => b.onclick = () => { const sum = sellItems([b.dataset.sell]); toast('+' + money(sum), 'good'); draw(); });
    $$('[data-up]').forEach(a => a.onclick = () => { pendingUpgrade = a.dataset.up; });
  };
  draw();
}

/* ================= апгрейд ================= */
let pendingUpgrade = null;
function renderUpgrade() {
  let sel = new Set(pendingUpgrade && S.inv.some(i => i.u === pendingUpgrade) ? [pendingUpgrade] : []);
  pendingUpgrade = null;
  let target = null;
  let spinning = false;
  let angle = 0;

  const selSum = () => S.inv.filter(i => sel.has(i.u)).reduce((a, i) => a + SKINS[i.id].price, 0);
  const chance = () => target ? Math.min(0.9, selSum() / target.price * 1.05) : 0;

  app.innerHTML = `
    <div class="page-head"><div><div class="eyebrow">Апгрейд</div><h1>Рискни и прокачай скин</h1>
      <p>Выбери до 6 своих предметов и цель подороже. Чем дороже цель, тем меньше шанс. Проиграл — предметы сгорают.</p></div></div>
    <div class="upg">
      <div class="upg-col"><h3>Твои предметы</h3><div class="upg-slot" id="mineSlot"></div><div class="upg-list skin-grid" id="mineList"></div></div>
      <div class="upg-center">
        <div class="wheel">
          <svg viewBox="0 0 200 200" aria-hidden="true">
            <circle cx="100" cy="100" r="86" fill="none" stroke="var(--panel2)" stroke-width="16"/>
            <circle id="arc" cx="100" cy="100" r="86" fill="none" stroke="var(--good)" stroke-width="16" stroke-dasharray="0 541" transform="rotate(-90 100 100)" stroke-linecap="butt"/>
          </svg>
          <svg class="needle" id="needle" viewBox="0 0 200 200" aria-hidden="true"><path d="M100 6 L106 26 L94 26 Z" fill="var(--accent)"/></svg>
          <div class="center"><div><b id="chance">0%</b><small>шанс</small></div></div>
        </div>
        <div class="mult-row" id="mults">${[1.5, 2, 3, 5, 10, 20].map(m => `<button class="btn small" data-m="${m}">x${m}</button>`).join('')}</div>
        <button class="btn gold big" id="upBtn" disabled>Выбери предметы</button>
      </div>
      <div class="upg-col"><h3>Цель</h3><div class="upg-slot" id="tgtSlot"></div><div class="upg-list skin-grid" id="tgtList"></div></div>
    </div>`;

  const draw = () => {
    const sum = selSum();
    const mineSel = S.inv.filter(i => sel.has(i.u));
    $('#mineSlot').innerHTML = mineSel.length
      ? `<div><b class="num" style="font-size:22px">${money(sum)}</b><div class="muted">${mineSel.length} шт. выбрано</div></div>`
      : 'Нажми на предметы ниже';
    $('#mineList').innerHTML = S.inv.length
      ? S.inv.slice().sort((a, b) => SKINS[b.id].price - SKINS[a.id].price).map(it => skinCard(SKINS[it.id], { cls: 'pick' + (sel.has(it.u) ? ' sel' : ''), attrs: `data-u="${it.u}"` })).join('')
      : `<div class="empty" style="grid-column:1/-1"><b>Нет предметов</b><a class="btn gold" href="#cases">Открыть кейс</a></div>`;
    if (target && target.price <= sum) target = null;
    const targets = SKINS.filter(s => s.price > sum * 1.1).sort((a, b) => a.price - b.price);
    $('#tgtSlot').innerHTML = target ? skinCard(target, { glow: true }) : 'Выбери цель справа или множитель';
    $('#tgtList').innerHTML = sum ? targets.slice(0, 40).map(s => skinCard(s, { cls: 'pick' + (target === s ? ' sel' : ''), attrs: `data-t="${s.id}"`, odds: oddsText(Math.min(0.9, sum / s.price * 1.05)) })).join('') : '';
    const ch = chance();
    $('#chance').textContent = (ch * 100).toFixed(ch < 0.1 ? 2 : 1) + '%';
    $('#arc').setAttribute('stroke-dasharray', `${ch * 540.4} 541`);
    const btn = $('#upBtn');
    btn.disabled = spinning || !target || !sum;
    btn.textContent = !sum ? 'Выбери предметы' : !target ? 'Выбери цель' : 'Апгрейд';
  };
  draw();

  $('#mineList').onclick = e => {
    const el = e.target.closest('[data-u]'); if (!el || spinning) return;
    const u = el.dataset.u;
    if (sel.has(u)) sel.delete(u); else if (sel.size < 6) sel.add(u); else toast('Максимум 6 предметов', 'bad');
    draw();
  };
  $('#tgtList').onclick = e => {
    const el = e.target.closest('[data-t]'); if (!el || spinning) return;
    target = SKINS[+el.dataset.t]; draw();
  };
  $('#mults').onclick = e => {
    const b = e.target.closest('[data-m]'); if (!b || spinning) return;
    const sum = selSum(); if (!sum) { toast('Сначала выбери свои предметы', 'bad'); return; }
    const want = sum * +b.dataset.m;
    const cands = SKINS.filter(s => s.price > sum * 1.1);
    if (!cands.length) { toast('Дороже уже некуда', 'bad'); return; }
    target = cands.reduce((a, s) => Math.abs(Math.log(s.price / want)) < Math.abs(Math.log(a.price / want)) ? s : a);
    draw();
  };
  $('#upBtn').onclick = () => {
    if (spinning || !target) return;
    const ch = chance();
    const win = Math.random() < ch;
    const deg = win ? rand(2, Math.max(3, ch * 360 - 2)) : rand(ch * 360 + 2, 358);
    spinning = true; draw();
    angle = angle - (angle % 360) + 360 * 6 + deg;
    const needle = $('#needle');
    needle.style.transform = `rotate(${angle}deg)`;
    let ticker = setInterval(() => sfx.tick(), 120);
    setTimeout(() => clearInterval(ticker), 2600);
    setTimeout(() => {
      clearInterval(ticker);
      const used = [...sel];
      const tgt = target;
      removeItems(used);
      S.stats.upTotal++;
      if (win) { S.stats.upWin++; addItem(tgt); sfx.win(tgt.r); pushFeed(tgt, 'Ты', 'апгрейд', true); }
      else sfx.lose();
      save();
      sel = new Set(); target = null; spinning = false;
      if (win) showWin([tgt], [S.inv[0]], tgt.price, null, draw);
      else { toast('Не повезло. Предметы сгорели', 'bad'); }
      draw();
    }, 4100);
  };
}

/* ================= контракт ================= */
function renderContract() {
  const sel = new Set();
  const selSum = () => S.inv.filter(i => sel.has(i.u)).reduce((a, i) => a + SKINS[i.id].price, 0);
  const draw = () => {
    const sum = selSum();
    const chosen = S.inv.filter(i => sel.has(i.u));
    app.innerHTML = `
      <div class="page-head"><div><div class="eyebrow">Контракт</div><h1>Обмен 3–10 скинов на один</h1>
        <p>Отдаёшь от 3 до 10 предметов и получаешь один случайный скин стоимостью от 0,5 до 3,5 сумм контракта.</p></div></div>
      <div class="panel contract-bar">
        <div class="slots">${Array.from({ length: 10 }, (_, i) => chosen[i] ? `<i class="f" style="--rc:${RARITY[SKINS[chosen[i].id].r].color}"></i>` : '<i></i>').join('')}</div>
        <div><div class="muted" style="font-size:12px;font-weight:800">СУММА</div><b class="num" style="font-size:20px">${money(sum)}</b></div>
        <div class="muted">Можно получить: <b class="num" style="color:var(--fg)">${money(sum * 0.5)} – ${money(sum * 3.5)}</b></div>
        <span style="flex:1"></span>
        <button class="btn gold big" id="sign" ${sel.size >= 3 ? '' : 'disabled'}>${sel.size >= 3 ? 'Подписать контракт' : `Выбери ещё ${3 - sel.size}`}</button>
      </div>
      ${S.inv.length ? `<div class="skin-grid" id="clist" style="margin-top:16px">${S.inv.slice().sort((a, b) => SKINS[b.id].price - SKINS[a.id].price)
        .map(it => skinCard(SKINS[it.id], { cls: 'pick' + (sel.has(it.u) ? ' sel' : ''), attrs: `data-u="${it.u}"` })).join('')}</div>`
      : `<div class="empty" style="margin-top:16px"><b>Нечего подписывать</b>Нужно минимум 3 предмета.<br><a class="btn gold" href="#cases">К кейсам</a></div>`}`;
    const list = $('#clist');
    if (list) list.onclick = e => {
      const el = e.target.closest('[data-u]'); if (!el) return;
      const u = el.dataset.u;
      if (sel.has(u)) sel.delete(u); else if (sel.size < 10) sel.add(u); else { toast('Максимум 10 предметов', 'bad'); return; }
      sfx.click(); draw();
    };
    const sign = $('#sign');
    if (sign) sign.onclick = () => {
      const sum2 = selSum();
      const roll = Math.random();
      const m = roll < 0.45 ? rand(0.5, 1) : roll < 0.83 ? rand(1, 1.8) : rand(1.8, 3.5);
      const want = sum2 * m;
      const res = SKINS.reduce((a, s) => Math.abs(Math.log(s.price / want)) < Math.abs(Math.log(a.price / want)) ? s : a);
      removeItems([...sel]);
      const it = addItem(res);
      S.stats.contracts++; save();
      sfx.win(res.r);
      pushFeed(res, 'Ты', 'контракт', true);
      sel.clear();
      showWin([res], [it], res.price, null, draw);
      draw();
    };
  };
  draw();
}

/* ================= сапёр ================= */
function renderMines() {
  let bet = Math.min(100, Math.max(1, Math.floor(S.balance))) || 100;
  let mines = 3;
  let game = null; // {bet, mines, field:Set of mine idx, opened:Set}
  const mult = (n, k) => { let m = 1; for (let i = 0; i < n; i++) m *= (25 - i) / (25 - k - i); return m; };

  app.innerHTML = `
    <div class="page-head"><div><div class="eyebrow">Сапёр</div><h1>Найди кристаллы, обойди мины</h1>
      <p>Каждая открытая клетка увеличивает множитель. Забери выигрыш до того, как наткнёшься на мину.</p></div></div>
    <div class="mines">
      <div class="mines-side panel">
        <div class="field"><label for="bet">Ставка, ₽</label><input class="input" id="bet" type="number" min="1" step="1">
          <div class="quick"><button data-q="half">½</button><button data-q="double">x2</button><button data-q="max">Макс</button></div></div>
        <div class="field"><label>Мин на поле</label><div class="seg" id="mcount">${[1, 3, 5, 10, 20].map(n => `<button data-k="${n}" class="${n === 3 ? 'on' : ''}">${n}</button>`).join('')}</div></div>
        <button class="btn gold big" id="mBtn"></button>
        <div class="muted" id="mInfo"></div>
      </div>
      <div>
        <div class="mult-strip" id="mStrip"></div>
        <div class="board" id="board"></div>
      </div>
    </div>`;
  const betEl = $('#bet');
  betEl.value = bet;

  const draw = () => {
    const k = game ? game.mines : mines;
    const n = game ? game.opened.size : 0;
    $('#mStrip').innerHTML = Array.from({ length: Math.min(25 - k, 24) }, (_, i) => `<span class="${i < n ? 'on' : ''}">x${mult(i + 1, k).toFixed(2)}</span>`).join('');
    const board = $('#board');
    board.innerHTML = Array.from({ length: 25 }, (_, i) => {
      if (!game) return `<button class="cell" disabled aria-label="Клетка"></button>`;
      if (game.opened.has(i)) return `<button class="cell gem" disabled>💎</button>`;
      if (game.over) {
        if (game.field.has(i)) return `<button class="cell bomb${game.hit === i ? '' : ' ghost'}" disabled>💣</button>`;
        return `<button class="cell ghost" disabled>💎</button>`;
      }
      return `<button class="cell" data-i="${i}" aria-label="Открыть клетку"></button>`;
    }).join('');
    const btn = $('#mBtn');
    if (game && !game.over) {
      const win = game.bet * mult(n, k);
      btn.className = 'btn green big';
      btn.innerHTML = n ? `Забрать <span class="num">${money(win)}</span>` : 'Открой клетку';
      btn.disabled = !n;
      $('#mInfo').textContent = n ? `Следующая клетка: x${mult(n + 1, k).toFixed(2)}` : `Ставка ${money(game.bet)}`;
    } else {
      btn.className = 'btn gold big';
      btn.textContent = 'Начать игру';
      btn.disabled = false;
      $('#mInfo').textContent = `Баланс: ${money(S.balance)}`;
    }
    betEl.disabled = mines === null || (game && !game.over);
    $$('#mcount button').forEach(b => b.disabled = !!(game && !game.over));
  };
  draw();

  betEl.oninput = () => { bet = Math.max(0, Math.floor(+betEl.value || 0)); };
  $$('.quick button').forEach(b => b.onclick = () => {
    if (game && !game.over) return;
    const q = b.dataset.q;
    bet = q === 'half' ? Math.max(1, Math.floor(bet / 2)) : q === 'double' ? Math.min(Math.floor(S.balance), bet * 2) : Math.floor(S.balance);
    betEl.value = bet;
  });
  $('#mcount').onclick = e => {
    const b = e.target.closest('[data-k]'); if (!b || (game && !game.over)) return;
    mines = +b.dataset.k;
    $$('#mcount button').forEach(x => x.classList.toggle('on', x === b));
    game = null; draw();
  };
  $('#mBtn').onclick = () => {
    if (game && !game.over) {
      const win = game.bet * mult(game.opened.size, game.mines);
      setBalance(win); sfx.coin(); S.stats.minesWon++; save();
      toast('Выигрыш: +' + money(win), 'good');
      game.over = true; draw(); return;
    }
    if (bet < 1) { toast('Минимальная ставка 1 ₽', 'bad'); return; }
    if (bet > S.balance) { toast('Ставка больше баланса', 'bad'); return; }
    setBalance(-bet); S.stats.mines++; save();
    const field = new Set();
    while (field.size < mines) field.add(Math.floor(Math.random() * 25));
    game = { bet, mines, field, opened: new Set(), over: false, hit: -1 };
    draw();
  };
  $('#board').onclick = e => {
    const c = e.target.closest('[data-i]'); if (!c || !game || game.over) return;
    const i = +c.dataset.i;
    if (game.field.has(i)) { game.over = true; game.hit = i; sfx.lose(); toast('Бум! Ставка сгорела', 'bad'); }
    else {
      game.opened.add(i); sfx.gem();
      if (game.opened.size === 25 - game.mines) {
        const win = game.bet * mult(game.opened.size, game.mines);
        setBalance(win); S.stats.minesWon++; save(); sfx.win('g'); toast('Поле зачищено! +' + money(win), 'good');
        game.over = true;
      }
    }
    draw();
  };
}

/* ================= бонусы ================= */
const PRIZES = [
  { v: 50, c: '#4b69ff', w: 26 }, { v: 1000, c: '#d32ce6', w: 4 }, { v: 100, c: '#5e98d9', w: 24 }, { v: 250, c: '#8847ff', w: 16 },
  { v: 75, c: '#4b69ff', w: 24 }, { v: 2500, c: '#eb4b4b', w: 1.5 }, { v: 150, c: '#5e98d9', w: 20 }, { v: 500, c: '#8847ff', w: 8 },
];
const PROMOS = { DROPKA: 1000, FACEIT10: 1010, NOZH: 500 };

function renderBonus() {
  let wheelAngle = 0;
  let spinning = false;
  const clickPrice = () => Math.round(60 * Math.pow(1.7, S.clickLvl - 1));
  const broke = () => S.balance < Math.min(...CASES.map(c => c.price)) && S.inv.length === 0;

  app.innerHTML = `
    <div class="page-head"><div><div class="eyebrow">Бонусы</div><h1>Халява</h1>
      <p>Крути колесо раз в 5 минут, кликай монету и вводи промокоды.</p></div></div>
    <div class="bonus-grid">
      <div class="panel bonus-card">
        <h2>Колесо удачи</h2>
        <div class="bwheel"><div class="pin"></div><canvas id="wheel" width="560" height="560"></canvas></div>
        <button class="btn gold big" id="spin"></button>
      </div>
      <div class="panel bonus-card">
        <h2>Кликер</h2>
        <div style="position:relative" id="coinWrap"><button class="coin" id="coin" aria-label="Кликнуть монету">₽</button></div>
        <div class="clk-stats"><span>За клик: <b id="per">${S.clickLvl}</b> ₽</span><span>Всего кликов: <b id="clk">${fmt(S.stats.clicks)}</b></span></div>
        <button class="btn" id="lvlUp"></button>
        <hr style="width:100%;border:0;border-top:1px solid var(--line);margin:6px 0">
        <h2>Промокод</h2>
        <div class="promo-row"><input class="input" id="promo" placeholder="Например, DROPKA" autocomplete="off"><button class="btn gold" id="promoBtn">Ввести</button></div>
        <div id="brokeBox"></div>
      </div>
    </div>`;

  // колесо
  const cv = $('#wheel'), g = cv.getContext('2d');
  const R = cv.width / 2, seg = Math.PI * 2 / PRIZES.length;
  PRIZES.forEach((p, i) => {
    const a0 = -Math.PI / 2 + i * seg - seg / 2;
    g.beginPath(); g.moveTo(R, R); g.arc(R, R, R - 6, a0, a0 + seg); g.closePath();
    g.fillStyle = p.c; g.globalAlpha = i % 2 ? 0.85 : 1; g.fill(); g.globalAlpha = 1;
    g.strokeStyle = '#0e1118'; g.lineWidth = 4; g.stroke();
    g.save(); g.translate(R, R); g.rotate(a0 + seg / 2);
    g.fillStyle = '#fff'; g.font = '700 30px "JetBrains Mono", monospace'; g.textAlign = 'right'; g.textBaseline = 'middle';
    g.fillText(fmt(p.v), R - 34, 0); g.restore();
  });
  g.beginPath(); g.arc(R, R, 54, 0, Math.PI * 2); g.fillStyle = '#171d29'; g.fill();
  g.lineWidth = 6; g.strokeStyle = '#ffb547'; g.stroke();

  const spinBtn = $('#spin');
  const updSpin = () => {
    const left = S.bonusAt - Date.now();
    if (spinning) { spinBtn.disabled = true; spinBtn.textContent = 'Крутится…'; return; }
    if (left > 0) {
      const m = Math.floor(left / 60000), s = Math.floor(left / 1000) % 60;
      spinBtn.disabled = true; spinBtn.textContent = `Через ${m}:${String(s).padStart(2, '0')}`;
    } else { spinBtn.disabled = false; spinBtn.textContent = 'Крутить бесплатно'; }
  };
  updSpin();
  const iv = setInterval(updSpin, 1000);
  cleanup = () => clearInterval(iv);

  spinBtn.onclick = () => {
    if (spinning || S.bonusAt > Date.now()) return;
    spinning = true; updSpin();
    const idx = PRIZES.indexOf(weighted(PRIZES, p => p.w));
    const target = 360 - idx * (360 / PRIZES.length) + rand(-15, 15);
    wheelAngle = wheelAngle - (wheelAngle % 360) + 360 * 7 + target;
    cv.style.transform = `rotate(${wheelAngle}deg)`;
    const ticker = setInterval(() => sfx.tick(), 140);
    setTimeout(() => clearInterval(ticker), 3200);
    setTimeout(() => {
      clearInterval(ticker);
      spinning = false;
      S.bonusAt = Date.now() + BONUS_COOLDOWN;
      setBalance(PRIZES[idx].v); sfx.win(PRIZES[idx].v >= 1000 ? 'g' : 'm');
      toast('Колесо: +' + money(PRIZES[idx].v), 'good');
      updSpin(); drawBroke();
    }, 5100);
  };

  // кликер
  const updLvl = () => {
    const p = clickPrice();
    const b = $('#lvlUp');
    b.innerHTML = `Улучшить до ${S.clickLvl + 1} ₽/клик · <span class="num">${money(p)}</span>`;
    b.disabled = S.balance < p;
    $('#per').textContent = S.clickLvl;
  };
  updLvl();
  $('#coin').onclick = e => {
    setBalance(S.clickLvl); S.stats.clicks++; save(); sfx.click();
    $('#clk').textContent = fmt(S.stats.clicks);
    const f = document.createElement('span');
    f.className = 'float'; f.textContent = '+' + S.clickLvl;
    const r = $('#coinWrap').getBoundingClientRect();
    f.style.left = ((e.clientX || r.left + r.width / 2) - r.left - 10) + 'px';
    f.style.top = ((e.clientY || r.top + r.height / 2) - r.top - 20) + 'px';
    $('#coinWrap').appendChild(f);
    setTimeout(() => f.remove(), 800);
    updLvl();
  };
  $('#lvlUp').onclick = () => {
    const p = clickPrice(); if (S.balance < p) return;
    setBalance(-p); S.clickLvl++; save(); sfx.coin(); updLvl();
  };

  // промокоды
  $('#promoBtn').onclick = () => {
    const code = ($('#promo').value || '').trim().toUpperCase();
    if (!code) { toast('Впиши промокод', 'bad'); return; }
    if (!PROMOS[code]) { toast('Такого промокода нет', 'bad'); return; }
    if (S.promos.includes(code)) { toast('Этот промокод уже активирован', 'bad'); return; }
    S.promos.push(code); setBalance(PROMOS[code]); sfx.win('r');
    toast('Промокод: +' + money(PROMOS[code]), 'good');
    $('#promo').value = ''; updLvl();
  };
  $('#promo').onkeydown = e => { if (e.key === 'Enter') $('#promoBtn').click(); };

  function drawBroke() {
    const box = $('#brokeBox');
    if (!box) return;
    box.innerHTML = broke() ? `<button class="btn green" id="brokeBtn">Я на нуле, дайте 500 ₽</button>` : '';
    const bb = $('#brokeBtn');
    if (bb) bb.onclick = () => { if (!broke()) return; setBalance(500); toast('+500 ₽. Удачи!', 'good'); drawBroke(); };
  }
  drawBroke();
}

/* ================= профиль ================= */
function renderProfile() {
  const st = S.stats;
  const best = st.best != null ? SKINS[st.best] : null;
  const items = [
    ['Баланс', money(S.balance)],
    ['Стоимость инвентаря', money(invValue())],
    ['Открыто кейсов', fmt(st.opened)],
    ['Потрачено на кейсы', money(st.spent)],
    ['Выбито из кейсов', money(st.won)],
    ['Апгрейдов выиграно', `${fmt(st.upWin)} из ${fmt(st.upTotal)}`],
    ['Контрактов', fmt(st.contracts)],
    ['Сапёр: побед', `${fmt(st.minesWon)} из ${fmt(st.mines)}`],
    ['Кликов', fmt(st.clicks)],
  ];
  app.innerHTML = `
    <div class="page-head"><div><div class="eyebrow">Профиль</div><h1>Статистика</h1>
      <p>Всё хранится в этом браузере. На другом устройстве начнёшь с нуля.</p></div></div>
    <div class="prof-stats">${items.map(([k, v]) => `<div class="stat"><small>${k}</small><b class="num">${v}</b></div>`).join('')}</div>
    <h2 class="section-title">Лучший дроп</h2>
    ${best ? `<div style="max-width:260px">${skinCard(best, { glow: true })}</div>` : '<div class="empty"><b>Пока пусто</b>Открой первый кейс.</div>'}
    <div class="danger"><button class="btn red" id="reset">Сбросить прогресс</button><span class="muted">Баланс вернётся к 10 000 ₽, инвентарь и статистика удалятся.</span></div>`;
  $('#reset').onclick = () => confirmBox('Сбросить прогресс?', 'Баланс, инвентарь и статистика удалятся. Отменить нельзя.', 'Сбросить', () => {
    const snd = S.sound; S = freshState(); S.sound = snd; save();
    $('#balance').textContent = fmt(S.balance); updInvCount(); renderProfile(); toast('Прогресс сброшен');
  }, true);
}

/* ================= старт ================= */
// заранее грузим все картинки, чтобы в рулетке ничего не моргало
SKINS.forEach(sk => { if (sk.img) { const im = new Image(); im.decoding = 'async'; im.src = sk.img; } });
$('#soundBtn').onclick = () => { S.sound = !S.sound; save(); renderSoundIcon(); if (S.sound) sfx.click(); };
renderSoundIcon();
$('#balance').textContent = fmt(S.balance);
updInvCount();
route();
})();

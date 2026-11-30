/* Dropka — данные: редкости, скины, кейсы.
   Цены в виртуальных рублях. Цена кейса считается автоматически
   из ожидаемой стоимости дропа, чтобы баланс был честным (~90% возврата). */

const RARITY = {
  c:  { name: 'Ширпотреб',      color: '#b0c3d9', w: 1000 },
  i:  { name: 'Промышленное',   color: '#5e98d9', w: 600 },
  m:  { name: 'Армейское',      color: '#4b69ff', w: 320 },
  r:  { name: 'Запрещённое',    color: '#8847ff', w: 64 },
  cl: { name: 'Засекреченное',  color: '#d32ce6', w: 13 },
  cv: { name: 'Тайное',         color: '#eb4b4b', w: 2.6 },
  g:  { name: 'Редкий предмет', color: '#e4ae39', w: 0.7 },
};

/* [название, тип, редкость, цена] */
const SKINS_RAW = [
  ['P250 | Sand Dune', 'pistol', 'c', 6],
  ['Nova | Polar Mesh', 'shotgun', 'c', 5],
  ['G3SG1 | Desert Storm', 'sniper', 'c', 6],
  ['PP-Bizon | Sand Dashed', 'smg', 'c', 5],
  ['SCAR-20 | Sand Mesh', 'sniper', 'c', 6],
  ['MAG-7 | Sand Dune', 'shotgun', 'c', 5],

  ['UMP-45 | Urban DDPAT', 'smg', 'i', 9],
  ['Tec-9 | Groundwater', 'pistol', 'i', 10],
  ['M249 | Contrast Spray', 'rifle', 'i', 9],
  ['MP9 | Storm', 'smg', 'i', 11],
  ['Negev | Army Sheen', 'rifle', 'i', 8],
  ['Dual Berettas | Contractor', 'pistol', 'i', 9],

  ['Glock-18 | Off World', 'pistol', 'm', 45],
  ['P90 | Elite Build', 'smg', 'm', 55],
  ['FAMAS | Meow 36', 'rifle', 'm', 60],
  ['USP-S | Torque', 'pistol', 'm', 70],
  ['AK-47 | Elite Build', 'rifle', 'm', 95],
  ['Galil AR | Rocket Pop', 'rifle', 'm', 50],
  ['SSG 08 | Necropos', 'sniper', 'm', 40],
  ['Desert Eagle | Bronze Deco', 'pistol', 'm', 65],
  ['MAC-10 | Allure', 'smg', 'm', 45],
  ['Nova | Toy Soldier', 'shotgun', 'm', 35],

  ['USP-S | Cyrex', 'pistol', 'r', 260],
  ['P250 | Muertos', 'pistol', 'r', 350],
  ['MP7 | Nemesis', 'smg', 'r', 240],
  ['Five-SeveN | Angry Mob', 'pistol', 'r', 190],
  ['M4A4 | Evil Daimyo', 'rifle', 'r', 280],
  ['AWP | Atheris', 'sniper', 'r', 420],
  ['Glock-18 | Moonrise', 'pistol', 'r', 300],
  ['Nova | Rising Skull', 'shotgun', 'r', 150],
  ['AK-47 | Frontside Misty', 'rifle', 'r', 900],

  ['AK-47 | Redline', 'rifle', 'cl', 2200],
  ['Glock-18 | Wasteland Rebel', 'pistol', 'cl', 1100],
  ['M4A1-S | Cyrex', 'rifle', 'cl', 1300],
  ['Desert Eagle | Code Red', 'pistol', 'cl', 2600],
  ['AWP | Chromatic Aberration', 'sniper', 'cl', 3200],
  ['USP-S | Kill Confirmed', 'pistol', 'cl', 4800],
  ['M4A4 | Neo-Noir', 'rifle', 'cl', 3100],
  ['Zeus x27 | Olympus', 'pistol', 'cl', 2500],

  ['AK-47 | Vulcan', 'rifle', 'cv', 9500],
  ['M4A1-S | Printstream', 'rifle', 'cv', 11000],
  ['AWP | Asiimov', 'sniper', 'cv', 13000],
  ['Desert Eagle | Printstream', 'pistol', 'cv', 5400],
  ['AK-47 | Bloodsport', 'rifle', 'cv', 6200],
  ['M4A4 | Howl', 'rifle', 'cv', 520000],
  ['AWP | Gungnir', 'sniper', 'cv', 780000],
  ['AWP | Dragon Lore', 'sniper', 'cv', 1100000],

  ['★ Navaja Knife | Blue Steel', 'knife', 'g', 9000],
  ['★ Gut Knife | Tiger Tooth', 'knife', 'g', 12000],
  ['★ Gut Knife | Doppler', 'knife', 'g', 14000],
  ['★ Stiletto Knife | Crimson Web', 'knife', 'g', 30000],
  ['★ Flip Knife | Marble Fade', 'knife', 'g', 38000],
  ['★ Driver Gloves | King Snake', 'gloves', 'g', 45000],
  ['★ Bayonet | Tiger Tooth', 'knife', 'g', 52000],
  ['★ Skeleton Knife | Fade', 'knife', 'g', 85000],
  ['★ Specialist Gloves | Fade', 'gloves', 'g', 90000],
  ['★ M9 Bayonet | Lore', 'knife', 'g', 95000],
  ['★ Karambit | Gamma Doppler', 'knife', 'g', 120000],
  ['★ Butterfly Knife | Doppler', 'knife', 'g', 140000],
  ['★ Karambit | Fade', 'knife', 'g', 160000],
  ['★ Sport Gloves | Vice', 'gloves', 'g', 160000],
];

const SKINS = SKINS_RAW.map(([name, type, r, price], id) => ({ id, name, type, r, price }));
const SKIN_BY_NAME = Object.fromEntries(SKINS.map(s => [s.name, s]));
const byRarity = (...rs) => SKINS.filter(s => rs.includes(s.r)).map(s => s.name);
const cheaperThan = (max, ...rs) => SKINS.filter(s => rs.includes(s.r) && s.price <= max).map(s => s.name);

/* Кейсы: id, название, эмодзи-маскот, цвет ящика, список скинов */
const CASE_GROUPS = [
  {
    title: 'Столовая',
    cases: [
      { id: 'kompot', name: 'Компот', icon: '🧃', color: '#e07a3f',
        pool: [...byRarity('c', 'i'), 'Glock-18 | Off World', 'Nova | Toy Soldier', 'SSG 08 | Necropos', 'Nova | Rising Skull'] },
      { id: 'pyure', name: 'Пюрешка с котлеткой', icon: '🍛', color: '#d9a441',
        pool: [...byRarity('i', 'm'), 'Five-SeveN | Angry Mob', 'MP7 | Nemesis', 'USP-S | Cyrex', 'Glock-18 | Wasteland Rebel'] },
      { id: 'belyash', name: 'Беляш', icon: '🥟', color: '#c9733a',
        pool: [...byRarity('m', 'r'), 'AK-47 | Redline', 'M4A1-S | Cyrex', '★ Navaja Knife | Blue Steel'] },
      { id: 'chakchak', name: 'Чак-чак', icon: '🍯', color: '#f0b429',
        pool: [...byRarity('r', 'cl'), 'AK-47 | Bloodsport', 'Desert Eagle | Printstream', '★ Gut Knife | Tiger Tooth', '★ Gut Knife | Doppler'] },
      { id: 'beshbarmak', name: 'Бешбармак', icon: '🍲', color: '#b5502d',
        pool: [...byRarity('cl'), ...cheaperThan(15000, 'cv'), '★ Karambit | Fade', '★ Butterfly Knife | Doppler', '★ Bayonet | Tiger Tooth', '★ Flip Knife | Marble Fade'] },
    ],
  },
  {
    title: 'Двор',
    cases: [
      { id: 'golubi', name: 'Голуби', icon: '🕊️', color: '#8a9bb5',
        pool: [...byRarity('c'), ...byRarity('i'), 'P90 | Elite Build', 'FAMAS | Meow 36'] },
      { id: 'lavochka', name: 'Лавочка у подъезда', icon: '🪑', color: '#6f8f4e',
        pool: [...byRarity('i', 'm'), 'AWP | Atheris', 'M4A4 | Evil Daimyo', 'AK-47 | Frontside Misty'] },
      { id: 'turnik', name: 'Турник', icon: '🤸', color: '#4f86c6',
        pool: [...byRarity('m', 'r'), 'USP-S | Kill Confirmed', 'AWP | Chromatic Aberration', '★ Stiletto Knife | Crimson Web'] },
      { id: 'garazhi', name: 'Гаражи', icon: '🏚️', color: '#7a6a5a',
        pool: [...byRarity('r', 'cl'), 'AK-47 | Vulcan', 'AWP | Asiimov', '★ Driver Gloves | King Snake', '★ Specialist Gloves | Fade'] },
    ],
  },
  {
    title: 'Школа',
    cases: [
      { id: 'smenka', name: 'Сменка', icon: '👟', color: '#3fa7a0',
        pool: [...byRarity('c', 'i', 'm')] },
      { id: 'dnevnik', name: 'Дневник', icon: '📓', color: '#5b6ee1',
        pool: [...byRarity('m'), ...byRarity('r'), 'M4A4 | Neo-Noir'] },
      { id: 'dezhurstvo', name: 'Дежурство', icon: '🧹', color: '#9a5fd0',
        pool: [...byRarity('r', 'cl'), '★ Gut Knife | Doppler', '★ Skeleton Knife | Fade'] },
      { id: 'vypusknoi', name: 'Выпускной', icon: '🎓', color: '#d4af37',
        pool: [...byRarity('cl'), ...cheaperThan(15000, 'cv'), '★ M9 Bayonet | Lore', '★ Karambit | Gamma Doppler', '★ Sport Gloves | Vice'] },
    ],
  },
  {
    title: 'Легенды',
    cases: [
      { id: 'nozhevoy', name: 'Ножевой', icon: '🔪', color: '#c23b3b',
        pool: byRarity('g').filter(n => !n.includes('Gloves')) },
      { id: 'perchatki', name: 'Перчатки', icon: '🧤', color: '#2f9e6b',
        pool: [...cheaperThan(15000, 'cv'), '★ Driver Gloves | King Snake', '★ Specialist Gloves | Fade', '★ Sport Gloves | Vice'] },
      { id: 'howl', name: 'Вой', icon: '🐺', color: '#a33b2a',
        pool: [...byRarity('cl'), ...cheaperThan(15000, 'cv'), 'M4A4 | Howl'] },
      { id: 'dragon', name: 'Драконье логово', icon: '🐉', color: '#3a7d44',
        pool: [...byRarity('cv'), '★ Karambit | Fade', '★ Butterfly Knife | Doppler'] },
    ],
  },
];

const RTP = 0.9; // доля, которую кейс в среднем возвращает

function caseItems(c) {
  return [...new Set(c.pool)].map(n => SKIN_BY_NAME[n]).filter(Boolean);
}
function caseOdds(c) {
  const items = caseItems(c);
  const total = items.reduce((a, s) => a + RARITY[s.r].w, 0);
  return items.map(s => ({ skin: s, p: RARITY[s.r].w / total })).sort((a, b) => b.skin.price - a.skin.price);
}
function casePrice(c) {
  const ev = caseOdds(c).reduce((a, o) => a + o.p * o.skin.price, 0);
  const raw = ev / RTP;
  // округляем до «красивой» цены
  if (raw < 100) return Math.max(5, Math.round(raw));
  if (raw < 1000) return Math.round(raw / 5) * 5;
  if (raw < 10000) return Math.round(raw / 10) * 10;
  return Math.round(raw / 100) * 100;
}

const CASES = CASE_GROUPS.flatMap(g => g.cases);
CASES.forEach(c => { c.items = caseItems(c); c.odds = caseOdds(c); c.price = casePrice(c); });
const CASE_BY_ID = Object.fromEntries(CASES.map(c => [c.id, c]));

const BOT_NAMES = ['Санёк71', 'kpoIIIka', 'Барсик', 'Tilted_Tapok', 'molodec_2007', 'pixel_dealer', 'Лиза', 'Азамат', 'Ержан_про', 'дед_инсайд', 'Нурик', 'LayRex', 'Шашлычок', 'ak47_enjoyer', 'Тимур', 'Dinara'];

/* Силуэты оружия: viewBox 0 0 120 48 */
const SILHOUETTE = {
  rifle:   'M2 22 L20 18 L60 18 L64 14 L110 14 L110 18 L118 18 L118 21 L72 22 L68 26 L58 26 L52 42 L42 42 L46 26 L34 26 L26 38 L16 38 L20 28 L2 30 Z',
  pistol:  'M30 12 L96 12 L96 22 L60 22 L58 26 L52 26 L48 42 L34 42 L38 24 L30 22 Z',
  smg:     'M10 18 L28 16 L90 16 L90 13 L108 13 L108 19 L90 20 L84 24 L70 24 L66 40 L58 40 L60 24 L44 24 L40 34 L32 34 L34 24 L10 26 Z',
  sniper:  'M2 24 L22 18 L58 18 L60 12 L84 12 L86 18 L118 18 L118 21 L70 22 L64 26 L52 26 L48 36 L40 36 L42 26 L30 26 L24 34 L12 34 L14 28 L2 30 Z',
  shotgun: 'M4 22 L24 18 L112 18 L112 23 L70 23 L70 27 L44 27 L40 24 L30 26 L22 36 L10 36 L14 27 L4 28 Z',
  knife:   'M8 30 L46 27 L50 23 L112 14 Q104 28 60 32 L52 35 L46 33 L8 37 Z',
  gloves:  'M44 44 L44 24 Q44 20 47 20 L47 9 Q47 6 50 6 Q53 6 53 9 L53 19 L55 6 Q55 3 58 3 Q61 3 61 6 L61 19 L63 8 Q63 5 66 5 Q69 5 69 8 L69 21 L71 13 Q71 10 74 10 Q77 10 77 13 L77 31 Q77 40 70 44 Z',
};

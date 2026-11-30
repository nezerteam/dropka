/* Dropka — данные: редкости, скины, кейсы.
   Цены в виртуальных рублях. Цена кейса считается автоматически
   из ожидаемой стоимости дропа, чтобы баланс был честным (~90% возврата). */

const RARITY = {
  c:  { name: 'Ширпотреб',      color: '#b0c3d9', w: 1000 },
  i:  { name: 'Промышленное',   color: '#5e98d9', w: 600 },
  m:  { name: 'Армейское',      color: '#4b69ff', w: 320 },
  r:  { name: 'Запрещённое',    color: '#8847ff', w: 110 },
  cl: { name: 'Засекреченное',  color: '#d32ce6', w: 38 },
  cv: { name: 'Тайное',         color: '#eb4b4b', w: 11 },
  g:  { name: 'Редкий предмет', color: '#e4ae39', w: 4 },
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

/* Картинки скинов со Steam CDN (источник ссылок: github.com/ByMykel/CSGO-API) */
const IMG_BASE = 'https://community.akamai.steamstatic.com/economy/image/';
const SKIN_IMG = {
"★ Driver Gloves | King Snake": "i0CoZ81Ui0m-9KwlBY1L_18myuGuq1wfhWSaZgMttyVfPaERSR0Wqmu7LAocGIGz3UqlXOLrxM-vMGmW8VNxu5T441rsfhr9kYDl7h1I4_utY5t-LvGYC3SbyOBJp-lgWyyMmRQguynLz4r6Iy7EbFchApNyR-dbtEbuw4XkN7jq7gHdjtoQzi37hiwYvytvt_FCD_Ql24JgJg",
"★ Specialist Gloves | Fade": "i0CoZ81Ui0m-9KwlBY1L_18myuGuq1wfhWSaZgMttyVfPaERSR0Wqmu7LAocGIGz3UqlXOLrxM-vMGmW8VNxu5Tk71ruQBH4jYLf-i5U-fe9V7d9JfOaD2uZ0vpJtuBtSha_nBovp3PQy42sdX6eagIjW5AlQOVetBXuk92xNLvg4gOMjd5AmC2ointB53w__a9cBqntWBk3",
"★ Sport Gloves | Vice": "i0CoZ81Ui0m-9KwlBY1L_18myuGuq1wfhWSaZgMttyVfPaERSR0Wqmu7LAocGIGz3UqlXOLrxM-vMGmW8VNxu5Tk5UvzWCL2kpn2-DFk_OKherB0H_KfG2Kv0ed4u95lRi67gVNx4T-Bw434IHyVb1QlAsd1FOUDthG4xNznMu3m4QXXg90Wzn_33C1I8G81tLaDi_rK",
"AK-47 | Redline": "i0CoZ81Ui0m-9KwlBY1L_18myuGuq1wfhWSaZgMttyVfPaERSR0Wqmu7LAocGIGz3UqlXOLrxM-vMGmW8VNxu5Dx60noTyLwlcK3wiFO0POlPPNSI_-RHGavzedxuPUnFniykEtzsWWBzoyuIiifaAchDZUjTOZe4RC_w4buM-6z7wzbgokUyzK-0H08hRGDMA",
"AK-47 | Elite Build": "i0CoZ81Ui0m-9KwlBY1L_18myuGuq1wfhWSaZgMttyVfPaERSR0Wqmu7LAocGIGz3UqlXOLrxM-vMGmW8VNxu5Dx60noTyLwlcK3wiFO0POlPPNSLfGAGmKC2NF6ueZhW2e2wh9y5GjTztirdSqfP1dyCpclR7FZ5xe9wNbhZei25FGPjokXxC2vkGoXuQLr5jvs",
"AK-47 | Vulcan": "i0CoZ81Ui0m-9KwlBY1L_18myuGuq1wfhWSaZgMttyVfPaERSR0Wqmu7LAocGIGz3UqlXOLrxM-vMGmW8VNxu5Dx60noTyLwlcK3wiFO0POlPPNSMuWRDGKC_uJ_t-l9AXCxxEh14zjTztivci2ePQZ2W8NzTecD4BKwloLiYeqxtAOIj9gUyyngznQeF7I6QE8",
"AK-47 | Frontside Misty": "i0CoZ81Ui0m-9KwlBY1L_18myuGuq1wfhWSaZgMttyVfPaERSR0Wqmu7LAocGIGz3UqlXOLrxM-vMGmW8VNxu5Dx60noTyLwlcK3wiFO0POlPPNSN_mdGmKC_v1mv_N9cCW6khUz_WvRm9r8JS-SaFMmWcN5ReMD4BDsltDkN-Prs1DfjN9Cn3r_jC4YvHl1o7FVgJsyBlQ",
"AK-47 | Bloodsport": "i0CoZ81Ui0m-9KwlBY1L_18myuGuq1wfhWSaZgMttyVfPaERSR0Wqmu7LAocGIGz3UqlXOLrxM-vMGmW8VNxu5Dx60noTyLwlcK3wiVI0POlPPNSIvycAWOD0eFkpN5lRi67gVN15mmDw9egci_EPFAkDMQlTeZe4EXplNa0Yrvr5wbd345GyHioiC4b8G81tFuqg_k_",
"AWP | Asiimov": "i0CoZ81Ui0m-9KwlBY1L_18myuGuq1wfhWSaZgMttyVfPaERSR0Wqmu7LAocGIGz3UqlXOLrxM-vMGmW8VNxu5Dx60noTyLwiYbf_jdk7uW-V6V-Kf2cGFidxOp_pewnF3nhxEt0sGnSzN76dH3GOg9xC8FyEORftRe-x9PuYurq71bW3d8UnjK-0H0YSTpMGQ",
"AWP | Chromatic Aberration": "i0CoZ81Ui0m-9KwlBY1L_18myuGuq1wfhWSaZgMttyVfPaERSR0Wqmu7LAocGIGz3UqlXOLrxM-vMGmW8VNxu5Dx60noTyLwiYbf_jdk7uW-V6dlMv-eD1iAyOB9j-1gSCGn2x50tT_Tm9f4cXORPA4oWJckFOMLtha_x9e1Nu-35QfbjYtHyiythitXrnE8ylr09zg",
"AWP | Atheris": "i0CoZ81Ui0m-9KwlBY1L_18myuGuq1wfhWSaZgMttyVfPaERSR0Wqmu7LAocGIGz3UqlXOLrxM-vMGmW8VNxu5Dx60noTyLwiYbf_jdk7uW-V7JkMPWBMWuZxuZi_rZsS3zgzU8isW3dnIr6eHKfPVAhDpojEe9YsUW4xta1Nuzm5FDci4NbjXKpmWVQppo",
"AWP | Dragon Lore": "i0CoZ81Ui0m-9KwlBY1L_18myuGuq1wfhWSaZgMttyVfPaERSR0Wqmu7LAocGIGz3UqlXOLrxM-vMGmW8VNxu5Dx60noTyLwiYbf_jdk4veqYaF7IfysCnWRxuF4j-B-Xxa_nBovp3Pdwtj9cC_GaAd0DZdwQu9fuhS4kNy0NePntVTbjYpCyyT_3CgY5i9j_a9cBkcCWUKV",
"AWP | Gungnir": "i0CoZ81Ui0m-9KwlBY1L_18myuGuq1wfhWSaZgMttyVfPaERSR0Wqmu7LAocGIGz3UqlXOLrxM-vMGmW8VNxu5Dx60noTyLwiYbf-jFk7uW-V6N4LvedB3WvzedxuPUnHnjnzUl0sWrdztitI3rDZgJzAsZ1QOFY4UPqldDgMO_l41HXit9AmTK-0H227dAsvQ",
"★ Bayonet | Tiger Tooth": "i0CoZ81Ui0m-9KwlBY1L_18myuGuq1wfhWSaZgMttyVfPaERSR0Wqmu7LAocGIGz3UqlXOLrxM-vMGmW8VNxu5Dx60noTyLzn4_v8ydP0POgV7BkJ_WBMWiCwOBxtd5lRi67gVMhsGrTntn4ci-ROAYlXMBwE7YL5BaxxIHjY-vq7w3X398RxS78iylK8G81tBow9RWL",
"PP-Bizon | Sand Dashed": "i0CoZ81Ui0m-9KwlBY1L_18myuGuq1wfhWSaZgMttyVfPaERSR0Wqmu7LAocGIGz3UqlXOLrxM-vMGmW8VNxu5Dx60noTyLzl4zv8x1I_826abRoH-ObAXWE_v13vuVWQyC0nQlp62XcyNygJCrDawR1WZIlQ7QL4xS_wNblPu_h7gOP3oJHynr8iHhK6zErvbioPrlsUA",
"Desert Eagle | Bronze Deco": "i0CoZ81Ui0m-9KwlBY1L_18myuGuq1wfhWSaZgMttyVfPaERSR0Wqmu7LAocGIGz3UqlXOLrxM-vMGmW8VNxu5Dx60noTyL1m5fn8Sdk7v-RarZiLuqWMXSAwPx9vORWQyC0nQlp4zzdydqtJXuTOgZzW5F4QbNZ4UK7l9e1N-Pq5AeNj9hHmH783S9J6zErvbgcMfnnyA",
"Desert Eagle | Printstream": "i0CoZ81Ui0m-9KwlBY1L_18myuGuq1wfhWSaZgMttyVfPaERSR0Wqmu7LAocGIGz3UqlXOLrxM-vMGmW8VNxu5Dx60noTyL1m5fn8Sdk7OeRbKFsJ8-DHG6e1f1iouRoQha_nBovp3OGmdeqInyVP1V0XsYlRbEI50a5wNyzZr605AyI3t5MmCSohylAuC89_a9cBoMY9UkV",
"Desert Eagle | Code Red": "i0CoZ81Ui0m-9KwlBY1L_18myuGuq1wfhWSaZgMttyVfPaERSR0Wqmu7LAocGIGz3UqlXOLrxM-vMGmW8VNxu5Dx60noTyL1m5fn8Sdk6OGRbKFsJ_yWMWaXxvxzo_JmXRa_nBovp3PRmNj4c3mTb1RxC5cjF-EItRnrlNzkYrnk5gaI3Y0UmyX52H9K7ixs_a9cBsGEcOCn",
"Dual Berettas | Contractor": "i0CoZ81Ui0m-9KwlBY1L_18myuGuq1wfhWSaZgMttyVfPaERSR0Wqmu7LAocGIGz3UqlXOLrxM-vMGmW8VNxu5Dx60noTyL0kp_0-B1I4M2-ZadSLPmUBnPekb8g5LI8Hyi2l01z42Tdmdj9cXiRaA4jXJp4E7YJ4Ra8lILmP-7itBue1dzkV1WWjA",
"FAMAS | Meow 36": "i0CoZ81Ui0m-9KwlBY1L_18myuGuq1wfhWSaZgMttyVfPaERSR0Wqmu7LAocGIGz3UqlXOLrxM-vMGmW8VNxu5Dx60noTyL3n5vh7h1c_M2oaalsM8-QAXWA_uNzv_ZWQyC0nQlp6jvVztaudCnEbAUgDsckFOAJsBLtlN2yP7zqslGMiooXyCX43H8Y5zErvbiVlZtU7g",
"Five-SeveN | Angry Mob": "i0CoZ81Ui0m-9KwlBY1L_18myuGuq1wfhWSaZgMttyVfPaERSR0Wqmu7LAocGIGz3UqlXOLrxM-vMGmW8VNxu5Dx60noTyL3l4Dl7idN6vyRa7FSJvmFC1iDxPhzvt5oQS6hjCIrujqNjsH_cy2RagUjA8BwR-de5hjskNflNrnqsgaLiYgRyyythitM7Hw-sekKT-N7rXEld5dH",
"G3SG1 | Desert Storm": "i0CoZ81Ui0m-9KwlBY1L_18myuGuq1wfhWSaZgMttyVfPaERSR0Wqmu7LAocGIGz3UqlXOLrxM-vMGmW8VNxu5Dx60noTyL2zYXnrB1T9s2qbbdoMuSsAm6Xyfo45bU5S3i1wR5w5DnUyt6tIyqVOAEkCccjQ7Nb4RbslYayPr7i4FGPjpUFk3uqKe2F9w",
"Galil AR | Rocket Pop": "i0CoZ81Ui0m-9KwlBY1L_18myuGuq1wfhWSaZgMttyVfPaERSR0Wqmu7LAocGIGz3UqlXOLrxM-vMGmW8VNxu5Dx60noTyL2n5rp8SNJ0PG7V6NsLPmfD3Wv0e9kpOhqQyygqhEutDWR1Nf8eXzDP1InCMR3QucIshjrktexMOqz4QPcjo1Gz3qq2H9L5ylu4ugcEf1yh3Lp9zc",
"Glock-18 | Moonrise": "i0CoZ81Ui0m-9KwlBY1L_18myuGuq1wfhWSaZgMttyVfPaERSR0Wqmu7LAocGIGz3UqlXOLrxM-vMGmW8VNxu5Dx60noTyL2kpnj9h1a7s2pZKtuK8_CVliF0-x3vt5kQCa9qhsipTiXpYPwJiPTcANzXJNyFOEMthXsktHhMLzl4FaK3toWn3iqhi9BvHw9su5UU6Zw-_bJz1aWcX-Jd_0",
"Glock-18 | Off World": "i0CoZ81Ui0m-9KwlBY1L_18myuGuq1wfhWSaZgMttyVfPaERSR0Wqmu7LAocGIGz3UqlXOLrxM-vMGmW8VNxu5Dx60noTyL2kpnj9h1Y-s2pZKtuK8-aAGOZxuFJvOhuRz39xRly4WSDm4z9dHvCOg8iC5pxQrZethbsk4C1MbnnsQTag4pFyy_9hzQJsHjSW_TM0g",
"Glock-18 | Wasteland Rebel": "i0CoZ81Ui0m-9KwlBY1L_18myuGuq1wfhWSaZgMttyVfPaERSR0Wqmu7LAocGIGz3UqlXOLrxM-vMGmW8VNxu5Dx60noTyL2kpnj9h1Y-s2pZKtuK8-ED3SExOJ3vuVWXSyxkBEYvzSCkpu3Iy7GPFUnC5t3EO4I4Bm6w4DmNu3k4lCN3YNNniz23HsY6Xxv5rwCU71lpPMpvj9PCw",
"★ Butterfly Knife | Doppler": "i0CoZ81Ui0m-9KwlBY1L_18myuGuq1wfhWSaZgMttyVfPaERSR0Wqmu7LAocGIGz3UqlXOLrxM-vMGmW8VNxu5Dx60noTyL6kJ_m-B1Z-ua6bbZrLOmsD2qvw-J3s-p5SiihmSIqsi-HlorwOy7DAVRPVssnHaMUuhe9xIHlMuvqtgPf2IoTyC383Sod7CY-sr4DVfZ2qKPU3g-TNuE-545DeqjFvb87vg",
"★ Flip Knife | Marble Fade": "i0CoZ81Ui0m-9KwlBY1L_18myuGuq1wfhWSaZgMttyVfPaERSR0Wqmu7LAocGIGz3UqlXOLrxM-vMGmW8VNxu5Dx60noTyL6kJ_m-B1d4_u-V6VgH_2SHGWcxNFwseVscCW6khUz_WqBnt2qIyrBPwMoCcN1R7YCtRa7kofhY7nk4gzajNhEzyT43HhK6CZ1o7FVaZCrJoQ",
"★ Gut Knife | Doppler": "i0CoZ81Ui0m-9KwlBY1L_18myuGuq1wfhWSaZgMttyVfPaERSR0Wqmu7LAocGIGz3UqlXOLrxM-vMGmW8VNxu5Dx60noTyL6kJ_m-B1c-uaRaalSIvySDWyAxO9kvN5kTjuxmRguqTiBpYPwJiPTcFInDpVyELMOshO9wYHvZujk5VPagotHnC6viixLui5jsr1XWKcgqKTJz1aW4QQYg2A",
"★ Gut Knife | Tiger Tooth": "i0CoZ81Ui0m-9KwlBY1L_18myuGuq1wfhWSaZgMttyVfPaERSR0Wqmu7LAocGIGz3UqlXOLrxM-vMGmW8VNxu5Dx60noTyL6kJ_m-B1c-uaRaapSNPmUC3Wvzvx3vuZscCW6khUz_WyGyIv7I3nBOlchDZV3RO8JsEa7wYXnNr_n4AeI39pNyX_22yxO6id1o7FVdgPDjag",
"★ Navaja Knife | Blue Steel": "i0CoZ81Ui0m-9KwlBY1L_18myuGuq1wfhWSaZgMttyVfPaERSR0Wqmu7LAocGIGz3UqlXOLrxM-vMGmW8VNxu5Dx60noTyL6kJ_m-B1c9uK9cZtnIfOYBWmZx-tJsfBWTSWmkBkYuDOMnIrGLSLANkI-CJEiQuAM4BTqktbvM-_n4wOLiI5NyyWriyoa5itp5rtUBadxqafVjRaBb-OzSQ4Ong",
"★ Karambit | Fade": "i0CoZ81Ui0m-9KwlBY1L_18myuGuq1wfhWSaZgMttyVfPaERSR0Wqmu7LAocGIGz3UqlXOLrxM-vMGmW8VNxu5Dx60noTyL6kJ_m-B1Q7uCvZaZkNM-SD1iWwOpzj-1gSCGn20tztm_UyIn_JHKUbgYlWMcmQ-ZcskSwldS0MOnntAfd3YlMzH35jntXrnE8SOGRGG8",
"★ Karambit | Gamma Doppler": "i0CoZ81Ui0m-9KwlBY1L_18myuGuq1wfhWSaZgMttyVfPaERSR0Wqmu7LAocGIGz3UqlXOLrxM-vMGmW8VNxu5Dx60noTyL6kJ_m-B1Q7uCvZaZkNM-SA1iVzOtkse1tcCSyhx8rtjSfn4vGLSLANkI-X8MjTLFYskTsw9bnZOuwsgSIj4sTniz-2i5A7yY6tbwGV6Nx-qGEjxaBb-MuPavopw",
"★ M9 Bayonet | Lore": "i0CoZ81Ui0m-9KwlBY1L_18myuGuq1wfhWSaZgMttyVfPaERSR0Wqmu7LAocGIGz3UqlXOLrxM-vMGmW8VNxu5Dx60noTyL6kJ_m-B1Wts2sab1iLvWHMWSF_uMvj-NoVha_mg8ijDGMnYftbyrBOw52D5R0FOYPtkG6ltOxNrjl4FPdiN0WzC723SxP6ypp6u8LVKY7uvqAFpeI3XY",
"★ Skeleton Knife | Fade": "i0CoZ81Ui0m-9KwlBY1L_18myuGuq1wfhWSaZgMttyVfPaERSR0Wqmu7LAocGIGz3UqlXOLrxM-vMGmW8VNxu5Dx60noTyL6kJ_m-B1I5PeibbBiLs-SD1iWwOpzj-1gSCGn20kjt2-En9mpcCmQag8hXsciQeJYthW9kILkMLji4g3Ygo8Uznj6jX9XrnE8raC5r1M",
"★ Stiletto Knife | Crimson Web": "i0CoZ81Ui0m-9KwlBY1L_18myuGuq1wfhWSaZgMttyVfPaERSR0Wqmu7LAocGIGz3UqlXOLrxM-vMGmW8VNxu5Dx60noTyL6kJ_m-B1I-_uibbB5L8-bF1iHxOxlj-pnRi-2qhEutDWR1I2ueXjCOFJ2W8Z2FuALsBC5k9CyN7vh71bWjIhNzSz8iisa6C09674cEf1yOXY08fc",
"M249 | Contrast Spray": "i0CoZ81Ui0m-9KwlBY1L_18myuGuq1wfhWSaZgMttyVfPaERSR0Wqmu7LAocGIGz3UqlXOLrxM-vMGmW8VNxu5Dx60noTyL8zMK5wjFL0OG-eqV0H_yaCW-Ej-shsbBtS3q2wkUitWzUz9b_c3vEZ1UhD5R4F-QL40a8m4HuZbnitlfAy9USVV6qaxA",
"M4A4 | Howl": "i0CoZ81Ui0m-9KwlBY1L_18myuGuq1wfhWSaZgMttyVfPaERSR0Wqmu7LAocGIGz3UqlXOLrxM-vMGmW8VNxu5Dx60noTyL8ypexwiFO0P_6afVSKP-EAm6extF6ueZhW2exwkl2tmTXwt39eCiUPQR2DMN4TOVetUK8xoLgM-K341eM2otDnC6okGoXufBz_TAB",
"M4A4 | Evil Daimyo": "i0CoZ81Ui0m-9KwlBY1L_18myuGuq1wfhWSaZgMttyVfPaERSR0Wqmu7LAocGIGz3UqlXOLrxM-vMGmW8VNxu5Dx60noTyL8ypexwiFO0P_6afBSJeaaAliUwOd7qe5WQyC0nQlp4GqGz42ucCqXaQMhDpd4R-AIsxK6ktXgZePltVPXitoRn3-tjCgd6zErvbijVJZd2Q",
"M4A4 | Neo-Noir": "i0CoZ81Ui0m-9KwlBY1L_18myuGuq1wfhWSaZgMttyVfPaERSR0Wqmu7LAocGIGz3UqlXOLrxM-vMGmW8VNxu5Dx60noTyL8ypexwiFO0P_6afBSLvWcMWmfyPxJvOhuRz39wE1142vSztmvInvBOgV0W5R1FLYNuxW4wIbgNrmx4g2Kj4tMmCX93zQJsHgJr0dqFw",
"M4A1-S | Cyrex": "i0CoZ81Ui0m-9KwlBY1L_18myuGuq1wfhWSaZgMttyVfPaERSR0Wqmu7LAocGIGz3UqlXOLrxM-vMGmW8VNxu5Dx60noTyL8ypexwjFS4_ega6F_H_OGMWrEwL9lj-JwXSyrqhEutDWR1N77cimSbQQgC8F5QLYCsELpltTnZuvk7wbcjdhDzy_43yMb6ilvt7kcEf1yDWu2yf8",
"M4A1-S | Printstream": "i0CoZ81Ui0m-9KwlBY1L_18myuGuq1wfhWSaZgMttyVfPaERSR0Wqmu7LAocGIGz3UqlXOLrxM-vMGmW8VNxu5Dx60noTyL8ypexwjFS4_ega6F_H_OGMWrEwL9lj_F7Rienhgk1tjyIpYPwJiPTcAAoCpsiEO5ZsUbpm9C2Zuni4VHW3o5EzSX62HxP7Sg96-hWVqYi_6TJz1aW0nxrkGs",
"MAC-10 | Allure": "i0CoZ81Ui0m-9KwlBY1L_18myuGuq1wfhWSaZgMttyVfPaERSR0Wqmu7LAocGIGz3UqlXOLrxM-vMGmW8VNxu5Dx60noTyL8n5WxrR1Y-s2jaac8cM-aHWifz-B3j-1gSCGn209w626GnNuucC2SaFMiC8B3FuUJ5kW7wdPnZe7g7gyP2Y4Ry3_5hnlXrnE8RS4Y9Xw",
"MAG-7 | Sand Dune": "i0CoZ81Ui0m-9KwlBY1L_18myuGuq1wfhWSaZgMttyVfPaERSR0Wqmu7LAocGIGz3UqlXOLrxM-vMGmW8VNxu5Dx60noTyL8n5G3wjFU0OGvZqBSLPmUBnPew-0jtrk6TnDgwEwl4j-GzdqtcHnFPAdxXpMmRLIN5EW8w9KzM-rnshue1dx36R-nYw",
"MP7 | Nemesis": "i0CoZ81Ui0m-9KwlBY1L_18myuGuq1wfhWSaZgMttyVfPaERSR0Wqmu7LAocGIGz3UqlXOLrxM-vMGmW8VNxu5Dx60noTyL8jsHf_jdk4uL5V6poLeOaHVicyOl-pK87Hyu1kR5_5j_WntigcXmXOlBzCZUjQeMLtBG6x9HuNrvl4gCP2I1B02yg2TXalB0S",
"MP9 | Storm": "i0CoZ81Ui0m-9KwlBY1L_18myuGuq1wfhWSaZgMttyVfPaERSR0Wqmu7LAocGIGz3UqlXOLrxM-vMGmW8VNxu5Dx60noTyL8js_f7i1k_OaheqlrMv-dGlicyOl-pK8_S3zjxRh_5mmGn9epIymQPQBxDpQlFuUJ5xa6kt2yZLjkswLY2ooT02yg2WH9Y1dp",
"Negev | Army Sheen": "i0CoZ81Ui0m-9KwlBY1L_18myuGuq1wfhWSaZgMttyVfPaERSR0Wqmu7LAocGIGz3UqlXOLrxM-vMGmW8VNxu5Dx60noTyL_m5Hl6x1a4s2veql0H-ObB2mV_uJ_t-l9AXrikxgk6z-EyYytcHLGbAclC8EhE-QJthjplN2yZO3gtVbcjIsXzSzgznQeWdeDBGI",
"Nova | Toy Soldier": "i0CoZ81Ui0m-9KwlBY1L_18myuGuq1wfhWSaZgMttyVfPaERSR0Wqmu7LAocGIGz3UqlXOLrxM-vMGmW8VNxu5Dx60noTyL_kYDhwiFO0PyhfqVSNP-KMXSfzep_tfNWQyC0nQlp42zVytutcCmTZgchW5omTbNc5ka8l9XvM77jtACL34lBm3__iShI6TErvbjr52W2-A",
"Nova | Rising Skull": "i0CoZ81Ui0m-9KwlBY1L_18myuGuq1wfhWSaZgMttyVfPaERSR0Wqmu7LAocGIGz3UqlXOLrxM-vMGmW8VNxu5Dx60noTyL_kYDhwiFO0OGlfahhH_6cGGavzedxuPUnSSy3wEV-4miHyt__eHKSOA4pA5JxE7UJ5kO9l4HmZuixtgHZgoMTyDK-0H1FVu2S0A",
"Nova | Polar Mesh": "i0CoZ81Ui0m-9KwlBY1L_18myuGuq1wfhWSaZgMttyVfPaERSR0Wqmu7LAocGIGz3UqlXOLrxM-vMGmW8VNxu5Dx60noTyL_kYDhwjFL0P-re6xSIeKQGm6T_u15vvV7TjqnqhEutDWR1I7_dCmXbgEmWJYiFuZc4BPpkoWyYe3jsVbejt8QyiutjXxPuic45-wcEf1ynwKdBSU",
"P250 | Muertos": "i0CoZ81Ui0m-9KwlBY1L_18myuGuq1wfhWSaZgMttyVfPaERSR0Wqmu7LAocGIGz3UqlXOLrxM-vMGmW8VNxu5Dx60noTyLhzMOwwiFO0OL8PfRSLfGdCmacwNF6ueZhW2e1lh51sm3UmN37cHuUbQQhXJtwQO4C4BXsxtHjM-624A3a2IoWySiskGoXuSIJMqiP",
"P250 | Sand Dune": "i0CoZ81Ui0m-9KwlBY1L_18myuGuq1wfhWSaZgMttyVfPaERSR0Wqmu7LAocGIGz3UqlXOLrxM-vMGmW8VNxu5Dx60noTyLhzMOwwjFU0OGvZqBSLPmUBnPelesn5-RrSXDlwRhx5TjSwtmocCifPwQpDpshReBfsxPrk4DhNu3jshue1dy8VcXxuA",
"P90 | Elite Build": "i0CoZ81Ui0m-9KwlBY1L_18myuGuq1wfhWSaZgMttyVfPaERSR0Wqmu7LAocGIGz3UqlXOLrxM-vMGmW8VNxu5Dx60noTyLhx8bf_jdk_6v-V6lsM-SWHH6vzedxuPUnHyi1xE9xsGiDmdqpdnmRPwcgDZslRuAM40Trx93nNevj7gOPjdlGzzK-0H27CoeJJQ",
"SCAR-20 | Sand Mesh": "i0CoZ81Ui0m-9KwlBY1L_18myuGuq1wfhWSaZgMttyVfPaERSR0Wqmu7LAocGIGz3UqlXOLrxM-vMGmW8VNxu5Dx60noTyLinZfyr3Jk_OKRZaF-KM-AD2mU_uJ_t-l9AXHhwxwi5zyDmIqoeCmWaAUhXpUiRrFZsBHsxNXvM-jl5lTdgotDySzgznQefYC7ilk",
"SSG 08 | Necropos": "i0CoZ81Ui0m-9KwlBY1L_18myuGuq1wfhWSaZgMttyVfPaERSR0Wqmu7LAocGIGz3UqlXOLrxM-vMGmW8VNxu5Dx60noTyLijZGwpR1Y-s29e6M9eM-dC2SCzv55o95lRi67gVN26m_VnomsdiqTZwB0W5R5E7UCuxe6lICyMO3i7lDWjt4XyHj_iypB8G81tA-y21Aw",
"Zeus x27 | Olympus": "i0CoZ81Ui0m-9KwlBY1L_18myuGuq1wfhWSaZgMttyVfPaERSR0Wqmu7LAocGIGz3UqlXOLrxM-vMGmW8VNxu5Dx60noTyLln4Xl7x1B6ue9V7BlNf6XC3WvxuFyj-1gSCGn2xl2sm7XnI6hdC-XPAcmXsF2RLIP4xbslty2NLvqswePjYlEySn33S9XrnE8cYTqlUY",
"Tec-9 | Groundwater": "i0CoZ81Ui0m-9KwlBY1L_18myuGuq1wfhWSaZgMttyVfPaERSR0Wqmu7LAocGIGz3UqlXOLrxM-vMGmW8VNxu5Dx60noTyLlm5W5wjFU0P2iYbJoH_yaCW-Ej7om4eQ6H3zrxEwk4T-HmN78dirCb1MmA8Z3Re8D5hS5x9KzYrvkslPAy9USDDHRuWI",
"UMP-45 | Urban DDPAT": "i0CoZ81Ui0m-9KwlBY1L_18myuGuq1wfhWSaZgMttyVfPaERSR0Wqmu7LAocGIGz3UqlXOLrxM-vMGmW8VNxu5Dx60noTyLkk4a0qB1T9s2qbLRsNM-GHGWvzedxuPUnGS3hwBxxtm6Am4yreH2TP1N0A5EhROBb5Ba5k9TjYuLrtQWMjdhCyTK-0H2MxuWOFg",
"USP-S | Cyrex": "i0CoZ81Ui0m-9KwlBY1L_18myuGuq1wfhWSaZgMttyVfPaERSR0Wqmu7LAocGIGz3UqlXOLrxM-vMGmW8VNxu5Dx60noTyLkjYbf7itX6vytbbZSI-WsG3SA_u1vouRxcCW6khUz_TjdzdmsJyiTZg8kX8N4ELUP5EPsw9G1YeLn5VTXjY0WxS6rhiIYuCd1o7FV2N83Spg",
"USP-S | Kill Confirmed": "i0CoZ81Ui0m-9KwlBY1L_18myuGuq1wfhWSaZgMttyVfPaERSR0Wqmu7LAocGIGz3UqlXOLrxM-vMGmW8VNxu5Dx60noTyLkjYbf7itX6vytbbZSI-WsG3SA_uV_vO1WTCa9kxQ1vjiBpYPwJiPTcFB2Xpp5TO5cskG9lYCxZu_jsVCL3o4Xnij23ClO5ik9tegFA_It8qHJz1aWe-uc160",
"USP-S | Torque": "i0CoZ81Ui0m-9KwlBY1L_18myuGuq1wfhWSaZgMttyVfPaERSR0Wqmu7LAocGIGz3UqlXOLrxM-vMGmW8VNxu5Dx60noTyLkjYbf7itX6vytbbZSI-WsG3SA_v5kv-Z7SjqgnAsYvzSCkpu3cH2eZgcgD5cmTOQK5BftlobvY-zk4gCN2I4UyX-s3XhI7S4_supXA71lpPNCDDeLhA"
};
SKINS.forEach(s => { const h = SKIN_IMG[s.name]; s.img = h ? (h.startsWith('http') ? h : IMG_BASE + h + '/256fx192f') : ''; });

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

const RTP = 1.05; // доля, которую кейс в среднем возвращает (больше 1 — в среднем в плюс)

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

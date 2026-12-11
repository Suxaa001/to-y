
const DEFAULTS = {
groom: "Azizbek",
bride: "Nozanin",

groom2: "Sunnatillo",
bride2: "Farangiz",

groomFamily: "Xamroyevlar",
brideFamily: "Rizayevlar",

groomFamily2: "Xamroyevlar",
brideFamily2: "Xolovlar",

date: "2026-12-26T18:00",
  intro: [
    "Ikki yurak bir umrga birlashadigan kun yaqinlashmoqda.",
    "Quvonchimizni siz aziz mehmonlar bilan birga nishonlashni orzu qilamiz.",
    "Yorug' va baxtli oila qurishimizga guvoh bo'lishingizni so'raymiz."
  ],
  venue: "Shohsaroy to'yxonasi",
  address: "49RV+GHC, Karmana tumani, Navoiy viloyati",
  mapQuery: "49RV+GHC, Karmana, Navoiy",
  program: [
    { time: "18:00", title: "Mehmonlarni kutib olish", icon: "door" },
    { time: "18:30", title: "Nikoh marosimi", icon: "rings" },
    { time: "19:00", title: "Tabriklar", icon: "gift" },
    { time: "19:30", title: "Ziyofat va bazm", icon: "music" },
    { time: "22:00", title: "To'y torti", icon: "cake" },
    { time: "23:00", title: "Yakun", icon: "star" }
  ],
  gallery: ["photos/1..jpg", "photos/2..jpg", "photos/3..jpg"],
  music: "music/soft-piano.mp3"                           // masalan: "music.mp3"
};

const ICONS = {
  door: '<path d="M7 21V4h10v17M4 21h16M14 12v.01"/>',
  rings: '<circle cx="9" cy="14" r="5"/><circle cx="15" cy="14" r="5"/><path d="M12 5l-1.5-2h3z"/>',
  gift: '<rect x="4" y="9" width="16" height="11" rx="1"/><path d="M12 9v11M3 9h18v-3H3zM12 6c-3-4-6-1-4 0M12 6c3-4 6-1 4 0"/>',
  music: '<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',
  cake: '<path d="M4 20h16v-6H4zM4 14c3 2 5-2 8 0s5-2 8 0M12 10V6M12 4v.01"/>',
  star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  heart: '<path d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.5A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z"/>',
  camera: '<rect x="3" y="7" width="18" height="13" rx="2"/><circle cx="12" cy="13.5" r="3.5"/><path d="M8 7l1.5-3h5L16 7"/>',
  car: '<path d="M5 16l1.5-6h11L19 16M3 16h18v3H3zM7 19v1M17 19v1"/>',
  food: '<path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M17 3c-2 2-3 5-3 8h3v10"/>'
};

const MONTHS = ["Yanvar","Fevral","Mart","Aprel","May","Iyun","Iyul","Avgust","Sentabr","Oktabr","Noyabr","Dekabr"];
const DAYS = ["Yakshanba","Dushanba","Seshanba","Chorshanba","Payshanba","Juma","Shanba"];
const WK = ["Du","Se","Ch","Pa","Ju","Sh","Ya"];

const $ = (s, r = document) => r.querySelector(s);
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const pad = n => String(n).padStart(2, "0");

/* ---------- Sozlamalarni yuklash ---------- */
const params = new URLSearchParams(location.search);
const EDIT = params.has("edit");
const LS_KEY = "toy_cfg_v1";

function decodeShared() {
  const d = params.get("d");
  if (!d) return null;
  try { return JSON.parse(decodeURIComponent(escape(atob(d.replace(/-/g, "+").replace(/_/g, "/"))))); } catch { return null; }
}
function encodeShared(cfg) {
  const slim = { ...cfg, gallery: cfg.gallery.filter(g => !g.startsWith("data:")) };
  const b = btoa(unescape(encodeURIComponent(JSON.stringify(slim))));
  return b.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function loadLocal() { try { return JSON.parse(localStorage.getItem(LS_KEY)); } catch { return null; } }

let cfg = structuredClone(DEFAULTS);
{
  const shared = decodeShared(), local = loadLocal();
  const src = EDIT ? (local || shared) : (shared || null);
  if (src) cfg = { ...cfg, ...src };
}
const save = () => { try { localStorage.setItem(LS_KEY, JSON.stringify(cfg)); } catch { toast("Rasmlar juda katta, xotira to'ldi"); } };

/* ---------- Yordamchi ---------- */
function targetDate() { const d = new Date(cfg.date); return isNaN(d) ? new Date() : d; }
function fmtHM(d) { return `${pad(d.getHours())}:${pad(d.getMinutes())}`; }
function initials() {
  return `${cfg.groom[0]}&${cfg.bride[0]} · ${cfg.groom2[0]}&${cfg.bride2[0]}`.toUpperCase();
}
const divider = () => '<svg class="div"><use href="#divider"/></svg>';

/* ---------- Sahifani chizish ---------- */
function render() {
  const d = targetDate();
  const guest = params.get("to");
 document.title = `${cfg.groom} & ${cfg.bride} | ${cfg.groom2} & ${cfg.bride2} — Nikoh to'yi taklifnomasi`;
  $("#envNames").innerHTML = `
  ${esc(cfg.groom)} &amp; ${esc(cfg.bride)}
  <br>
  <span style="font-size:16px">✦</span>
  <br>
  ${esc(cfg.groom2)} &amp; ${esc(cfg.bride2)}
`;
  $("#envDate").textContent = `${pad(d.getDate())} · ${pad(d.getMonth() + 1)} · ${d.getFullYear()}`;
  $("#seal").textContent = initials();

  const app = $("#app");
  const mapQ = encodeURIComponent(cfg.mapQuery || cfg.address || cfg.venue);
  const gal = cfg.gallery.map((g, i) => `<div class="ph reveal" data-i="${i}"><img src="${esc(g)}" alt="Galereya ${i + 1}" loading="lazy" onerror="this.remove()"><svg viewBox="0 0 100 100"><use href="#rose"/></svg></div>`).join("");

  app.innerHTML = `
  <section class="hero" id="top">
    <div class="frame"></div>
    ${guest ? `<div class="guest reveal">Hurmatli ${esc(guest)}</div>` : ""}
    <div class="eyebrow reveal">NIKOH TO'YI</div>
    <div class="name reveal" style="font-size:clamp(28px,7vw,52px)">
    ${esc(cfg.groom)} &amp; ${esc(cfg.bride)}
   </div>

   <div class="reveal" style="margin:20px 0">
   ${divider()}
   </div>

  <div class="name reveal" style="font-size:clamp(28px,7vw,52px)">
  ${esc(cfg.groom2)} &amp; ${esc(cfg.bride2)}
 </div>
    <div class="reveal">${divider()}</div>
    <div class="date reveal">${pad(d.getDate())} · ${pad(d.getMonth() + 1)} · ${d.getFullYear()}</div>
    <div class="sub reveal">${DAYS[d.getDay()]} · soat ${fmtHM(d)}</div>
    <div class="scrollhint"><span>PASTGA SURING</span><svg width="14" height="22" viewBox="0 0 14 22" fill="none" stroke="currentColor"><path d="M7 1v19M2 15l5 5 5-5"/></svg></div>
  </section>

  <section class="intro">
    <div class="reveal">${divider()}</div>
    <div class="reveal" style="margin-top:34px">${cfg.intro.map(p => `<p>${esc(p)}</p>`).join("")}</div>
   <p class="fam reveal">
  ${esc(cfg.groomFamily)},
  ${esc(cfg.brideFamily)} va
  ${esc(cfg.brideFamily2)} oilalari
  sizni va oilangizni
  ${esc(cfg.groom)} va ${esc(cfg.bride)}
  hamda
  ${esc(cfg.groom2)} va ${esc(cfg.bride2)}ning
  nikoh to'yiga chin dildan taklif etadi.
</p>
  </section>

  <section>
    <h2 class="reveal">To'yimizgacha</h2>
    <div class="reveal">${divider()}</div>
    <div class="count reveal" id="count">
      <div class="cd"><b id="cdD">00</b><span>KUN</span></div>
      <div class="cd"><b id="cdH">00</b><span>SOAT</span></div>
      <div class="cd"><b id="cdM">00</b><span>DAQIQA</span></div>
      <div class="cd"><b id="cdS">00</b><span>SONIYA</span></div>
    </div>
    <div class="cal reveal">${calendar(d)}</div>
  </section>

  <section>
    <h2 class="reveal">To'y dasturi</h2>
    <div class="reveal">${divider()}</div>
    <div class="prog">${cfg.program.map(p => `
      <div class="row reveal"><div class="ico"><svg viewBox="0 0 24 24">${ICONS[p.icon] || ICONS.heart}</svg></div>
      <div class="t">${esc(p.title)}</div><time>${esc(p.time)}</time></div>`).join("")}</div>
  </section>

  <section>
    <h2 class="reveal">Manzil</h2>
    <div class="reveal">${divider()}</div>
    <div class="venue reveal">${esc(cfg.venue)}</div>
    <div class="addr reveal">${esc(cfg.address)}</div>
    <div class="map reveal"><iframe loading="lazy" referrerpolicy="no-referrer-when-downgrade" title="Xarita" src="https://maps.google.com/maps?q=${mapQ}&z=16&output=embed"></iframe></div>
    <div class="btns reveal">
      <a class="btn" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${mapQ}">Google Maps</a>
      <a class="btn" target="_blank" rel="noopener" href="https://yandex.com/maps/?text=${mapQ}">Yandex Navigator</a>
    </div>
  </section>

  <section>
    <h2 class="reveal">Galereya</h2>
    <div class="reveal">${divider()}</div>
    <div class="gal">${gal}</div>
  </section>

  <section class="end">
    <div class="reveal">${divider()}</div>
    <div class="thanks reveal">Sizni kutib qolamiz!</div>
   <div class="endn reveal">
  ${esc(cfg.groom)} &amp; ${esc(cfg.bride)}
  <br>
  ${esc(cfg.groom2)} &amp; ${esc(cfg.bride2)}
</div>
   <div class="endf reveal">
  ${esc(cfg.groomFamily)},
  ${esc(cfg.brideFamily)} va
  ${esc(cfg.brideFamily2)} oilalari
</div>
    <div class="reveal">${divider()}</div>
  </section>`;

  document.querySelectorAll(".ph").forEach(p => p.onclick = () => {
    const img = p.querySelector("img"); if (!img) return;
    const lb = $("#lightbox"); $("img", lb).src = img.src; lb.hidden = false;
  });
  observe(); tick();
  setupMusic();
}

function calendar(d) {
  const y = d.getFullYear(), m = d.getMonth();
  const first = (new Date(y, m, 1).getDay() + 6) % 7;
  const days = new Date(y, m + 1, 0).getDate();
  let h = `<h3>${MONTHS[m]}, ${y}</h3><div class="grid">` + WK.map(w => `<div class="h">${w}</div>`).join("");
  for (let i = 0; i < first; i++) h += "<div></div>";
  for (let i = 1; i <= days; i++) h += i === d.getDate() ? `<div class="d on">♥</div>` : `<div class="d">${i}</div>`;
  return h + "</div>";
}

/* ---------- Hisoblagich ---------- */
let timer;
function tick() {
  clearInterval(timer);
  const run = () => {
    let diff = Math.max(0, targetDate() - new Date());
    const s = Math.floor(diff / 1000);
    const v = [Math.floor(s / 86400), Math.floor(s % 86400 / 3600), Math.floor(s % 3600 / 60), s % 60];
    ["cdD", "cdH", "cdM", "cdS"].forEach((id, i) => { const e = $("#" + id); if (e) e.textContent = pad(v[i]); });
  };
  run(); timer = setInterval(run, 1000);
}

/* ---------- Animatsiyalar ---------- */
let io;
function observe() {
  io && io.disconnect();
  io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .15 });
  document.querySelectorAll(".reveal").forEach(e => io.observe(e));
}

/* Gul barglari */
(function petals() {
  const cv = $("#petals"), ctx = cv.getContext("2d");
  let W, H, ps = [];
  const resize = () => { W = cv.width = innerWidth; H = cv.height = innerHeight; };
  addEventListener("resize", resize); resize();
  const colors = ["#f4b6c6", "#f7c9d4", "#e9c97a", "#f0a3b8"];
  const mk = () => ({ x: Math.random() * W, y: -20, r: 3 + Math.random() * 5, vy: .4 + Math.random() * .8, vx: -.3 + Math.random() * .6, a: Math.random() * 6, va: .01 + Math.random() * .03, c: colors[Math.random() * colors.length | 0], o: .4 + Math.random() * .5 });
  for (let i = 0; i < 26; i++) { const p = mk(); p.y = Math.random() * H; ps.push(p); }
  (function loop() {
    ctx.clearRect(0, 0, W, H);
    for (const p of ps) {
      p.y += p.vy; p.x += p.vx + Math.sin(p.a) * .4; p.a += p.va;
      if (p.y > H + 20) Object.assign(p, mk());
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.globalAlpha = p.o; ctx.fillStyle = p.c;
      ctx.beginPath(); ctx.ellipse(0, 0, p.r, p.r * .55, 0, 0, 7); ctx.fill(); ctx.restore();
    }
    requestAnimationFrame(loop);
  })();
})();

/* ---------- Musiqa ---------- */
function setupMusic() {
  const a = $("#audio"), b = $("#musicBtn");
  if (!cfg.music) { b.hidden = true; a.pause(); return; }
  if (a.getAttribute("src") !== cfg.music) a.src = cfg.music;
  b.hidden = false;
  b.onclick = () => { if (a.paused) { a.play().catch(() => {}); b.classList.add("play"); } else { a.pause(); b.classList.remove("play"); } };
}

/* ---------- Konvertni ochish ---------- */
function openEnvelope() {
  const env = $("#env");
  if (env.classList.contains("open")) return;
  env.classList.add("open");
  const a = $("#audio");
  setTimeout(() => {
    $("#envelope").classList.add("gone");
    document.body.classList.remove("locked");
    $("#app").classList.remove("hidden");
    window.scrollTo(0, 0); observe();
  }, 1900);
}
$("#env").addEventListener("click", openEnvelope);
$("#lightbox").addEventListener("click", e => e.currentTarget.hidden = true);

/* ---------- Tahrirlash paneli ---------- */
function toast(t) { const e = el("div", "ed-toast", esc(t)); document.body.appendChild(e); setTimeout(() => e.remove(), 2200); }

function buildEditor() {
  const ed = $("#editor");
  const iconOpts = sel => Object.keys(ICONS).map(k => `<option value="${k}"${k === sel ? " selected" : ""}>${k}</option>`).join("");

  ed.innerHTML = `
  <div class="ed-head">
    <b>TAHRIRLASH</b>
    <button id="edClose" aria-label="Yopish">×</button>
  </div>

  <div class="ed-body">

    <h4>Birinchi juftlik</h4>

    <label>Birinchi kuyov ismi</label>
    <input data-k="groom" value="${esc(cfg.groom)}">

    <label>Birinchi kelin ismi</label>
    <input data-k="bride" value="${esc(cfg.bride)}">

    <label>Birinchi kuyov oilasi</label>
    <input data-k="groomFamily" value="${esc(cfg.groomFamily)}">

    <label>Birinchi kelin oilasi</label>
    <input data-k="brideFamily" value="${esc(cfg.brideFamily)}">

    <h4>Ikkinchi juftlik</h4>

    <label>Ikkinchi kuyov ismi</label>
    <input data-k="groom2" value="${esc(cfg.groom2)}">

    <label>Ikkinchi kelin ismi</label>
    <input data-k="bride2" value="${esc(cfg.bride2)}">

    <label>Ikkinchi kuyov oilasi</label>
    <input data-k="groomFamily2" value="${esc(cfg.groomFamily2)}">

    <label>Ikkinchi kelin oilasi</label>
    <input data-k="brideFamily2" value="${esc(cfg.brideFamily2)}">
    

    <h4>To'y sanasi</h4>

    <label>To'y sanasi va vaqti</label>
    <input type="datetime-local" data-k="date" value="${esc(cfg.date)}">
    <h4>Taklif matni (3 ta abzats)</h4>

${cfg.intro.map((p, i) => `
  <label>${i + 1}-abzats</label>
  <textarea data-intro="${i}">${esc(p)}</textarea>
`).join("")}

<h4>Manzil</h4>

<label>To'yxona nomi</label>
<input data-k="venue" value="${esc(cfg.venue)}">

<label>Manzil</label>
<input data-k="address" value="${esc(cfg.address)}">

<label>Xarita manzili</label>
<input data-k="mapQuery" value="${esc(cfg.mapQuery)}">

    <h4>To'y dasturi</h4>
    <div id="edProg">${cfg.program.map((p, i) => `
      <div class="ed-row" data-p="${i}"><input value="${esc(p.time)}" data-f="time"><input value="${esc(p.title)}" data-f="title">
      <select data-f="icon" style="border:1px solid #ead9d4;border-radius:10px;background:#fff;color:inherit;font:inherit">${iconOpts(p.icon)}</select>
      <button data-del="${i}" title="O'chirish">×</button></div>`).join("")}</div>
    <button class="ed-btn" id="edAddP">+ Qator qo'shish</button>

    <h4>Galereya</h4>
    <div class="ed-thumbs">${cfg.gallery.map((g, i) => `<div><img src="${esc(g)}" onerror="this.style.display='none'"><button data-gdel="${i}">×</button></div>`).join("")}</div>
    <div class="ed-actions"><button class="ed-btn" id="edUp">Rasm yuklash</button><input type="file" id="edFile" accept="image/*" multiple hidden></div>
    <label>Yoki rasm havolasi (URL)</label>
    <div class="ed-row"><input id="edUrl" placeholder="https://..." style="width:100%"><button id="edUrlAdd">Qo'shish</button></div>
    <p class="ed-note">Yuklangan rasmlar faqat shu brauzerda saqlanadi. Hammaga ko'rinishi uchun rasmlarni <b>photos</b> papkasiga qo'shing yoki URL bering.</p>

    <h4>Musiqa</h4>
    <label>Audio fayl yoki havola (mp3)</label><input data-k="music" value="${esc(cfg.music)}" placeholder="music.mp3">

    <h4>Saqlash va ulashish</h4>
    <div class="ed-actions">
      <button class="ed-btn main" id="edLink">Mehmonlar uchun havolani nusxalash</button>
      <button class="ed-btn" id="edJson">config yuklab olish</button>
      <button class="ed-btn" id="edImport">config yuklash</button>
      <button class="ed-btn" id="edReset">Asliga qaytarish</button>
    </div>
    <input type="file" id="edJsonFile" accept="application/json" hidden>
    <p class="ed-note">Havola ichida barcha ma'lumotlar bor — uni Telegram orqali yuborsangiz bo'ladi. Mehmon ismi uchun oxiriga <b>&amp;to=Ism</b> qo'shing. Doimiy o'zgartirish uchun <b>app.js</b> dagi DEFAULTS ni yangilab, qayta joylang.</p>
  </div>`;
  wireEditor(ed);
}

function wireEditor(ed) {
  const upd = () => { save(); render(); };
  ed.querySelectorAll("[data-k]").forEach(i => i.oninput = () => { cfg[i.dataset.k] = i.value; upd(); });
  ed.querySelectorAll("[data-intro]").forEach(i => i.oninput = () => { cfg.intro[+i.dataset.intro] = i.value; upd(); });
  ed.querySelectorAll("[data-p]").forEach(r => r.querySelectorAll("[data-f]").forEach(f => {
    f.oninput = f.onchange = () => { cfg.program[+r.dataset.p][f.dataset.f] = f.value; upd(); };
  }));
  ed.querySelectorAll("[data-del]").forEach(b => b.onclick = () => { cfg.program.splice(+b.dataset.del, 1); upd(); buildEditor(); });
  $("#edAddP").onclick = () => { cfg.program.push({ time: "00:00", title: "Yangi nuqta", icon: "heart" }); upd(); buildEditor(); };
  ed.querySelectorAll("[data-gdel]").forEach(b => b.onclick = () => { cfg.gallery.splice(+b.dataset.gdel, 1); upd(); buildEditor(); });
  $("#edUrlAdd").onclick = () => { const v = $("#edUrl").value.trim(); if (v) { cfg.gallery.push(v); upd(); buildEditor(); } };
  $("#edUp").onclick = () => $("#edFile").click();
  $("#edFile").onchange = async e => {
    for (const f of e.target.files) cfg.gallery.push(await shrink(f));
    upd(); buildEditor();
  };
  $("#edLink").onclick = async () => {
    const u = `${location.origin}${location.pathname}?d=${encodeShared(cfg)}`;
    try { await navigator.clipboard.writeText(u); toast("Havola nusxalandi"); } catch { prompt("Havolani nusxalang:", u); }
  };
  $("#edJson").onclick = () => {
    const a = el("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(cfg, null, 2)], { type: "application/json" }));
    a.download = "taklifnoma-config.json"; a.click();
  };
  $("#edImport").onclick = () => $("#edJsonFile").click();
  $("#edJsonFile").onchange = async e => {
    try { cfg = { ...structuredClone(DEFAULTS), ...JSON.parse(await e.target.files[0].text()) }; upd(); buildEditor(); toast("Yuklandi"); } catch { toast("Fayl noto'g'ri"); }
  };
  $("#edReset").onclick = () => { if (confirm("Barcha o'zgarishlar o'chadi. Davom etasizmi?")) { localStorage.removeItem(LS_KEY); cfg = structuredClone(DEFAULTS); render(); buildEditor(); } };
  $("#edClose").onclick = () => ed.hidden = true;
}

function shrink(file) {
  return new Promise(res => {
    const r = new FileReader();
    r.onload = () => {
      const im = new Image();
      im.onload = () => {
        const k = Math.min(1, 900 / Math.max(im.width, im.height));
        const c = el("canvas"); c.width = im.width * k; c.height = im.height * k;
        c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
        res(c.toDataURL("image/jpeg", .8));
      };
      im.src = r.result;
    };
    r.readAsDataURL(file);
  });
}

/* ---------- Ishga tushirish ---------- */
document.body.classList.add("locked");
$("#app").classList.add("hidden");
render();

if (EDIT) {
  const fab = el("button", "edit-fab", "✎ Tahrirlash");
  fab.onclick = () => { $("#editor").hidden = false; };
  document.body.appendChild(fab);
  buildEditor();
  $("#editor").hidden = false;
  // Tahrirlashda konvertni o'tkazib yuborish
  $("#envelope").classList.add("gone"); document.body.classList.remove("locked"); $("#app").classList.remove("hidden");
}

/* ---------- Nikoh taklifnomasi musiqasi ---------- */

cfg.music = "music/soft-piano.mp3";

const weddingAudio = $("#audio");
const weddingMusicBtn = $("#musicBtn");

weddingAudio.src = cfg.music;
weddingAudio.loop = true;
weddingAudio.preload = "auto";
weddingAudio.volume = 0.3;

weddingMusicBtn.hidden = false;

let weddingFade = null;

function stopWeddingFade() {
  clearInterval(weddingFade);
  weddingFade = null;
}

function playWeddingMusic() {
  stopWeddingFade();

  weddingAudio.volume = 0;

  weddingAudio.play().then(() => {
    weddingMusicBtn.classList.add("play");

    weddingFade = setInterval(() => {
      if (weddingAudio.paused) {
        stopWeddingFade();
        return;
      }

      weddingAudio.volume = Math.min(
        0.3,
        weddingAudio.volume + 0.01
      );

      if (weddingAudio.volume >= 0.3) {
        stopWeddingFade();
      }
    }, 100);

  }).catch(error => {
    console.error("Musiqa ijro etilmadi:", error);
  });
}

weddingAudio.onplay = () => {
  weddingMusicBtn.classList.add("play");
};

weddingAudio.onpause = () => {
  stopWeddingFade();
  weddingMusicBtn.classList.remove("play");
};

weddingMusicBtn.onclick = () => {
  if (weddingAudio.paused) {
    playWeddingMusic();
  } else {
    stopWeddingFade();
    weddingAudio.pause();
  }
};

/* Konvert ochilishi bilan musiqa boshlanadi */

$("#env").removeEventListener("click", openEnvelope);

$("#env").addEventListener("click", () => {
  if ($("#env").classList.contains("open")) return;

  openEnvelope();
  playWeddingMusic();
});


/* ============================================================
   💗 情侣网站 · 通用脚本
   ============================================================ */

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

/* 把 "YYYY-MM-DD" 解析成本地时区的 Date（避免时区偏移导致少一天） */
function parseDate(str) {
  if (!str) return null;
  const [y, m, d] = str.split("-").map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
}

/* 某个纪念日的"下一次"日期（今年已过则算明年） */
function nextOccurrence(dateStr, now) {
  const base = parseDate(dateStr);
  if (!base) return null;
  const nowYear = now.getFullYear();
  let next = new Date(nowYear, base.getMonth(), base.getDate());
  if (next.getTime() < startOfToday(now).getTime()) {
    next = new Date(nowYear + 1, base.getMonth(), base.getDate());
  }
  return next;
}

/* 农历日期转公历 Date（依赖 lunar.min.js 的 Lunar/Solar） */
function lunarToDate(year, month, day) {
  const solar = Lunar.fromYmd(year, month, day).getSolar();
  return new Date(solar.getYear(), solar.getMonth() - 1, solar.getDay());
}

/* 某个农历月/日的"下一次"公历日期（今年已过则算明年） */
function nextLunarOccurrence(month, day, now) {
  try {
    const cur = Lunar.fromDate(now);
    const year = cur.getYear();
    let target = lunarToDate(year, month, day);
    if (target.getTime() < startOfToday(now).getTime()) {
      target = lunarToDate(year + 1, month, day);
    }
    return target;
  } catch (e) {
    return null;
  }
}

function startOfToday(now) {
  const d = new Date(now);
  d.setHours(0, 0, 0, 0);
  return d;
}

const pad = (n) => String(n).padStart(2, "0");

/* ---------- 导航 ---------- */
function initNav() {
  // 高亮当前页
  const page = location.pathname.split("/").pop() || "index.html";
  $$(".nav-links a").forEach((a) => {
    if (a.getAttribute("href") === page) a.classList.add("active");
  });
  // 移动端菜单
  const toggle = $(".nav-toggle");
  if (toggle) {
    toggle.addEventListener("click", () => $(".nav-links").classList.toggle("open"));
  }

  // 用配置更新站点标题 / Logo / 页脚署名 / 首页昵称与宣言
  if (SITE_CONFIG.siteTitle) document.title = SITE_CONFIG.siteTitle;
  const logo = $(".nav-logo");
  if (logo && SITE_CONFIG.siteTitle) logo.textContent = SITE_CONFIG.siteTitle;
  const foot = $("#foot-names");
  if (foot) foot.textContent = SITE_CONFIG.names.me + " & " + SITE_CONFIG.names.you;
  const me = $("#name-me"), you = $("#name-you");
  if (me) me.textContent = SITE_CONFIG.names.me;
  if (you) you.textContent = SITE_CONFIG.names.you;
  const slogan = $(".slogan");
  if (slogan) slogan.textContent = SITE_CONFIG.slogan;
  const sd = $("#start-date");
  if (sd) sd.textContent = SITE_CONFIG.startDate;
}

/* ---------- 飘落爱心背景 ---------- */
function initHearts() {
  const bg = $(".hearts-bg");
  if (!bg) return;
  const emojis = ["💗", "💕", "💖", "❤️", "💘"];
  for (let i = 0; i < 14; i++) {
    const s = document.createElement("span");
    s.className = "heart-float";
    s.textContent = emojis[i % emojis.length];
    s.style.left = Math.random() * 100 + "%";
    s.style.fontSize = (14 + Math.random() * 22) + "px";
    s.style.animationDuration = (8 + Math.random() * 10) + "s";
    s.style.animationDelay = (Math.random() * 10) + "s";
    bg.appendChild(s);
  }
}

/* ---------- 首页：恋爱计时器 ---------- */
function initTimer() {
  const wrap = $("#timer");
  if (!wrap || !SITE_CONFIG.startDate) return;
  const start = parseDate(SITE_CONFIG.startDate);
  const elDays = $("#t-days"), elH = $("#t-hours"), elM = $("#t-mins"), elS = $("#t-secs");

  function tick() {
    const now = new Date();
    const total = now.getTime() - start.getTime();
    const days = Math.floor(total / 86400000);
    const hours = Math.floor((total % 86400000) / 3600000);
    const mins = Math.floor((total % 3600000) / 60000);
    const secs = Math.floor((total % 60000) / 1000);
    if (elDays) elDays.textContent = days;
    if (elH) elH.textContent = pad(hours);
    if (elM) elM.textContent = pad(mins);
    if (elS) elS.textContent = pad(secs);
  }
  tick();
  setInterval(tick, 1000);
}

/* ---------- 首页：下一个纪念日倒计时 ---------- */
function initCountdown() {
  const wrap = $("#countdown");
  if (!wrap || !SITE_CONFIG.anniversaries || !SITE_CONFIG.anniversaries.length) return;
  const now = new Date();
  let target = null, title = "";
  SITE_CONFIG.anniversaries.forEach((a) => {
    const next = a.lunar ? nextLunarOccurrence(a.month, a.day, now) : nextOccurrence(a.date, now);
    if (next && (!target || next.getTime() < target.getTime())) {
      target = next; title = a.title;
    }
  });
  if (!target) return;
  const elTitle = $("#cd-title");
  const elDays = $("#cd-days"), elH = $("#cd-hours"), elM = $("#cd-mins"), elS = $("#cd-secs");
  if (elTitle) elTitle.textContent = title;

  function tick() {
    const diff = target.getTime() - new Date().getTime();
    if (diff <= 0) { // 已到当天
      if (elDays) elDays.textContent = "0";
      if (elH) elH.textContent = "00";
      if (elM) elM.textContent = "00";
      if (elS) elS.textContent = "00";
      if (elTitle) elTitle.textContent = title + "（今天）🎉";
      return;
    }
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const mins = Math.floor((diff % 3600000) / 60000);
    const secs = Math.floor((diff % 60000) / 1000);
    if (elDays) elDays.textContent = days;
    if (elH) elH.textContent = pad(hours);
    if (elM) elM.textContent = pad(mins);
    if (elS) elS.textContent = pad(secs);
  }
  tick();
  setInterval(tick, 1000);
}

/* ---------- 时间线 ---------- */
function initTimeline() {
  const wrap = $("#timeline");
  if (!wrap || !SITE_CONFIG.timeline) return;
  wrap.innerHTML = "";
  SITE_CONFIG.timeline.forEach((item, i) => {
    const node = document.createElement("div");
    node.className = "tl-item";
    node.innerHTML =
      '<div class="tl-dot">' + (item.date ? "" : "∞") + "</div>" +
      '<div class="tl-card">' +
      '<div class="tl-date">' + (item.date || "某一天") + "</div>" +
      "<h3>" + item.title + "</h3>" +
      "<p>" + item.text + "</p>" +
      "</div>";
    node.style.animationDelay = (i * 0.08) + "s";
    wrap.appendChild(node);
  });
}

/* ---------- 相册（点击放大看照片） ---------- */
function initAlbum() {
  const wrap = $("#album");
  if (!wrap || !SITE_CONFIG.album) return;
  wrap.innerHTML = "";
  SITE_CONFIG.album.forEach((item) => {
    const card = document.createElement("div");
    card.className = "album-item";
    card.innerHTML =
      '<div class="album-photo">' +
        (item.src ? '<img src="' + item.src + '" alt="" loading="lazy">' : '<div class="ph-ph">💗</div>') +
      "</div>" +
      (item.text ? '<p class="album-cap">' + item.text + "</p>" : "") +
      '<div class="flip-hint">点我查看</div>';
    card.addEventListener("click", () => openLightbox(item.src, item.text));
    wrap.appendChild(card);
  });
}

function openLightbox(src, caption) {
  let lb = $("#lightbox");
  if (!lb) {
    lb = document.createElement("div");
    lb.id = "lightbox";
    lb.innerHTML = '<div class="lb-img-wrap"><img alt=""><span class="lb-cap"></span><button class="lb-close">✕</button></div>';
    document.body.appendChild(lb);
    lb.addEventListener("click", () => lb.remove());
  }
  lb.querySelector("img").src = src;
  lb.querySelector(".lb-cap").textContent = caption;
}

/* ---------- 情书 ---------- */
function initLetter() {
  const env = $("#envelope");
  if (!env || !SITE_CONFIG.letter) return;
  const L = SITE_CONFIG.letter;
  $("#letter-title").textContent = L.title;
  $("#letter-to").textContent = L.to;
  $("#letter-from").textContent = L.from;
  $("#letter-date").textContent = L.date;
  $("#letter-body").innerHTML = L.letter.split("\n").map((p) => "<p>" + p + "</p>").join("");
  env.addEventListener("click", () => {
    env.classList.toggle("open");
    const paper = $("#letter-paper");
    if (paper) paper.classList.add("reveal");
  });
}

/* ---------- 恋爱日记 ---------- */
function initDiary() {
  const wrap = $("#diary");
  if (!wrap || !SITE_CONFIG.diary) return;
  wrap.innerHTML = "";
  SITE_CONFIG.diary.forEach((item, i) => {
    const d = document.createElement("article");
    d.className = "diary-item";
    d.innerHTML =
      '<div class="diary-head"><span class="mood">' + item.mood + "</span>" +
      "<h3>" + item.title + '</h3><span class="date">' + item.date + "</span></div>" +
      "<p>" + item.text + "</p>";
    d.style.animationDelay = (i * 0.08) + "s";
    wrap.appendChild(d);
  });
}

/* ---------- 愿望清单 ---------- */
function initWishes() {
  const wrap = $("#wishes");
  if (!wrap || !SITE_CONFIG.wishes) return;
  wrap.innerHTML = "";
  const KEY = "love-site-wishes";
  let checked = {};
  try { checked = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}

  let done = 0;
  SITE_CONFIG.wishes.forEach((w, i) => {
    const state = checked[i] !== undefined ? checked[i] : !!w.done;
    if (state) done++;
    const li = document.createElement("li");
    li.className = "wish" + (state ? " done" : "");
    li.innerHTML =
      '<span class="wish-check">' + (state ? "✓" : "") + "</span>" +
      '<span class="wish-text">' + w.text + "</span>";
    li.addEventListener("click", () => {
      const cur = li.classList.toggle("done");
      li.querySelector(".wish-check").textContent = cur ? "✓" : "";
      checked[i] = cur;
      localStorage.setItem(KEY, JSON.stringify(checked));
      updateWishProgress();
    });
    wrap.appendChild(li);
  });
  updateWishProgress();

  function updateWishProgress() {
    const items = $$(".wish");
    const doneCount = $$(".wish.done").length;
    const pct = items.length ? Math.round((doneCount / items.length) * 100) : 0;
    const bar = $("#wish-bar");
    const num = $("#wish-num");
    if (bar) bar.style.width = pct + "%";
    if (num) num.textContent = doneCount + " / " + items.length;
  }
}

/* ---------- 头像 & 走路过渡 ---------- */
function fillAvatar(sel, src, name) {
  const el = $(sel);
  if (!el) return;
  if (src) {
    el.innerHTML = '<img src="' + src + '" alt="' + name + '">';
  } else {
    el.textContent = name ? name.charAt(0) : "💗";
  }
}

function initCoupleAvatars() {
  fillAvatar("#avatar-me", SITE_CONFIG.avatars.me, SITE_CONFIG.names.me);
  fillAvatar("#avatar-you", SITE_CONFIG.avatars.you, SITE_CONFIG.names.you);
  const pair = $("#couple-avatars");
  if (pair) pair.addEventListener("click", () => startWalk("timeline.html", "时间线"));
}

function setWalkerAvatar(sel, src, name) {
  const w = $(sel);
  if (!w) return;
  if (src) w.innerHTML = '<img src="' + src + '" alt="' + name + '">';
  else w.textContent = name ? name.charAt(0) : "💗";
}

function startWalk(href, label) {
  const old = $("#walk-overlay");
  if (old) old.remove();
  const meName = (SITE_CONFIG.names && SITE_CONFIG.names.me) || "";
  const youName = (SITE_CONFIG.names && SITE_CONFIG.names.you) || "";
  const meAva = (SITE_CONFIG.avatars && SITE_CONFIG.avatars.me) || "";
  const youAva = (SITE_CONFIG.avatars && SITE_CONFIG.avatars.you) || "";
  const overlay = document.createElement("div");
  overlay.id = "walk-overlay";
  overlay.innerHTML =
    '<div class="walk-scene">' +
    '<svg class="walk-map" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMax slice">' +
    '<defs>' +
    '<pattern id="wm-grid" width="36" height="36" patternUnits="userSpaceOnUse">' +
    '<path d="M36 0H0V36" fill="none" stroke="rgba(184,92,69,0.10)" stroke-width="1"/></pattern>' +
    '<linearGradient id="wm-sky" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0" stop-color="#FBF4E8"/><stop offset="1" stop-color="#F0E0C6"/></linearGradient>' +
    '<clipPath id="wm-head"><circle r="30"/></clipPath>' +
    '</defs>' +
    '<rect width="1200" height="800" fill="url(#wm-sky)"/>' +
    '<rect width="1200" height="800" fill="url(#wm-grid)"/>' +
    '<path d="M0 540 Q 160 400 330 480 T 660 470 T 980 490 T 1250 440 L1250 820 L0 820 Z" fill="rgba(138,155,126,0.22)"/>' +
    '<path d="M0 620 Q 220 520 440 570 T 820 570 T 1200 530 L1250 820 L0 820 Z" fill="rgba(138,155,126,0.32)"/>' +
    '<circle cx="1030" cy="140" r="48" fill="rgba(217,168,108,0.55)"/>' +
    '<g transform="translate(220,560)"><rect x="-6" y="10" width="12" height="60" fill="#8A6B4E" rx="4"/><circle cy="-20" r="46" fill="#9FB08E"/><circle cx="-26" cy="-6" r="30" fill="#8FA17E"/><circle cx="26" cy="-6" r="30" fill="#8FA17E"/></g>' +
    '<g transform="translate(770,570)"><rect x="-50" y="-6" width="100" height="66" fill="#EFD8B8" rx="6"/><path d="M-62 -6 L0 -62 L62 -6 Z" fill="#C0644A"/><rect x="-12" y="18" width="24" height="42" fill="#A85F3E" rx="3"/></g>' +
    '<g transform="translate(1090,460)"><circle r="62" fill="none" stroke="#C0644A" stroke-width="5"/><g stroke="#C0644A" stroke-width="3"><line x1="0" y1="-62" x2="0" y2="62"/><line x1="-62" y1="0" x2="62" y2="0"/><line x1="-44" y1="-44" x2="44" y2="44"/><line x1="-44" y1="44" x2="44" y2="-44"/></g><circle r="10" fill="#C0644A"/></g>' +
    '<path id="walk-path" d="M-60 700 C 160 690, 240 730, 380 690 S 560 600, 700 640 S 900 710, 1060 650 S 1180 590, 1260 630" fill="none" stroke="rgba(184,92,69,0.5)" stroke-width="9" stroke-linecap="round" stroke-dasharray="1 22"/>' +
    '<g id="walk-chars"></g>' +
    '<g transform="translate(1140,600)"><line x1="0" y1="0" x2="0" y2="-74" stroke="#8A6B4E" stroke-width="5"/><path d="M0 -74 L46 -58 L0 -44 Z" fill="#C0644A"/></g>' +
    '</svg>' +
    '<div class="walk-bubble">牵着你的手，一起出发啦 ✿</div>' +
    '<div class="walk-dest">前往「<span id="walk-dest-label"></span>」</div>' +
    '</div>';
  document.body.appendChild(overlay);
  const dl = document.getElementById("walk-dest-label");
  if (dl) dl.textContent = label;

  function walkerSVG(ava, init, color) {
    var head = ava
      ? '<image href="' + ava + '" x="-30" y="-30" width="60" height="60" clip-path="url(#wm-head)" preserveAspectRatio="xMidYMid slice"/>'
      : '<circle r="30" fill="#F5D5B8"/><text x="0" y="11" text-anchor="middle" font-size="30" font-weight="700" fill="#9E4A36">' + init + "</text>";
    return '<g class="svg-walker">' + head +
      '<rect x="-16" y="26" width="32" height="30" rx="14" fill="' + color + '"/>' +
      '<rect class="leg l1" x="-13" y="52" width="9" height="20" rx="4" fill="#8A6B4E"/>' +
      '<rect class="leg l2" x="4" y="52" width="9" height="20" rx="4" fill="#8A6B4E"/>' +
      '</g>';
  }
  const charsEl = document.getElementById("walk-chars");
  charsEl.innerHTML =
    walkerSVG(meAva, meName ? meName.charAt(0) : "我", "#9FB08E") +
    walkerSVG(youAva, youName ? youName.charAt(0) : "你", "#D98A5B");

  const path = document.getElementById("walk-path");
  const len = path.getTotalLength();
  const walkers = charsEl.querySelectorAll(".svg-walker");
  let navigated = false;
  function go() { if (!navigated) { navigated = true; location.href = href; } }
  const startT = performance.now();
  function frame(now) {
    const t = Math.min(1, (now - startT) / 2000);
    const p = path.getPointAtLength(len * t);
    const elapsed = now - startT;
    walkers.forEach(function (w, i) {
      const off = i === 0 ? -22 : 22;
      const bob = Math.sin(elapsed / 85 + i * 1.7) * 5;
      w.setAttribute("transform", "translate(" + (p.x + off) + "," + (p.y - 92 + bob) + ")");
    });
    if (t < 1) requestAnimationFrame(frame);
    else setTimeout(go, 450);
  }
  requestAnimationFrame(function () {
    overlay.classList.add("active");
    requestAnimationFrame(frame);
  });
  setTimeout(go, 3400);
}

function initWalkTransition() {
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href$=".html"]');
    if (!a) return;
    const href = a.getAttribute("href");
    if (!href) return;
    const cur = location.pathname.split("/").pop() || "index.html";
    if (href === cur) { e.preventDefault(); return; }
    e.preventDefault();
    const ttl = a.querySelector(".ttl");
    const label = ttl ? ttl.textContent : a.textContent.trim();
    startWalk(href, label);
  });
}

/* ---------- 点蜡烛 ---------- */
function initCandles() {
  const wrap = $("#candles");
  if (!wrap || !SITE_CONFIG.candles) return;
  wrap.innerHTML = "";
  const KEY = "love-site-candles";
  let lit = {};
  try { lit = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
  SITE_CONFIG.candles.forEach((wish, i) => {
    const on = !!lit[i];
    const c = document.createElement("div");
    c.className = "candle" + (on ? " lit" : "");
    c.innerHTML =
      '<div class="candle-flame"></div>' +
      '<div class="candle-wick"></div>' +
      '<div class="candle-body"></div>' +
      '<div class="candle-label">' + wish + "</div>";
    c.addEventListener("click", () => {
      const now = c.classList.toggle("lit");
      lit[i] = now;
      localStorage.setItem(KEY, JSON.stringify(lit));
      updateCandleCount();
    });
    wrap.appendChild(c);
  });
  const total = $("#candle-total");
  if (total) total.textContent = SITE_CONFIG.candles.length;
  updateCandleCount();

  function updateCandleCount() {
    const litEl = $("#candle-lit");
    if (litEl) litEl.textContent = $$(".candle.lit").length;
  }
}

/* ---------- 回忆地图 ---------- */
function openLightbox(src, caption) {
  if (!src) return;
  const old = document.getElementById("img-lightbox");
  if (old) old.remove();
  const box = document.createElement("div");
  box.id = "img-lightbox";
  box.innerHTML = '<div class="lightbox-inner"><img src="' + src + '" alt="">' +
    (caption ? '<div class="lightbox-cap">' + caption + "</div>" : "") + "</div>";
  box.addEventListener("click", () => box.remove());
  document.body.appendChild(box);
}

function initMap() {
  const canvas = $("#map-canvas");
  if (!canvas || !SITE_CONFIG.mapPlaces) return;
  const detail = $("#map-detail");
  function select(i) {
    $$(".map-pin").forEach((p, j) => p.classList.toggle("active", j === i));
    const place = SITE_CONFIG.mapPlaces[i];
    if (detail && place) {
      detail.innerHTML =
        (place.img
          ? '<img class="map-detail-img" src="' + place.img + '" alt="">'
          : '<div class="pin-emoji">' + place.emoji + "</div>") +
        "<h3>" + place.name + "</h3>" +
        "<p>" + place.text + "</p>";
      const di = detail.querySelector(".map-detail-img");
      if (di) di.onclick = () => openLightbox(place.img);
    }
  }
  SITE_CONFIG.mapPlaces.forEach((place, i) => {
    const pin = document.createElement("div");
    pin.className = "map-pin";
    pin.style.left = place.x + "%";
    pin.style.top = place.y + "%";
    if (place.img) {
      pin.classList.add("has-img");
      pin.style.backgroundImage = "url('" + place.img + "')";
      pin.innerHTML = "<span class='map-pin-emoji'>" + place.emoji + "</span>";
    } else {
      pin.textContent = place.emoji;
    }
    pin.title = place.name;
    pin.addEventListener("click", () => select(i));
    canvas.appendChild(pin);
  });
  select(0);
}

/* ---------- 通用可编辑文本：元素带 data-text="配置路径" 即可被编辑器修改 ---------- */
function getCfg(path) {
  const parts = String(path).replace(/\[(\d+)\]/g, ".$1").split(".");
  let o = SITE_CONFIG;
  for (const k of parts) {
    if (o == null) return undefined;
    o = o[k];
  }
  return o;
}

function applyTexts() {
  document.querySelectorAll("[data-text]").forEach((el) => {
    let val = getCfg(el.getAttribute("data-text"));
    if (val == null || String(val) === "") return;
    val = String(val);
    if (el.hasAttribute("data-text-names")) {
      val = val.split("{names}").join(SITE_CONFIG.names.me + " & " + SITE_CONFIG.names.you);
    }
    if (el.hasAttribute("data-text-date")) {
      val = val.split("{date}").join(SITE_CONFIG.startDate);
    }
    el.textContent = val;
  });
}

/* ---------- 启动 ---------- */
document.addEventListener("DOMContentLoaded", async () => {
  if (window.__supabaseReady) { try { await window.__supabaseReady; } catch (e) {} }
  initNav();
  initHearts();
  initTimer();
  initCountdown();
  initTimeline();
  initMap();
  initAlbum();
  initLetter();
  initDiary();
  initWishes();
  initCandles();
  initCoupleAvatars();
  initWalkTransition();
  applyTexts();
  if (window.startCloudSync) window.startCloudSync();
});

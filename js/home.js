/* ============================================================
   首页 · 手绘地图主界面
   点一个地点 → 两个头像一起走过去 → 到了再加载对应页面
   ============================================================ */
(function () {
  var svg = document.getElementById("home-svg");
  if (!svg) return;

  var cfg = (typeof SITE_CONFIG !== "undefined") ? SITE_CONFIG : (window.SITE_CONFIG || {});
  var meName = (cfg.names && cfg.names.me) || "我";
  var youName = (cfg.names && cfg.names.you) || "你";
  var meAva = (cfg.avatars && cfg.avatars.me) || "";
  var youAva = (cfg.avatars && cfg.avatars.you) || "";

  /* 手绘线稿图标（48x48，参照视频：细线、柔色、扁平） */
  var ICONS = {
    timeline: '<circle cx="14" cy="10" r="4" fill="#F8C8D1" stroke="#B85C45" stroke-width="1.6"/><circle cx="14" cy="24" r="4" fill="#B6D7E8" stroke="#B85C45" stroke-width="1.6"/><circle cx="14" cy="38" r="4" fill="#F5E4C2" stroke="#B85C45" stroke-width="1.6"/><path d="M14 14 V20 M14 28 V34" stroke="#B85C45" stroke-width="1.6" stroke-dasharray="2 3"/><path d="M22 10 H40 M22 24 H36 M22 38 H38" stroke="#8E6E61" stroke-width="1.6" stroke-linecap="round"/>',
    map: '<path d="M8 12 L18 8 L30 12 L40 8 V36 L30 40 L18 36 L8 40 Z" fill="#FBF4E8" stroke="#B85C45" stroke-width="1.6" stroke-linejoin="round"/><path d="M18 8 V36 M30 12 V40" stroke="#D9A86C" stroke-width="1.2"/><path d="M12 30 Q 18 24 24 28 Q 30 32 36 26" fill="none" stroke="#B85C45" stroke-width="1.6" stroke-dasharray="2 3"/><circle cx="30" cy="26" r="3.5" fill="#F8C8D1" stroke="#B85C45" stroke-width="1.4"/>',
    album: '<rect x="9" y="8" width="30" height="34" rx="3" fill="#FFFCF6" stroke="#B85C45" stroke-width="1.6"/><rect x="13" y="12" width="22" height="20" fill="#B6D7E8" stroke="#B85C45" stroke-width="1.2"/><circle cx="20" cy="19" r="3" fill="#F5E4C2"/><path d="M14 30 L21 22 L28 30 Z" fill="#A4C49D" stroke="#B85C45" stroke-width="1"/><line x1="13" y1="36" x2="27" y2="36" stroke="#8E6E61" stroke-width="1.4" stroke-linecap="round"/>',
    letter: '<rect x="8" y="14" width="32" height="22" rx="3" fill="#FFFCF6" stroke="#B85C45" stroke-width="1.6"/><path d="M8 15 L24 27 L40 15" fill="none" stroke="#B85C45" stroke-width="1.6" stroke-linejoin="round"/><path d="M24 30 C 20 27, 20 23, 23 23 C 24 23, 24 24, 24 25 C 24 24, 24 23, 25 23 C 28 23, 28 27, 24 30 Z" fill="#F8C8D1" stroke="#B85C45" stroke-width="1.2"/>',
    diary: '<path d="M10 10 Q 14 6 24 10 Q 34 6 38 10 V 38 Q 34 34 24 38 Q 14 34 10 38 Z" fill="#FFFCF6" stroke="#B85C45" stroke-width="1.6" stroke-linejoin="round"/><line x1="24" y1="10" x2="24" y2="38" stroke="#D9A86C" stroke-width="1.2"/><path d="M15 18 H21 M15 24 H21 M27 18 H33 M27 24 H33" stroke="#8E6E61" stroke-width="1.2" stroke-linecap="round"/>',
    wishes: '<path d="M24 8 L28 19 L40 19 L30 26 L34 38 L24 30 L14 38 L18 26 L8 19 L20 19 Z" fill="#F5E4C2" stroke="#B85C45" stroke-width="1.4" stroke-linejoin="round"/>',
    candles: '<rect x="18" y="20" width="12" height="20" rx="2" fill="#F5E4C2" stroke="#B85C45" stroke-width="1.4"/><path d="M24 20 V16" stroke="#8E6E61" stroke-width="1.4"/><path d="M24 6 C 28 12, 27 17, 24 18 C 21 17, 20 12, 24 6 Z" fill="#F7B46B" stroke="#B85C45" stroke-width="1.2"/>'
  };

  var DESTS = [
    { href: "timeline.html", label: "时间线",   icon: "timeline", x: 150,  y: 330 },
    { href: "map.html",      label: "回忆地图", icon: "map",      x: 375,  y: 235 },
    { href: "album.html",    label: "相册",     icon: "album",    x: 610,  y: 205 },
    { href: "letter.html",   label: "情书",     icon: "letter",   x: 845,  y: 235 },
    { href: "diary.html",    label: "日记",     icon: "diary",    x: 1060, y: 330 },
    { href: "wishes.html",   label: "愿望清单", icon: "wishes",   x: 855,  y: 610 },
    { href: "candles.html",  label: "点蜡烛",   icon: "candles",  x: 335,  y: 610 }
  ];
  var START = { x: 600, y: 470 };

  var destSVG = DESTS.map(function (d) {
    return '<g class="home-dest" data-href="' + d.href + '" data-label="' + d.label + '" transform="translate(' + d.x + ',' + d.y + ')">' +
      '<circle class="home-dest-ring" r="42" fill="#FFFCF6" stroke="#B85C45" stroke-width="2.5"/>' +
      '<g transform="translate(-24,-30)">' + (ICONS[d.icon] || "") + '</g>' +
      '<text x="0" y="76" text-anchor="middle" font-size="23" font-weight="700" fill="#9E4A36" font-family="KaiTi, STKaiti, serif">' + d.label + '</text>' +
      '</g>';
  }).join("");

  function avatarSVG(ava, init, color, offset) {
    var head = ava
      ? '<image href="' + ava + '" x="-26" y="-26" width="52" height="52" clip-path="url(#hm-head)" preserveAspectRatio="xMidYMid slice"/>'
      : '<circle r="26" fill="#F5D5B8"/><text x="0" y="9" text-anchor="middle" font-size="26" font-weight="700" fill="#9E4A36">' + init + "</text>";
    return '<g class="home-avatar" transform="translate(' + (START.x + offset) + ',' + (START.y - 42) + ')">' +
      head +
      '<rect x="-14" y="22" width="28" height="26" rx="12" fill="' + color + '"/>' +
      '<rect class="hleg l1" x="-11" y="44" width="8" height="18" rx="4" fill="#8A6B4E"/>' +
      '<rect class="hleg l2" x="3" y="44" width="8" height="18" rx="4" fill="#8A6B4E"/>' +
      "</g>";
  }

  svg.setAttribute("preserveAspectRatio", "xMidYMid slice");
  svg.innerHTML =
    '<defs>' +
    '<pattern id="hm-grid" width="34" height="34" patternUnits="userSpaceOnUse"><path d="M34 0H0V34" fill="none" stroke="rgba(184,92,69,0.09)" stroke-width="1"/></pattern>' +
    '<linearGradient id="hm-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FBF4E8"/><stop offset="1" stop-color="#EFDFC4"/></linearGradient>' +
    '<clipPath id="hm-head"><circle r="26"/></clipPath>' +
    '</defs>' +
    '<rect width="1200" height="800" fill="url(#hm-sky)"/>' +
    '<rect width="1200" height="800" fill="url(#hm-grid)"/>' +
    '<path d="M0 560 Q 160 420 340 500 T 700 490 T 1040 510 T 1250 470 L1250 820 L0 820 Z" fill="rgba(138,155,126,0.20)"/>' +
    '<path d="M0 660 Q 240 560 460 610 T 860 610 T 1250 570 L1250 820 L0 820 Z" fill="rgba(138,155,126,0.30)"/>' +
    '<circle cx="1060" cy="105" r="46" fill="rgba(217,168,108,0.5)"/>' +
    '<g transform="translate(110,555)"><rect x="-6" y="8" width="12" height="56" fill="#8A6B4E" rx="4"/><circle cy="-18" r="42" fill="#9FB08E"/><circle cx="-24" cy="-4" r="28" fill="#8FA17E"/><circle cx="24" cy="-4" r="28" fill="#8FA17E"/></g>' +
    '<g transform="translate(1095,565)"><rect x="-48" y="-6" width="96" height="64" fill="#EFD8B8" rx="6"/><path d="M-60 -6 L0 -60 L60 -6 Z" fill="#C0644A"/><rect x="-11" y="17" width="22" height="41" fill="#A85F3E" rx="3"/></g>' +
    '<path id="home-walkline" d="" fill="none" stroke="rgba(184,92,69,0.5)" stroke-width="5" stroke-linecap="round" stroke-dasharray="2 14"/>' +
    '<g id="home-dests">' + destSVG + '</g>' +
    '<g id="home-avatars">' + avatarSVG(meAva, meName.charAt(0), "#9FB08E", -20) + avatarSVG(youAva, youName.charAt(0), "#D98A5B", 20) + '</g>';

  var busy = false;
  var avatars = svg.querySelectorAll(".home-avatar");
  var line = document.getElementById("home-walkline");
  var hint = document.getElementById("home-hint");

  function go(href, label, tx, ty) {
    if (busy) return;
    busy = true;
    if (hint) hint.textContent = "和 " + youName + " 一起去「" + label + "」啦…";
    if (line) { line.setAttribute("d", "M" + START.x + " " + START.y + " L" + tx + " " + ty); line.style.opacity = "0.9"; }
    avatars.forEach(function (a) { a.classList.add("walking"); });
    var t0 = performance.now(), dur = 1500;
    function frame(now) {
      var t = Math.min(1, (now - t0) / dur);
      var e = 1 - Math.pow(1 - t, 3);
      var baseX = START.x + (tx - START.x) * e;
      var baseY = START.y + (ty - START.y) * e;
      var el = now - t0;
      var sway = Math.sin(el / 120) * 17;            /* 左右摇摆 */
      var bob = -Math.abs(Math.sin(el / 75)) * 8;    /* 上下颠簸 */
      avatars.forEach(function (a, i) {
        var off = i === 0 ? -22 : 22;
        a.setAttribute("transform", "translate(" + (baseX + off + sway) + "," + (baseY - 42 + bob) + ")");
      });
      if (t < 1) requestAnimationFrame(frame);
      else setTimeout(function () { location.href = href; }, 280);
    }
    requestAnimationFrame(frame);
  }

  svg.querySelectorAll(".home-dest").forEach(function (g) {
    g.addEventListener("click", function () {
      var m = /translate\(([-\d.]+),\s*([-\d.]+)\)/.exec(g.getAttribute("transform")) || [];
      go(g.getAttribute("data-href"), g.getAttribute("data-label"), parseFloat(m[1]) || 0, parseFloat(m[2]) || 0);
    });
  });

  /* ---------- 头像上传 ---------- */
  function applyAvatarTo(elId, dataUrl, name) {
    var el = document.getElementById(elId);
    if (!el) return;
    el.innerHTML = dataUrl ? '<img src="' + dataUrl + '" alt="">' : (name ? name.charAt(0) : "💗");
  }

  function refreshAvatars() {
    var c = (typeof SITE_CONFIG !== "undefined") ? SITE_CONFIG : {};
    var a = c.avatars || {};
    applyAvatarTo("avatar-me", a.me, meName);
    applyAvatarTo("avatar-you", a.you, youName);
    var box = document.getElementById("home-avatars");
    if (box) {
      box.innerHTML = avatarSVG(a.me || "", meName.charAt(0), "#9FB08E", -22) + avatarSVG(a.you || "", youName.charAt(0), "#D98A5B", 22);
      avatars = svg.querySelectorAll(".home-avatar");
    }
  }

  function readAvatar(file, who) {
    var reader = new FileReader();
    reader.onload = function (ev) {
      var img = new Image();
      img.onload = function () {
        var S = 240, c = document.createElement("canvas");
        c.width = S; c.height = S;
        var g = c.getContext("2d");
        var scale = Math.max(S / img.width, S / img.height);
        var w = img.width * scale, h = img.height * scale;
        g.drawImage(img, (S - w) / 2, (S - h) / 2, w, h);
        SITE_CONFIG.avatars = SITE_CONFIG.avatars || {};
        SITE_CONFIG.avatars[who] = c.toDataURL("image/jpeg", 0.82);
        if (window.saveSiteData) window.saveSiteData(["avatars." + who]);
        refreshAvatars();
        if (hint) hint.textContent = "头像已更新 ✅ 再点一个地点一起出发吧";
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  }

  (function bindAvatarUpload() {
    var upMe = document.getElementById("up-me");
    var upYou = document.getElementById("up-you");
    if (upMe) upMe.addEventListener("change", function () { if (this.files[0]) readAvatar(this.files[0], "me"); });
    if (upYou) upYou.addEventListener("change", function () { if (this.files[0]) readAvatar(this.files[0], "you"); });
  })();

  refreshAvatars();
  if (window.__supabaseReady && window.__supabaseReady.then) {
    window.__supabaseReady.then(function () { refreshAvatars(); });
  }
})();

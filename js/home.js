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

  var DESTS = [
    { href: "timeline.html", label: "时间线",   icon: "📜", x: 150,  y: 330 },
    { href: "map.html",      label: "回忆地图", icon: "🗺️", x: 375,  y: 235 },
    { href: "album.html",    label: "相册",     icon: "📷", x: 610,  y: 205 },
    { href: "letter.html",   label: "情书",     icon: "💌", x: 845,  y: 235 },
    { href: "diary.html",    label: "日记",     icon: "📖", x: 1060, y: 330 },
    { href: "wishes.html",   label: "愿望清单", icon: "⭐", x: 855,  y: 610 },
    { href: "candles.html",  label: "点蜡烛",   icon: "🕯️", x: 335,  y: 610 }
  ];
  var START = { x: 600, y: 470 };

  var destSVG = DESTS.map(function (d) {
    return '<g class="home-dest" data-href="' + d.href + '" data-label="' + d.label + '" transform="translate(' + d.x + ',' + d.y + ')">' +
      '<circle class="home-dest-ring" r="42" fill="#FFFCF6" stroke="#B85C45" stroke-width="3"/>' +
      '<text x="0" y="14" text-anchor="middle" font-size="33">' + d.icon + '</text>' +
      '<text x="0" y="74" text-anchor="middle" font-size="23" font-weight="700" fill="#9E4A36" font-family="KaiTi, STKaiti, serif">' + d.label + '</text>' +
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
    var t0 = performance.now(), dur = 1200;
    function frame(now) {
      var t = Math.min(1, (now - t0) / dur);
      var e = 1 - Math.pow(1 - t, 3);
      var x = START.x + (tx - START.x) * e;
      var y = START.y + (ty - START.y) * e;
      var bob = Math.sin((now - t0) / 80) * 5;
      avatars.forEach(function (a, i) {
        var off = i === 0 ? -20 : 20;
        a.setAttribute("transform", "translate(" + (x + off) + "," + (y - 42 + bob) + ")");
      });
      if (t < 1) requestAnimationFrame(frame);
      else setTimeout(function () { location.href = href; }, 260);
    }
    requestAnimationFrame(frame);
  }

  svg.querySelectorAll(".home-dest").forEach(function (g) {
    g.addEventListener("click", function () {
      var m = /translate\(([-\d.]+),\s*([-\d.]+)\)/.exec(g.getAttribute("transform")) || [];
      go(g.getAttribute("data-href"), g.getAttribute("data-label"), parseFloat(m[1]) || 0, parseFloat(m[2]) || 0);
    });
  });
})();

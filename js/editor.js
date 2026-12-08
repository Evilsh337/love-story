/* ============================================================
   💗 全站编辑器：每个页面点右下角 ✏️ 即可编辑 / 上传照片
   ============================================================ */
(function () {
  "use strict";
  var $ = function (s) { return document.querySelector(s); };

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function getPath(obj, path) {
    var parts = path.replace(/\[(\d+)\]/g, ".$1").split(".");
    var o = obj;
    for (var i = 0; i < parts.length; i++) { if (o == null) return undefined; o = o[parts[i]]; }
    return o;
  }
  function setPath(obj, path, val) {
    var parts = path.replace(/\[(\d+)\]/g, ".$1").split(".");
    var o = obj;
    for (var i = 0; i < parts.length - 1; i++) {
      var k = parts[i];
      if (o[k] == null || typeof o[k] !== "object") o[k] = /^\d+$/.test(parts[i + 1]) ? [] : {};
      o = o[k];
    }
    o[parts[parts.length - 1]] = val;
  }

  var SCHEMAS = {
    "index.html": { title: "编辑首页 · 基本信息", fields: [
      { key: "siteTitle", label: "网站标题" },
      { key: "slogan", label: "首页宣言" },
      { key: "names.me", label: "你的昵称" },
      { key: "names.you", label: "对方昵称" },
      { key: "startDate", label: "在一起的日子", placeholder: "2026-07-24" },
      { key: "texts.home.takeoff", label: "小标题：一起出发" },
      { key: "texts.home.together", label: "小标题：我们在一起" },
      { key: "texts.home.corner", label: "小标题：我们的角落" },
      { key: "texts.home.avatarHint", label: "头像下方提示" },
      { key: "texts.home.timerSub", label: "计时说明（{date}=在一起日期）" },
      { key: "texts.home.footer", label: "页脚文字（{names}=名字）" },
      { key: "texts.home.f1", label: "卡片1：时间线" },
      { key: "texts.home.f2", label: "卡片2：回忆地图" },
      { key: "texts.home.f3", label: "卡片3：相册" },
      { key: "texts.home.f4", label: "卡片4：情书" },
      { key: "texts.home.f5", label: "卡片5：日记" },
      { key: "texts.home.f6", label: "卡片6：愿望清单" },
      { key: "texts.home.f7", label: "卡片7：点蜡烛" }
    ] },
    "timeline.html": { title: "编辑时间线", fields: [
      { key: "texts.timeline.title", label: "页面标题" },
      { key: "texts.timeline.sub", label: "页面副标题" }
    ], lists: [
      { key: "timeline", label: "时间线节点", empty: { date: "", title: "", text: "" }, fields: [
        { key: "date", label: "日期", placeholder: "2026-05-07（可空）" },
        { key: "title", label: "标题" },
        { key: "text", label: "描述", type: "textarea" }
      ] }
    ] },
    "map.html": { title: "编辑回忆地图", fields: [
      { key: "texts.map.title", label: "页面标题" },
      { key: "texts.map.sub", label: "页面副标题" }
    ], lists: [
      { key: "mapPlaces", label: "地点", empty: { name: "", emoji: "💕", text: "", x: 50, y: 50, img: "" }, fields: [
        { key: "name", label: "名字" },
        { key: "emoji", label: "图标", placeholder: "💕" },
        { key: "img", label: "地点图片（可上传，点标记可看）", type: "photo" },
        { key: "text", label: "回忆", type: "textarea" },
        { key: "x", label: "横向位置(0-100)", type: "number" },
        { key: "y", label: "纵向位置(0-100)", type: "number" }
      ] }
    ] },
    "album.html": { title: "编辑相册", fields: [
      { key: "texts.album.title", label: "页面标题" },
      { key: "texts.album.sub", label: "页面副标题" }
    ], photos: true },
    "letter.html": { title: "编辑情书", fields: [
      { key: "texts.letter.title", label: "页面标题" },
      { key: "texts.letter.sub", label: "页面副标题" },
      { key: "letter.to", label: "收信人" },
      { key: "letter.from", label: "落款" },
      { key: "letter.date", label: "日期" },
      { key: "letter.title", label: "信内标题" },
      { key: "letter.letter", label: "正文", type: "textarea", rows: 8 }
    ] },
    "diary.html": { title: "编辑恋爱日记", fields: [
      { key: "texts.diary.title", label: "页面标题" },
      { key: "texts.diary.sub", label: "页面副标题" }
    ], lists: [
      { key: "diary", label: "日记", empty: { date: "", mood: "💗", title: "", text: "" }, fields: [
        { key: "date", label: "日期" },
        { key: "mood", label: "心情", placeholder: "💗" },
        { key: "title", label: "标题" },
        { key: "text", label: "正文", type: "textarea" }
      ] }
    ] },
    "wishes.html": { title: "编辑愿望清单", fields: [
      { key: "texts.wishes.title", label: "页面标题" },
      { key: "texts.wishes.sub", label: "页面副标题" }
    ], lists: [
      { key: "wishes", label: "愿望", empty: { text: "", done: false }, fields: [
        { key: "text", label: "愿望" },
        { key: "done", label: "已完成", type: "checkbox" }
      ] }
    ] },
    "candles.html": { title: "编辑蜡烛", fields: [
      { key: "texts.candles.title", label: "页面标题" },
      { key: "texts.candles.sub", label: "页面副标题" }
    ], strings: [
      { key: "candles", label: "蜡烛愿望" }
    ] }
  };

  function currentPage() {
    var p = location.pathname.split("/").pop();
    return p || "index.html";
  }

  function injectCSS() {
    var st = document.createElement("style");
    st.textContent =
      "#editor-fab{position:fixed;right:18px;bottom:18px;z-index:600;width:52px;height:52px;border-radius:50%;" +
      "border:none;background:linear-gradient(135deg,#D98A5B,#B85C45);color:#fff;font-size:1.4rem;cursor:pointer;" +
      "box-shadow:0 8px 22px rgba(158,74,54,.35);}" +
      "#editor-overlay{position:fixed;inset:0;z-index:700;background:rgba(40,28,20,.5);display:flex;" +
      "align-items:center;justify-content:center;padding:16px;}" +
      ".ed-panel{background:#FFFCF6;border-radius:18px;width:min(680px,96vw);max-height:88vh;overflow:auto;" +
      "padding:22px 24px;box-shadow:0 20px 60px rgba(62,47,40,.3);border:1px solid rgba(62,47,40,.08);}" +
      ".ed-panel h2{font-family:'Kaiti SC','STKaiti','KaiTi','Songti SC',serif;color:#9E4A36;font-size:1.25rem;margin-bottom:6px;}" +
      ".ed-hint{color:#8C7565;font-size:.85rem;margin-bottom:14px;}" +
      ".ed-sec{border-top:1px dashed #E8D6BC;padding:14px 0 4px;margin-top:10px;}" +
      ".ed-sec-title{font-weight:600;color:#3E2F28;margin-bottom:10px;}" +
      ".ed-row{margin-bottom:10px;}" +
      ".ed-row label{display:block;font-size:.88rem;color:#8C7565;margin-bottom:3px;}" +
      ".ed-row input,.ed-row textarea{width:100%;padding:9px 11px;border:1.5px solid #E8D6BC;border-radius:9px;" +
      "font-family:inherit;font-size:.92rem;color:#3E2F28;box-sizing:border-box;background:#FFFDF9;}" +
      ".ed-row input:focus,.ed-row textarea:focus{outline:none;border-color:#D98A5B;}" +
      ".ed-row input[type=checkbox]{width:auto;}" +
      ".ed-item{border:1px solid #EDDFC9;border-radius:12px;padding:12px;margin-bottom:10px;background:#FBF4E8;}" +
      ".ed-item-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;font-size:.85rem;color:#8C7565;}" +
      ".ed-del{border:none;background:#F1E7D7;color:#9E4A36;border-radius:8px;padding:2px 10px;cursor:pointer;font-size:.8rem;}" +
      ".ed-add{border:1.5px dashed #D9A86C;background:transparent;color:#B85C45;border-radius:10px;" +
      "padding:8px 14px;cursor:pointer;width:100%;margin-top:6px;}" +
      ".ed-actions{display:flex;gap:10px;justify-content:flex-end;margin-top:18px;position:sticky;bottom:0;" +
      "background:#FFFCF6;padding-top:10px;}" +
      ".ed-btn{padding:10px 22px;border-radius:999px;border:none;cursor:pointer;font-weight:600;}" +
      ".ed-save{background:linear-gradient(135deg,#D98A5B,#B85C45);color:#fff;}" +
      ".ed-cancel{background:#F1E7D7;color:#9E4A36;}" +
      ".ed-status{color:#8C7565;font-size:.88rem;margin-top:8px;min-height:1.2em;}" +
      ".ed-photos{display:flex;flex-wrap:wrap;gap:10px;margin-top:10px;}" +
      ".ed-photo{position:relative;}" +
      ".ed-photo img{width:88px;height:88px;object-fit:cover;border-radius:10px;}" +
      ".ed-photo button{position:absolute;top:-6px;right:-6px;width:22px;height:22px;border-radius:50%;" +
      "border:none;background:#B85C45;color:#fff;cursor:pointer;font-size:.75rem;}";
    document.head.appendChild(st);
  }

  function fieldHTML(f, bindPath, val) {
    var attrs = 'data-bind="' + esc(bindPath) + '"';
    var html;
    if (f.type === "photo") {
      return '<div class="ed-row"><label>' + esc(f.label) + "</label>" +
        '<div class="ed-photo-up">' +
        '<input type="file" accept="image/*" data-photo="' + esc(bindPath) + '" hidden>' +
        '<button type="button" class="ed-add" data-photo-btn="1">' + (val ? "换图片" : "上传图片") + "</button>" +
        (val ? '<img src="' + esc(val) + '" class="ed-photo-preview">' : "") +
        "</div></div>";
    }
    if (f.type === "textarea") {
      html = "<textarea " + attrs + (f.placeholder ? ' placeholder="' + esc(f.placeholder) + '"' : "") +
        (f.rows ? ' rows="' + f.rows + '"' : "") + ">" + esc(val) + "</textarea>";
    } else if (f.type === "checkbox") {
      html = '<input type="checkbox" ' + attrs + (val ? " checked" : "") + ">";
    } else {
      var t = f.type === "number" ? ' type="number"' : ' type="text"';
      html = "<input" + t + " " + attrs + ' value="' + esc(val) + '"' +
        (f.placeholder ? ' placeholder="' + esc(f.placeholder) + '"' : "") + ">";
    }
    return '<div class="ed-row"><label>' + esc(f.label) + "</label>" + html + "</div>";
  }

  function buildPhotoSection() {
    return '<div class="ed-sec">' +
      '<div class="ed-sec-title">上传新照片</div>' +
      '<div class="ed-row"><label>选择照片</label><input type="file" id="ed-photo-file" accept="image/*"></div>' +
      '<div class="ed-row"><label>照片说明（可选）</label><input id="ed-photo-caption" placeholder="比如：第一次一起旅行"></div>' +
      '<button class="ed-add" id="ed-photo-upload">上传照片</button>' +
      '<div class="ed-status" id="ed-photo-status"></div>' +
      '<div class="ed-photos" id="ed-photos"></div>' +
      '</div>';
  }

  function renderPhotos() {
    var box = $("#ed-photos");
    if (!box) return;
    box.innerHTML = "";
    (SITE_CONFIG.album || []).forEach(function (p) {
      if (!p.src) return;
      var d = document.createElement("div");
      d.className = "ed-photo";
      d.innerHTML = '<img src="' + esc(p.src) + '">';
      var btn = document.createElement("button");
      btn.textContent = "✕";
      btn.title = "删除";
      btn.onclick = async function () {
        if (p.id != null && window.deletePhoto) {
          var e = await window.deletePhoto(p.id);
          if (e) { alert("删除失败：" + e); return; }
        }
        SITE_CONFIG.album = (SITE_CONFIG.album || []).filter(function (x) { return x.src !== p.src; });
        renderPhotos();
      };
      d.appendChild(btn);
      box.appendChild(d);
    });
  }

  function bindPhotos() {
    var up = $("#ed-photo-upload");
    if (!up) return;
    up.onclick = async function () {
      var file = $("#ed-photo-file").files[0];
      var cap = $("#ed-photo-caption").value.trim();
      if (!file) { $("#ed-photo-status").textContent = "请先选择一张照片"; return; }
      $("#ed-photo-status").textContent = "上传中…";
      var r = await window.uploadPhoto(file, cap);
      if (r.error) { $("#ed-photo-status").textContent = "上传失败：" + r.error; return; }
      if (window.reloadPhotos) await window.reloadPhotos();
      renderPhotos();
      $("#ed-photo-status").textContent = "✅ 上传成功";
      $("#ed-photo-file").value = "";
      $("#ed-photo-caption").value = "";
    };
  }

  function openEditor(schema) {
    if ($("#editor-overlay")) return;
    var html = '<div class="ed-panel"><h2>' + esc(schema.title) + "</h2>" +
      '<div class="ed-hint">改完点「保存」，两个人刷新后看到同一份内容。</div>';

    (schema.fields || []).forEach(function (f) {
      html += fieldHTML(f, f.key, getPath(SITE_CONFIG, f.key));
    });

    (schema.lists || []).forEach(function (list) {
      html += '<div class="ed-sec" data-sec="' + esc(list.key) + '">' +
        '<div class="ed-sec-title">' + esc(list.label) + "</div>";
      var arr = SITE_CONFIG[list.key] || [];
      arr.forEach(function (item, i) {
        html += '<div class="ed-item" data-list="' + esc(list.key) + '" data-index="' + i + '">' +
          '<div class="ed-item-head"><span>' + esc(list.label) + " " + (i + 1) + "</span>" +
          '<button class="ed-del" data-del="' + esc(list.key) + '" data-delindex="' + i + '">删除</button></div>';
        list.fields.forEach(function (f) {
          html += fieldHTML(f, list.key + "[" + i + "]." + f.key, getPath(SITE_CONFIG, list.key + "[" + i + "]." + f.key));
        });
        html += "</div>";
      });
      html += '<button class="ed-add" data-add="' + esc(list.key) + '">+ 添加' + esc(list.label) + "</button></div>";
    });

    (schema.strings || []).forEach(function (list) {
      html += '<div class="ed-sec"><div class="ed-sec-title">' + esc(list.label) + "</div>";
      var arr = SITE_CONFIG[list.key] || [];
      arr.forEach(function (val, i) {
        html += '<div class="ed-item" data-list="' + esc(list.key) + '" data-index="' + i + '">' +
          '<div class="ed-item-head"><span>' + esc(list.label) + " " + (i + 1) + "</span>" +
          '<button class="ed-del" data-del="' + esc(list.key) + '" data-delindex="' + i + '">删除</button></div>' +
          fieldHTML({ key: "v", label: "内容" }, list.key + "[" + i + "]", val) + "</div>";
      });
      html += '<button class="ed-add" data-add="' + esc(list.key) + '">+ 添加' + esc(list.label) + "</button></div>";
    });

    if (schema.photos) html += buildPhotoSection();

    html += '<div class="ed-status" id="ed-status"></div>' +
      '<div class="ed-actions">' +
      '<button class="ed-btn ed-cancel" id="ed-cancel">关闭</button>' +
      '<button class="ed-btn ed-save" id="ed-save">保存</button>' +
      "</div></div>";

    var ov = document.createElement("div");
    ov.id = "editor-overlay";
    ov.innerHTML = html;
    document.body.appendChild(ov);

    if (schema.photos) { renderPhotos(); bindPhotos(); }
    bindPhotoFields(ov);

    $("#ed-cancel").onclick = function () { ov.remove(); };
    ov.addEventListener("click", function (e) { if (e.target === ov) ov.remove(); });
    $("#ed-save").onclick = function () { saveAndReload(schema); };

    ov.querySelectorAll("[data-add]").forEach(function (btn) {
      btn.onclick = function () {
        var key = btn.getAttribute("data-add");
        collectForm(schema);
        var list = (schema.lists || []).filter(function (l) { return l.key === key; })[0];
        var strList = (schema.strings || []).filter(function (l) { return l.key === key; })[0];
        if (list) { SITE_CONFIG[key] = SITE_CONFIG[key] || []; SITE_CONFIG[key].push(JSON.parse(JSON.stringify(list.empty))); }
        else if (strList) { SITE_CONFIG[key] = SITE_CONFIG[key] || []; SITE_CONFIG[key].push(""); }
        reopen(schema);
      };
    });

    ov.querySelectorAll("[data-del]").forEach(function (btn) {
      btn.onclick = function () {
        var key = btn.getAttribute("data-del");
        var idx = parseInt(btn.getAttribute("data-delindex"), 10);
        collectForm(schema);
        SITE_CONFIG[key].splice(idx, 1);
        reopen(schema);
      };
    });
  }

  function reopen(schema) {
    var ov = $("#editor-overlay");
    if (ov) ov.remove();
    openEditor(schema);
  }

  function bindPhotoFields(ov) {
    ov.querySelectorAll(".ed-photo-up").forEach(function (box) {
      var inp = box.querySelector("input[type=file]");
      var btn = box.querySelector("button");
      if (!inp || !btn) return;
      var path = inp.getAttribute("data-photo");
      btn.onclick = function () { inp.click(); };
      inp.onchange = async function () {
        if (!inp.files || !inp.files[0]) return;
        btn.textContent = "上传中…";
        var res = await window.uploadImage(inp.files[0]);
        if (res && res.url) {
          setPath(SITE_CONFIG, path, res.url);
          var preview = box.querySelector(".ed-photo-preview");
          if (!preview) { preview = document.createElement("img"); preview.className = "ed-photo-preview"; box.appendChild(preview); }
          preview.src = res.url;
          btn.textContent = "换图片";
        } else {
          btn.textContent = "上传失败，重试";
          alert("上传失败：" + (res && res.error ? res.error : "未知错误"));
        }
      };
    });
  }

  function collectForm(schema, root) {
    root = root || $("#editor-overlay");
    if (!root) return;
    root.querySelectorAll("[data-bind]").forEach(function (el) {
      var path = el.getAttribute("data-bind");
      var val;
      if (el.type === "checkbox") val = el.checked;
      else if (el.type === "number") val = el.value === "" ? 0 : Number(el.value);
      else val = el.value;
      setPath(SITE_CONFIG, path, val);
    });
  }

  function schemaPaths(schema) {
    var paths = [];
    (schema.fields || []).forEach(function (f) { paths.push(f.key); });
    (schema.lists || []).forEach(function (l) { paths.push(l.key); });
    (schema.strings || []).forEach(function (l) { paths.push(l.key); });
    return paths;
  }

  async function saveAndReload(schema) {
    collectForm(schema);
    var st = $("#ed-status");
    if (st) st.textContent = "保存中…";
    if (!window.saveSiteData) { if (st) st.textContent = "✗ 没有连上 Supabase"; return; }
    var err = await window.saveSiteData(schemaPaths(schema));
    if (err) { if (st) st.textContent = "保存失败：" + err; }
    else { if (st) st.textContent = "✅ 已保存，正在刷新…"; setTimeout(function () { location.reload(); }, 500); }
  }

  function addFab() {
    if ($("#editor-fab")) return;
    var btn = document.createElement("button");
    btn.id = "editor-fab";
    btn.title = "编辑本页";
    btn.textContent = "✏️";
    btn.onclick = function () {
      var page = currentPage();
      var schema = SCHEMAS[page];
      if (!schema) { alert("这个页面暂不支持编辑（" + page + "）"); return; }
      openEditor(schema);
    };
    document.body.appendChild(btn);
  }

  function init() {
    injectCSS();
    addFab();
  }

  if (window.__supabaseReady) {
    window.__supabaseReady.then(init).catch(init);
  } else {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
    else init();
  }
})();

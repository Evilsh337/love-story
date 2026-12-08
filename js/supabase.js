/* ============================================================
   💗 Supabase 数据层（共享数据 + 照片上传）
   ============================================================ */
(function () {
  const SUPABASE_URL = "https://irsbqbfbpasundqpnopb.supabase.co";
  const SUPABASE_KEY = "sb_publishable_69u3NOPt3vXzB4QDpeZ6kw_FzeQQfeJ";

  let client = null;
  try {
    if (window.supabase && typeof window.supabase.createClient === "function") {
      client = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
    }
  } catch (e) { console.warn("Supabase 初始化失败", e); }
  window.sb = client;

  /* 加载云端数据，合并进 SITE_CONFIG（失败则回退本地默认） */
  window.__supabaseReady = (async function () {
    if (!client) return;
    try {
      const { data, error } = await client.from("site_content").select("value").eq("key", "main").maybeSingle();
      if (!error && data && data.value) {
        for (const k in data.value) {
          if (Object.prototype.hasOwnProperty.call(data.value, k)) SITE_CONFIG[k] = data.value[k];
        }
        window.__cloudValue = JSON.stringify(data.value);
      }
    } catch (e) { console.warn("加载内容失败", e); }

    try {
      await window.reloadPhotos();
    } catch (e) { console.warn("加载照片失败", e); }
  })();

  /* 路径读写（用于合并保存） */
  function getPathDeep(obj, path) {
    const parts = String(path).replace(/\[(\d+)\]/g, ".$1").split(".");
    let o = obj;
    for (const k of parts) { if (o == null) return undefined; o = o[k]; }
    return o;
  }
  function setPathDeep(obj, path, val) {
    const parts = String(path).replace(/\[(\d+)\]/g, ".$1").split(".");
    let o = obj;
    for (let i = 0; i < parts.length - 1; i++) {
      const k = parts[i];
      if (o[k] == null || typeof o[k] !== "object") o[k] = /^\d+$/.test(parts[i + 1]) ? [] : {};
      o = o[k];
    }
    o[parts[parts.length - 1]] = val;
  }

  /* 从 photos 表刷新相册（带回 id 便于删除） */
  window.reloadPhotos = async function () {
    if (!client) return;
    const { data, error } = await client.from("photos").select("*").order("created_at", { ascending: false });
    if (!error && data && data.length) {
      SITE_CONFIG.album = data.map(function (p) {
        return { id: p.id, src: p.url, text: p.caption || "" };
      });
    }
  };

  /* 保存全站内容到 site_content。paths 有值时只合并这些字段（避免覆盖对方的修改） */
  window.saveSiteData = async function (paths) {
    if (!client) return "Supabase 未初始化";
    try {
      let value = SITE_CONFIG;
      if (paths && paths.length) {
        const { data, error } = await client.from("site_content").select("value").eq("key", "main").maybeSingle();
        const latest = (!error && data && data.value) ? data.value : {};
        paths.forEach(function (p) {
          const v = getPathDeep(SITE_CONFIG, p);
          if (v !== undefined) setPathDeep(latest, p, v);
        });
        value = latest;
      }
      const { error } = await client.from("site_content").upsert(
        { key: "main", value: value, updated_at: new Date().toISOString() },
        { onConflict: "key" }
      );
      if (error) return error.message || String(error);
      window.__cloudValue = JSON.stringify(value);
      return null;
    } catch (e) { return String(e); }
  };

  /* 云端变更自动刷新：别人改了内容，这边 20 秒内自动同步 */
  window.startCloudSync = function () {
    if (!client) return;
    setInterval(async function () {
      try {
        if (document.getElementById("editor-overlay")) return;
        const { data, error } = await client.from("site_content").select("value").eq("key", "main").maybeSingle();
        if (error || !data) return;
        const s = JSON.stringify(data.value);
        if (window.__cloudValue && s !== window.__cloudValue) location.reload();
      } catch (e) {}
    }, 20000);
  };

  /* 上传照片：文件进 storage，记录进 photos 表，返回公开地址 */
  window.uploadPhoto = async function (file, caption) {
    if (!client) return { error: "Supabase 未初始化" };
    try {
      const ext = (file.name.split(".").pop() || "jpg").toLowerCase();
      const path = Date.now() + "-" + Math.random().toString(36).slice(2) + "." + ext;
      const up = await client.storage.from("photos").upload(path, file, { upsert: false });
      if (up.error) return { error: up.error.message || String(up.error) };
      const pub = client.storage.from("photos").getPublicUrl(path);
      const url = pub.data.publicUrl;
      const ins = await client.from("photos").insert({ url: url, caption: caption || "" });
      if (ins.error) return { error: ins.error.message || String(ins.error) };
      return { url: url };
    } catch (e) { return { error: String(e) }; }
  };

  /* 删除照片记录 */
  window.deletePhoto = async function (id) {
    if (!client) return "Supabase 未初始化";
    try {
      const { error } = await client.from("photos").delete().eq("id", id);
      return error ? (error.message || String(error)) : null;
    } catch (e) { return String(e); }
  };

  /* 上传单张图片到存储（不写相册表），返回公开地址。用于地图地点封面等 */
  window.uploadImage = async function (file) {
    if (!client) return { error: "Supabase 未初始化" };
    try {
      const ext = (file.name.split(".").pop() || "jpg").toLowerCase();
      const path = "img-" + Date.now() + "-" + Math.random().toString(36).slice(2) + "." + ext;
      const up = await client.storage.from("photos").upload(path, file, { upsert: false });
      if (up.error) return { error: up.error.message || String(up.error) };
      const pub = client.storage.from("photos").getPublicUrl(path);
      return { url: pub.data.publicUrl };
    } catch (e) { return { error: String(e) }; }
  };
})();

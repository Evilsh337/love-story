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
      }
    } catch (e) { console.warn("加载内容失败", e); }

    try {
      await window.reloadPhotos();
    } catch (e) { console.warn("加载照片失败", e); }
  })();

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

  /* 保存全站内容到 site_content */
  window.saveSiteData = async function () {
    if (!client) return "Supabase 未初始化";
    try {
      const { error } = await client.from("site_content").upsert(
        { key: "main", value: SITE_CONFIG, updated_at: new Date().toISOString() },
        { onConflict: "key" }
      );
      return error ? (error.message || String(error)) : null;
    } catch (e) { return String(e); }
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

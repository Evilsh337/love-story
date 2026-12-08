/* ============================================================
   💗 3D 回忆长廊：WASD 移动小人，走进一个个房间看回忆
   依赖：three.min.js（本地）、config.js、supabase.js
   ============================================================ */
(function () {
  "use strict";

  function boot() {
    var THREE = window.THREE;
    var loading = document.getElementById("loading");
    if (!THREE) { if (loading) loading.textContent = "3D 引擎加载失败"; return; }
    if (loading) loading.style.display = "none";

    var cfg = window.SITE_CONFIG || {};
    var hallCfg = cfg.hallway || {};
    var roomTitles = hallCfg.rooms || ["回忆一", "回忆二", "回忆三", "回忆四"];
    var album = (cfg.album || []).filter(function (p) { return p && p.src; });

    /* ---------- 常量 ---------- */
    var HALF = 3;          // 走廊半宽
    var DEPTH = 9;         // 房间进深
    var WALL_H = 3.2;      // 墙高
    var Z_START = 8;       // 走廊起点
    var Z_END = -58;       // 走廊尽头
    var ROOMS = [
      { side: -1, z0: -8,  z1: -18, title: roomTitles[0] || "回忆一" },
      { side:  1, z0: -20, z1: -30, title: roomTitles[1] || "回忆二" },
      { side: -1, z0: -32, z1: -42, title: roomTitles[2] || "回忆三" },
      { side:  1, z0: -44, z1: -54, title: roomTitles[3] || "回忆四" }
    ];

    /* ---------- 渲染基础 ---------- */
    var scene = new THREE.Scene();
    scene.background = new THREE.Color(0x14101c);
    scene.fog = new THREE.Fog(0x14101c, 20, 85);

    var camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 250);

    var renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.position = "fixed";
    renderer.domElement.style.inset = "0";
    renderer.domElement.style.zIndex = "0";
    document.body.appendChild(renderer.domElement);

    /* ---------- 灯光 ---------- */
    scene.add(new THREE.AmbientLight(0xffe6f0, 0.5));
    scene.add(new THREE.HemisphereLight(0xffd6e6, 0x2a1a26, 0.55));

    /* ---------- 材质 ---------- */
    var wallMat = new THREE.MeshStandardMaterial({ color: 0x3a2c3e, roughness: 0.95, metalness: 0.0 });
    var wallMat2 = new THREE.MeshStandardMaterial({ color: 0x4a3650, roughness: 0.95, metalness: 0.0 });
    var floorMat = new THREE.MeshStandardMaterial({ color: 0x2a2030, roughness: 1.0, metalness: 0.0 });
    var ceilMat = new THREE.MeshStandardMaterial({ color: 0x241a2a, roughness: 1.0, metalness: 0.0 });
    var frameMat = new THREE.MeshStandardMaterial({ color: 0xf7c59f, roughness: 0.4, metalness: 0.3, emissive: 0x2a1a10 });
    var doorMat = new THREE.MeshStandardMaterial({ color: 0xff8fab, emissive: 0x5a1a30, roughness: 0.6, metalness: 0.1 });

    /* ---------- 地面 / 天花板 ---------- */
    function addFloor(x0, x1, z0, z1, y) {
      var w = Math.abs(x1 - x0), d = Math.abs(z1 - z0);
      var geo = new THREE.PlaneGeometry(w, d);
      var m = new THREE.Mesh(geo, floorMat);
      m.rotation.x = -Math.PI / 2;
      m.position.set((x0 + x1) / 2, y, (z0 + z1) / 2);
      m.receiveShadow = true;
      scene.add(m);
    }
    addFloor(-HALF, HALF, Z_START, Z_END, 0);

    // 房间地面
    ROOMS.forEach(function (r) {
      addFloor(r.side * HALF, r.side * (HALF + DEPTH), r.z0, r.z1, 0);
    });

    // 走廊天花板
    var ceilGeo = new THREE.PlaneGeometry(HALF * 2, Z_START - Z_END);
    var ceil = new THREE.Mesh(ceilGeo, ceilMat);
    ceil.rotation.x = Math.PI / 2;
    ceil.position.set(0, WALL_H, (Z_START + Z_END) / 2);
    scene.add(ceil);

    /* ---------- 走廊侧墙（留门洞） ---------- */
    function buildSideWall(side) {
      var x = side * HALF;
      var roomsOnSide = ROOMS.filter(function (r) { return r.side === side; })
        .slice().sort(function (a, b) { return b.z0 - a.z0; }); // 从起点往尽头
      var cursor = Z_START;
      var segs = [];
      roomsOnSide.forEach(function (r) {
        segs.push([cursor, r.z0]);
        cursor = r.z1;
      });
      segs.push([cursor, Z_END]);
      segs.forEach(function (s) {
        var a = s[0], b = s[1];
        if (a <= b) return;
        var len = a - b;
        if (len < 0.1) return;
        var geo = new THREE.BoxGeometry(0.3, WALL_H, len);
        var mesh = new THREE.Mesh(geo, wallMat);
        mesh.position.set(x, WALL_H / 2, (a + b) / 2);
        mesh.castShadow = true; mesh.receiveShadow = true;
        scene.add(mesh);
      });
    }
    buildSideWall(-1);
    buildSideWall(1);

    // 走廊尽头墙
    var endGeo = new THREE.BoxGeometry(HALF * 2 + 0.3, WALL_H, 0.3);
    var endWall = new THREE.Mesh(endGeo, wallMat2);
    endWall.position.set(0, WALL_H / 2, Z_END - 0.15);
    scene.add(endWall);
    // 起点墙
    var startGeo = new THREE.BoxGeometry(HALF * 2 + 0.3, WALL_H, 0.3);
    var startWall = new THREE.Mesh(startGeo, wallMat2);
    startWall.position.set(0, WALL_H / 2, Z_START + 0.15);
    scene.add(startWall);

    /* ---------- 房间墙 + 回忆 ---------- */
    function makePlaceholderTexture(title) {
      var c = document.createElement("canvas");
      c.width = 512; c.height = 512;
      var g = c.getContext("2d");
      var grad = g.createLinearGradient(0, 0, 512, 512);
      grad.addColorStop(0, "#ffd6e6");
      grad.addColorStop(1, "#ff9ebb");
      g.fillStyle = grad; g.fillRect(0, 0, 512, 512);
      g.fillStyle = "rgba(255,255,255,0.85)";
      g.font = "bold 46px 'Microsoft YaHei', sans-serif";
      g.textAlign = "center"; g.textBaseline = "middle";
      g.fillText("💗", 256, 200);
      g.font = "bold 34px 'Microsoft YaHei', sans-serif";
      g.fillText(title || "回忆", 256, 300);
      g.font = "22px 'Microsoft YaHei', sans-serif";
      g.fillStyle = "rgba(120,60,80,0.85)";
      g.fillText("上传照片后显示", 256, 360);
      return new THREE.CanvasTexture(c);
    }

    var texLoader = new THREE.TextureLoader();

    function buildRoom(r) {
      var side = r.side;
      var xOuter = side * (HALF + DEPTH);
      var zC = (r.z0 + r.z1) / 2;

      // 房间地板已有；加背墙 + 两侧墙
      var backGeo = new THREE.BoxGeometry(0.3, WALL_H, DEPTH + 0.3);
      var back = new THREE.Mesh(backGeo, wallMat2);
      back.position.set(xOuter, WALL_H / 2, zC);
      back.receiveShadow = true;
      scene.add(back);

      [r.z0, r.z1].forEach(function (zz) {
        var geo = new THREE.BoxGeometry(DEPTH, WALL_H, 0.3);
        var w = new THREE.Mesh(geo, wallMat2);
        w.position.set(side * (HALF + DEPTH / 2), WALL_H / 2, zz);
        w.receiveShadow = true;
        scene.add(w);
      });

      // 房间顶灯
      var light = new THREE.PointLight(0xffb3c6, 1.1, 22, 1.6);
      light.position.set(side * (HALF + DEPTH - 2.5), WALL_H - 0.6, zC);
      scene.add(light);

      // 房间里的照片（从相册分配）
      var photos = r.photos || [];
      var n = photos.length;
      if (n === 0) {
        photos = [{ src: "", text: r.title }];
        n = 1;
      }
      var spacing = 2.4;
      var totalW = Math.max(1, n) * spacing;
      var startZ = zC + totalW / 2 - spacing / 2;

      photos.forEach(function (p, i) {
        var z = startZ - i * spacing;
        var planeW = 2.2, planeH = 2.2;

        // 相框
        var frame = new THREE.Mesh(
          new THREE.PlaneGeometry(planeW + 0.18, planeH + 0.18),
          frameMat);
        frame.position.set(xOuter - side * 0.16, 1.7, z);
        frame.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
        scene.add(frame);

        // 照片（占位先用 canvas，真实照片异步替换）
        var mat = new THREE.MeshBasicMaterial({ map: makePlaceholderTexture(p.text || r.title) });
        var plane = new THREE.Mesh(new THREE.PlaneGeometry(planeW, planeH), mat);
        plane.position.set(xOuter - side * 0.10, 1.7, z);
        plane.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
        scene.add(plane);

        if (p.src) {
          texLoader.load(p.src, function (tex) {
            tex.encoding = THREE.sRGBEncoding;
            mat.map = tex;
            mat.needsUpdate = true;
          }, undefined, function () {});
        }
      });

      // 房间标题（用 canvas 贴图做一块小牌子）
      var tc = document.createElement("canvas");
      tc.width = 512; tc.height = 128;
      var tg = tc.getContext("2d");
      tg.fillStyle = "rgba(0,0,0,0)"; tg.fillRect(0, 0, 512, 128);
      tg.fillStyle = "#ffe3ec";
      tg.font = "bold 52px 'Microsoft YaHei', sans-serif";
      tg.textAlign = "center"; tg.textBaseline = "middle";
      tg.fillText(r.title, 256, 64);
      var titleTex = new THREE.CanvasTexture(tc);
      var titleMat = new THREE.MeshBasicMaterial({ map: titleTex, transparent: true });
      var titlePlane = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 1.05), titleMat);
      titlePlane.position.set(xOuter - side * 0.2, WALL_H - 0.75, zC);
      titlePlane.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
      scene.add(titlePlane);
    }

    // 把相册照片分配到各房间
    var perRoom = Math.max(1, Math.ceil(album.length / ROOMS.length));
    ROOMS.forEach(function (r, i) {
      r.photos = album.slice(i * perRoom, (i + 1) * perRoom);
    });
    ROOMS.forEach(buildRoom);

    /* ---------- 小人 ---------- */
    var player = new THREE.Group();
    var body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.26, 0.34, 0.9, 16),
      new THREE.MeshStandardMaterial({ color: 0xff8fab, roughness: 0.7 }));
    body.position.y = 0.6; body.castShadow = true;
    player.add(body);
    var head = new THREE.Mesh(
      new THREE.SphereGeometry(0.31, 22, 18),
      new THREE.MeshStandardMaterial({ color: 0xffe3ec, roughness: 0.8 }));
    head.position.y = 1.28; head.castShadow = true;
    player.add(head);
    var eyeMat = new THREE.MeshStandardMaterial({ color: 0x3a2030 });
    var eL = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), eyeMat);
    eL.position.set(-0.11, 1.32, 0.27); player.add(eL);
    var eR = eL.clone(); eR.position.x = 0.11; player.add(eR);
    var heart = new THREE.Mesh(
      new THREE.SphereGeometry(0.15, 12, 10),
      new THREE.MeshStandardMaterial({ color: 0xff4d7a, emissive: 0x6a1030, emissiveIntensity: 0.8 }));
    heart.position.y = 1.8; player.add(heart);
    player.position.set(0, 0, 5);
    scene.add(player);

    /* ---------- 可行走区域 ---------- */
    function isWalkable(x, z) {
      if (Math.abs(x) <= HALF - 0.1 && z <= Z_START - 0.3 && z >= Z_END + 0.3) return true;
      for (var i = 0; i < ROOMS.length; i++) {
        var r = ROOMS[i];
        if (z <= r.z0 && z >= r.z1) {
          if (r.side < 0 && x <= -HALF + 0.1 && x >= -(HALF + DEPTH) + 0.3) return true;
          if (r.side > 0 && x >= HALF - 0.1 && x <= (HALF + DEPTH) - 0.3) return true;
        }
      }
      return false;
    }

    /* ---------- 输入 ---------- */
    var keys = {};
    window.addEventListener("keydown", function (e) {
      var k = e.key.toLowerCase();
      keys[k] = true;
      if (["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright"].indexOf(k) >= 0) e.preventDefault();
    });
    window.addEventListener("keyup", function (e) { keys[e.key.toLowerCase()] = false; });

    // 鼠标拖动转视角
    var camAngle = 0;
    var dragging = false, lastX = 0;
    renderer.domElement.addEventListener("pointerdown", function (e) { dragging = true; lastX = e.clientX; });
    window.addEventListener("pointerup", function () { dragging = false; });
    window.addEventListener("pointermove", function (e) {
      if (!dragging) return;
      camAngle -= (e.clientX - lastX) * 0.006;
      lastX = e.clientX;
    });

    /* ---------- 移动 + 相机 ---------- */
    var speed = 4.2;
    var camDist = 6.5, camHeight = 3.0;
    var clock = new THREE.Clock();
    var tmpF = new THREE.Vector3(), tmpR = new THREE.Vector3(), moveV = new THREE.Vector3();

    function update(dt) {
      // 相机朝向
      tmpF.set(-Math.sin(camAngle), 0, -Math.cos(camAngle));
      tmpR.set(Math.cos(camAngle), 0, -Math.sin(camAngle));

      moveV.set(0, 0, 0);
      var fwd = keys["w"] || keys["arrowup"];
      var back = keys["s"] || keys["arrowdown"];
      var left = keys["a"] || keys["arrowleft"];
      var right = keys["d"] || keys["arrowright"];
      if (fwd) moveV.add(tmpF);
      if (back) moveV.sub(tmpF);
      if (right) moveV.add(tmpR);
      if (left) moveV.sub(tmpR);

      if (moveV.lengthSq() > 0) {
        moveV.normalize();
        var nx = player.position.x + moveV.x * speed * dt;
        var nz = player.position.z + moveV.z * speed * dt;
        if (isWalkable(nx, nz)) {
          player.position.x = nx; player.position.z = nz;
        } else if (isWalkable(nx, player.position.z)) {
          player.position.x = nx;
        } else if (isWalkable(player.position.x, nz)) {
          player.position.z = nz;
        }
        // 面向移动方向
        var target = Math.atan2(moveV.x, moveV.z);
        var diff = target - player.rotation.y;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        player.rotation.y += diff * Math.min(1, dt * 12);
        // 走路轻微上下
        player.position.y = Math.abs(Math.sin(clock.elapsedTime * 9)) * 0.06;
      } else {
        player.position.y = 0;
      }

      // 相机跟随
      camera.position.set(
        player.position.x + Math.sin(camAngle) * camDist,
        player.position.y + camHeight,
        player.position.z + Math.cos(camAngle) * camDist
      );
      camera.lookAt(player.position.x, 1.2, player.position.z);

      // 心形跳动
      var s = 1 + Math.sin(clock.elapsedTime * 4) * 0.12;
      heart.scale.set(s, s, s);
    }

    function animate() {
      requestAnimationFrame(animate);
      var dt = Math.min(clock.getDelta(), 0.05);
      update(dt);
      renderer.render(scene, camera);
    }
    animate();

    window.addEventListener("resize", function () {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });
  }

  if (window.__supabaseReady) {
    window.__supabaseReady.then(boot).catch(boot);
  } else if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();

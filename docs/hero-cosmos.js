(() => {
  "use strict";
  const canvas = document.getElementById("cosmos-canvas");
  if (!canvas) return;
  const stage = canvas.closest(".cosmos-stage") || canvas.parentElement;
  const ctx = canvas.getContext("2d", { alpha: true });
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const rand = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const rgba = (c, a) => "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + a + ")";
  const PAL = {
    ivory: [246, 238, 220],
    goldBright: [229, 199, 139],
    gold: [213, 181, 122],
    bronze: [159, 125, 76],
    muted: [156, 145, 124],
  };
  const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const isSmall = window.matchMedia("(max-width: 700px)").matches;

  /* ---------- glow sprites ---------- */
  function makeSprite(rgb) {
    const n = 96;
    const c = document.createElement("canvas");
    c.width = c.height = n;
    const g = c.getContext("2d");
    const grd = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
    grd.addColorStop(0, "rgba(255,248,232,1)");
    grd.addColorStop(0.12, rgB(rgb, 0.98));
    grd.addColorStop(0.34, rgB(rgb, 0.5));
    grd.addColorStop(0.66, rgB(rgb, 0.15));
    grd.addColorStop(1, rgB(rgb, 0));
    g.fillStyle = grd;
    g.fillRect(0, 0, n, n);
    return c;
  }
  function rgB(rgb, a) { return "rgba(" + rgb[0] + "," + rgb[1] + "," + rgb[2] + "," + a + ")"; }
  const SPR = {
    ivory: makeSprite(PAL.ivory),
    gold: makeSprite(PAL.gold),
    bright: makeSprite(PAL.goldBright),
    bronze: makeSprite(PAL.bronze),
  };
  const SPR_LIST = [SPR.bronze, SPR.gold, SPR.bright, SPR.ivory];

  /* ---------- scene state ---------- */
  const S = {
    w: 0, h: 0, dpr: 1, cx: 0, cy: 0, scale: 100, F: 360, D: 3.6,
    time: 0, last: 0, running: false, visible: true, raf: 0, reduced: false,
  };
  const view = {
    yaw: 0.55, pitch: 0.38,
    vYaw: 0, vPitch: 0,
    parYaw: 0, parPitch: 0, parYawT: 0, parPitchT: 0,
    dragging: false, moved: 0, lastX: 0, lastY: 0, lastT: 0,
    pointerId: null, touchLocked: false, startX: 0, startY: 0,
  };
  const mouse = { inside: false, nx: 0, ny: 0 };
  const state = { intercepts: 0, frames: 0, gateFlash: 0, coreFlash: 0, spawnTimer: 0.55, lockOpen: 0 };
  const packets = [];
  const bursts = [];
  const ripples = [];
  let mitmTheta = 0.72;
  let booted = false;

  /* ---------- 3D helpers ---------- */
  function planePoint(r, theta, ax, az, ay) {
    const x = Math.cos(theta) * r;
    const z = Math.sin(theta) * r;
    const y1 = -z * Math.sin(ax);
    const z1 = z * Math.cos(ax);
    const ca = Math.cos(az), sa = Math.sin(az);
    const x2 = x * ca - y1 * sa;
    const y2 = x * sa + y1 * ca;
    const cb = Math.cos(ay), sb = Math.sin(ay);
    return {
      x: x2 * cb + z1 * sb,
      y: y2,
      z: -x2 * sb + z1 * cb,
    };
  }
  function project(p) {
    const yaw = view.yaw + view.parYaw;
    const pitch = view.pitch + view.parPitch;
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    const x1 = p.x * cy + p.z * sy;
    const z1 = -p.x * sy + p.z * cy;
    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    const y2 = p.y * cp - z1 * sp;
    const z2 = p.y * sp + z1 * cp;
    const zc = Math.max(0.8, S.D - z2);
    const k = S.F / zc;
    return { x: S.cx + x1 * k, y: S.cy - y2 * k, z: z2, d: k / S.scale };
  }
  function depthFactor(z) {
    return clamp(0.26 + 0.74 * ((z + 1.15) / 2.3), 0.16, 1);
  }
  function drawSprite(sprite, x, y, size, alpha) {
    if (alpha <= 0.004 || size <= 0.15) return;
    ctx.globalAlpha = clamp(alpha, 0, 1);
    ctx.drawImage(sprite, x - size / 2, y - size / 2, size, size);
  }
  function crispDot(x, y, r, color, alpha) {
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
  }
  function setLabelFont(size) {
    ctx.font = "500 " + size + "px \"DM Mono\", \"Noto Sans SC\", monospace";
    try { ctx.letterSpacing = (size * 0.14).toFixed(2) + "px"; } catch (e) {}
  }

  /* ---------- scene objects ---------- */
  const disks = [];
  const clouds = [];
  const dust = [];
  const quarks = [];
  const orbits = [
    { r: 1.04, ax: 0.34, az: 0.2, ay: 0.18, speed: 0.09, theta: rand(TAU), phase: rand(TAU), width: 1.05, alpha: 0.52, dash: [1, 6], planet: { size: 3.8, img: 3, trail: 8 } },
    { r: 0.82, ax: -0.5, az: 0.54, ay: 0.34, speed: -0.125, theta: rand(TAU), phase: rand(TAU), width: 1.0, alpha: 0.46, dash: null, planet: { size: 2.9, img: 2, trail: 6 } },
    { r: 0.61, ax: 0.74, az: -0.36, ay: -0.4, speed: 0.175, theta: rand(TAU), phase: rand(TAU), width: 1.0, alpha: 0.4, dash: [1, 5], planet: { size: 2.2, img: 3, trail: 5 } },
  ];

  function buildScene() {
    disks.length = clouds.length = dust.length = quarks.length = 0;
    const diskCount = isSmall ? 130 : 220;
    const cloudCount = isSmall ? 40 : 70;
    const dustCount = isSmall ? 50 : 80;
    for (let i = 0; i < diskCount; i++) {
      const inner = Math.random() < 0.38;
      const r = inner ? rand(0.16, 0.62) : rand(0.34, 1.22);
      const arm = i % 3;
      const inArm = Math.random() < 0.68;
      const angle = inArm ? arm * (TAU / 3) + r * 2.35 + rand(-0.42, 0.42) : rand(TAU);
      const speed = 0.175 * Math.pow(r, -1.12) * (0.85 + 0.3 * Math.random());
      disks.push({
        r, angle, speed, ph: rand(TAU), yOff: rand(-0.028, 0.028),
        size: rand(0.85, 1.95), base: rand(0.28, 0.82),
        img: Math.random() < 0.18 ? 3 : Math.random() < 0.62 ? 2 : 1,
        tw: rand(0.35, 1.1), sx: 0, sy: 0, z: 0, d: 1, a: 0, sz: 0,
      });
    }
    for (let i = 0; i < cloudCount; i++) {
      const r = rand(0.26, 1.15);
      clouds.push({
        r, th: rand(TAU), ph: Math.acos(rand(-1, 1)),
        dth: rand(-0.2, 0.2), dph: rand(-0.09, 0.09),
        size: rand(0.7, 1.45), base: rand(0.14, 0.42), img: Math.random() < 0.5 ? 2 : 1,
        tw: rand(0.25, 0.8), phase: rand(TAU),
        sx: 0, sy: 0, z: 0, d: 1, a: 0, sz: 0,
      });
    }
    for (let i = 0; i < dustCount; i++) {
      const r = rand(1.35, 2.3);
      dust.push({
        r, th: rand(TAU), ph: Math.acos(rand(-1, 1)),
        speed: rand(-0.035, 0.035), size: rand(0.5, 1.25), base: rand(0.16, 0.52),
        tw: rand(0.2, 0.7), phase: rand(TAU), img: Math.random() < 0.25 ? 3 : 2,
        sx: 0, sy: 0, z: 0, a: 0, sz: 0,
      });
    }
    for (let i = 0; i < 7; i++) {
      quarks.push({
        r: rand(0.055, 0.155), th: rand(TAU), speed: rand(1.1, 2.2) * (i % 2 ? 1 : -1),
        ax: rand(-1, 1), az: rand(-1, 1), ay: rand(-1, 1),
        size: rand(3.2, 5.2), phase: rand(TAU), img: i % 2 ? 3 : 2,
      });
    }
    disks.forEach((p) => { p.rNow = p.r; });
  }

  /* ---------- resize ---------- */
  function resize() {
    const rect = stage.getBoundingClientRect();
    const w = Math.max(1, rect.width);
    const h = Math.max(1, rect.height);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (S.w === w && S.h === h && S.dpr === dpr) return;
    S.w = w; S.h = h; S.dpr = dpr;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    S.cx = w / 2;
    S.cy = h * 0.52;
    S.scale = Math.min(w * 0.34, h * 0.31);
    S.F = S.scale * S.D;
    if (S.reduced) renderScene();
  }

  /* ---------- motion preference ---------- */
  function evaluateMotion() {
    S.reduced = reduceQuery.matches || document.documentElement.dataset.motion === "reduced";
    if (!booted) return;
    if (S.reduced) {
      stopLoop();
      renderScene();
    } else if (S.visible) {
      startLoop();
    }
  }

  /* ---------- update ---------- */
  function update(dt) {
    S.time += dt;
    const t = S.time;

    // camera: user inertia + gentle continuous drift + pointer parallax
    if (!S.reduced) {
      view.yaw += view.vYaw * dt;
      view.pitch += view.vPitch * dt;
      view.vYaw *= Math.exp(-3.4 * dt);
      view.vPitch *= Math.exp(-3.6 * dt);
      view.yaw += (0.022 + 0.009 * Math.sin(t * 0.047)) * dt;
      view.pitch += (0.012 * Math.sin(t * 0.031 + 1.1) + 0.004) * dt;
      view.pitch = clamp(view.pitch, -0.05, 0.95);
      view.yaw = ((view.yaw + Math.PI) % TAU + TAU) % TAU - Math.PI;
      const parY = mouse.inside && !view.dragging ? mouse.nx * 0.16 : 0;
      const parP = mouse.inside && !view.dragging ? -mouse.ny * 0.09 : 0;
      view.parYaw += (parY - view.parYaw) * clamp(dt * 3.4, 0, 1);
      view.parPitch += (parP - view.parPitch) * clamp(dt * 3.4, 0, 1);
      mitmTheta += (0.042 + 0.014 * Math.sin(t * 0.091)) * dt;
    }

    // view-dependent spins
    for (const o of orbits) {
      o.axN = o.ax + 0.055 * Math.sin(t * 0.031 + o.phase);
      o.azN = o.az + 0.05 * Math.sin(t * 0.024 + o.phase * 1.7);
      o.ayN = o.ay + 0.065 * Math.sin(t * 0.019 + o.phase * 0.6);
      o.thetaN = o.theta + o.speed * t + 0.09 * Math.sin(t * 0.063 + o.phase);
    }
    const dAx = -0.28 + 0.08 * Math.sin(t * 0.03 + 0.5);
    const dAz = 0.3 + 0.06 * Math.sin(t * 0.026 + 1.4);
    const dAy = 0.4 + 0.1 * Math.sin(t * 0.022 + 2.1);
    const mAx = 0.3 + 0.06 * Math.sin(t * 0.037 + 0.4);
    const mAz = 0.25 + 0.05 * Math.sin(t * 0.029 + 1.1);
    const mAy = -0.36 + 0.07 * Math.sin(t * 0.022 + 2.0);
    S.diskPlane = [dAx, dAz, dAy];
    S.mitmPlane = [mAx, mAz, mAy];

    // particles
    const twk = t;
    for (const p of disks) {
      p.angle += p.speed * dt * (1 + 0.15 * Math.sin(t * 0.06 + p.ph));
      if (p.angle > 1e5) p.angle -= TAU;
      p.rNow = p.r * (1 + 0.018 * Math.sin(t * 0.27 + p.ph));
      const pos = planePoint(p.rNow, p.angle, dAx, dAz, dAy);
      pos.y += p.yOff;
      const pr = project(pos);
      p.sx = pr.x; p.sy = pr.y; p.z = pr.z; p.d = pr.d;
      p.a = p.base * depthFactor(pr.z) * (0.72 + 0.28 * Math.sin(twk * p.tw + p.ph));
      p.sz = p.size * pr.d * 11;
    }
    for (const p of clouds) {
      p.th += p.dth * dt;
      p.ph += p.dph * dt;
      const sp = Math.sin(p.ph);
      const rr = p.r * (1 + 0.04 * Math.sin(t * 0.23 + p.phase));
      const pos = { x: rr * sp * Math.cos(p.th), y: rr * Math.cos(p.ph), z: rr * sp * Math.sin(p.th) };
      const pr = project(pos);
      p.sx = pr.x; p.sy = pr.y; p.z = pr.z; p.d = pr.d;
      p.a = p.base * depthFactor(pr.z) * (0.7 + 0.3 * Math.sin(twk * p.tw + p.phase));
      p.sz = p.size * pr.d * 9;
    }
    for (const p of dust) {
      p.th += p.speed * dt;
      const sp = Math.sin(p.ph);
      const pos = { x: p.r * sp * Math.cos(p.th), y: p.r * Math.cos(p.ph), z: p.r * sp * Math.sin(p.th) };
      const pr = project(pos);
      p.sx = pr.x; p.sy = pr.y; p.z = pr.z;
      p.a = p.base * (0.55 + 0.45 * Math.sin(twk * p.tw + p.phase)) * clamp(0.3 + 0.7 * depthFactor(pr.z), 0, 1);
      p.sz = p.size * pr.d * 8;
    }
    for (const q of quarks) {
      q.th += q.speed * dt;
      const pos = planePoint(q.r, q.th, q.ax + 0.25 * Math.sin(t * 0.2 + q.phase), q.az, q.ay);
      q.pr = project(pos);
    }

    // MITM endpoints
    const cp = planePoint(0.92, mitmTheta, mAx, mAz, mAy);
    const client = { x: cp.x, y: cp.y, z: cp.z };
    const origin = { x: -cp.x, y: -cp.y, z: -cp.z };
    S.client = project(client);
    S.origin = project(origin);
    S.client3 = client; S.origin3 = origin;

    // packets
    const speedBoost = 1 + 0.55 * state.coreFlash;
    for (let i = packets.length - 1; i >= 0; i--) {
      const pk = packets[i];
      const prev = pk.s;
      pk.s += pk.dir * pk.speed * speedBoost * dt;
      if ((prev - 0.5) * (pk.s - 0.5) <= 0 && !pk.crossed) {
        pk.crossed = true;
        onIntercept(pk);
      }
      if (pk.s < -0.04 || pk.s > 1.04) packets.splice(i, 1);
    }
    state.spawnTimer -= dt;
    if (state.spawnTimer <= 0 && packets.length < (isSmall ? 6 : 9)) {
      spawnPacket();
      state.spawnTimer = rand(0.34, 0.82);
    }

    // effects
    state.gateFlash = Math.max(0, state.gateFlash - dt * 1.55);
    state.coreFlash = Math.max(0, state.coreFlash - dt * 1.8);
    state.lockOpen = Math.max(0, state.lockOpen - dt * 0.9);
    for (let i = bursts.length - 1; i >= 0; i--) {
      bursts[i].age += dt;
      if (bursts[i].age >= bursts[i].life) bursts.splice(i, 1);
    }
    for (let i = ripples.length - 1; i >= 0; i--) {
      ripples[i].age += dt;
      if (ripples[i].age >= ripples[i].life) ripples.splice(i, 1);
    }
  }

  function spawnPacket(probe) {
    const dir = probe ? (Math.random() < 0.5 ? 1 : -1) : (Math.random() < 0.5 ? 1 : -1);
    packets.push({
      dir, s: dir === 1 ? -0.02 : 1.02,
      speed: probe ? rand(0.32, 0.42) : rand(0.2, 0.33),
      crossed: false, probe: !!probe,
    });
  }
  function onIntercept(pk) {
    state.intercepts++;
    state.gateFlash = Math.min(1.3, state.gateFlash + (pk.probe ? 0.95 : 0.5));
    state.coreFlash = Math.min(1, state.coreFlash + (pk.probe ? 0.55 : 0.3));
    state.lockOpen = Math.min(1, state.lockOpen + 0.85);
    bursts.push({ age: 0, life: pk.probe ? 0.95 : 0.72, strength: pk.probe ? 1.25 : 0.85 });
  }
  function interceptPulse(px, py) {
    state.gateFlash = Math.min(1.3, state.gateFlash + 0.9);
    state.coreFlash = Math.min(1, state.coreFlash + 0.6);
    state.lockOpen = 1;
    bursts.push({ age: 0, life: 0.85, strength: 1.2 });
    ripples.push({ x: px, y: py, age: 0, life: 0.6 });
    packets.push({ dir: 1, s: 0.444, speed: 0.36, crossed: false, probe: true });
    packets.push({ dir: -1, s: 0.556, speed: 0.36, crossed: false, probe: true });
    if (packets.length > (isSmall ? 8 : 12)) packets.splice(0, packets.length - (isSmall ? 8 : 12));
    if (S.reduced) renderScene();
  }

  /* ---------- rendering ---------- */
  function renderScene() {
    if (!booted || !S.w || !S.h || !S.mitmPlane || !orbits[0].axN) return;
    ctx.setTransform(S.dpr, 0, 0, S.dpr, 0, 0);
    ctx.clearRect(0, 0, S.w, S.h);
    const t = S.time;
    const w = S.w, h = S.h;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    // dust / distant stars
    ctx.globalCompositeOperation = "lighter";
    for (const p of dust) {
      drawSprite(SPR_LIST[p.img], p.sx, p.sy, p.sz, p.a * 0.55);
    }
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;

    // orbit rings
    for (const o of orbits) drawOrbit(o);
    drawMitmOrbit();

    // particle clouds behind core
    const split = S.cy + 0;
    ctx.globalCompositeOperation = "lighter";
    for (const p of disks) {
      if (p.z < 0) drawSprite(SPR_LIST[p.img], p.sx, p.sy, p.sz, p.a);
    }
    for (const p of clouds) {
      if (p.z < 0) drawSprite(SPR_LIST[p.img], p.sx, p.sy, p.sz, p.a * 0.9);
    }
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;

    // core
    drawCore(t);

    // particle clouds in front of core
    ctx.globalCompositeOperation = "lighter";
    for (const p of disks) {
      if (p.z >= 0) drawSprite(SPR_LIST[p.img], p.sx, p.sy, p.sz, p.a);
    }
    for (const p of clouds) {
      if (p.z >= 0) drawSprite(SPR_LIST[p.img], p.sx, p.sy, p.sz, p.a * 0.9);
    }
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;

    // quark cluster
    drawQuarks(t);

    // planets and trails
    drawPlanets(t);

    // MITM tunnel and gate
    drawTunnelAndGate(t);

    // packets
    drawPackets();

    // bursts
    drawBursts();

    // labels
    drawLabels();

    // click ripples
    drawRipples();

    state.frames++;
  }

  function drawOrbit(o) {
    const N = 112;
    const pts = [];
    for (let i = 0; i <= N; i++) {
      const th = (i / N) * TAU;
      pts.push(project(planePoint(o.r, th, o.axN, o.azN, o.ayN)));
    }
    ctx.save();
    ctx.globalCompositeOperation = "source-over";
    ctx.lineWidth = o.width;
    ctx.strokeStyle = rgba(PAL.gold, 1);
    if (o.dash) ctx.setLineDash(o.dash); else ctx.setLineDash([]);
    const step = 8;
    for (let i = 0; i < N; i += step) {
      let zAvg = 0;
      for (let j = i; j < i + step; j++) zAvg += pts[j + 1].z;
      zAvg /= step;
      ctx.globalAlpha = o.alpha * (0.28 + 0.72 * depthFactor(zAvg));
      ctx.beginPath();
      ctx.moveTo(pts[i].x, pts[i].y);
      for (let j = i + 1; j <= i + step; j++) ctx.lineTo(pts[j].x, pts[j].y);
      ctx.stroke();
    }
    ctx.restore();
  }
  function drawMitmOrbit() {
    const [ax, az, ay] = S.mitmPlane;
    const N = 112;
    const pts = [];
    for (let i = 0; i <= N; i++) {
      const th = (i / N) * TAU;
      pts.push(project(planePoint(0.92, th, ax, az, ay)));
    }
    ctx.save();
    ctx.globalCompositeOperation = "source-over";
    ctx.lineWidth = 1;
    ctx.strokeStyle = rgba(PAL.goldBright, 1);
    ctx.setLineDash([2, 5]);
    for (let i = 0; i < N; i += 8) {
      let zAvg = 0;
      for (let j = i; j < i + 8; j++) zAvg += pts[j + 1].z;
      zAvg /= 8;
      ctx.globalAlpha = 0.34 * (0.3 + 0.7 * depthFactor(zAvg));
      ctx.beginPath();
      ctx.moveTo(pts[i].x, pts[i].y);
      for (let j = i + 1; j <= i + 8; j++) ctx.lineTo(pts[j].x, pts[j].y);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawCore(t) {
    const c = S.cx, cy = S.cy, sc = S.scale;
    const pulse = 1 + 0.05 * Math.sin(t * 1.13 + 0.3) + 0.032 * Math.sin(t * 0.41 + 2.1) + state.coreFlash * 0.22;
    ctx.globalCompositeOperation = "lighter";
    drawSprite(SPR.bronze, c, cy, sc * 2.9 * pulse, 0.18);
    drawSprite(SPR.gold, c, cy, sc * 1.55 * pulse, 0.22);
    drawSprite(SPR.bright, c, cy, sc * 0.84 * pulse, 0.34);
    drawSprite(SPR.ivory, c, cy, sc * 0.4 * pulse, 0.52);
    // corona rays
    const rayN = 26;
    for (let i = 0; i < rayN; i++) {
      const a = (i / rayN) * TAU + 0.1 * Math.sin(t * 0.05 + i) + t * 0.011;
      const n = 0.5 + 0.5 * Math.sin(t * (0.5 + 0.06 * (i % 5)) + i * 2.13 + 0.4);
      const len = sc * (0.2 + 0.16 * n + state.coreFlash * 0.07);
      const r0 = sc * 0.13;
      ctx.globalAlpha = 0.07 + 0.15 * n;
      ctx.strokeStyle = rgba(PAL.goldBright, 1);
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(c + Math.cos(a) * r0, cy + Math.sin(a) * r0);
      ctx.lineTo(c + Math.cos(a) * len, cy + Math.sin(a) * len);
      ctx.stroke();
    }
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
    // crisp core
    ctx.fillStyle = rgba(PAL.ivory, 0.96);
    ctx.beginPath();
    ctx.arc(c, cy, sc * (0.034 + 0.009 * state.coreFlash), 0, TAU);
    ctx.fill();
  }
  function drawQuarks(t) {
    ctx.globalCompositeOperation = "lighter";
    ctx.strokeStyle = rgba(PAL.gold, 0.2);
    ctx.lineWidth = 0.75;
    for (let i = 0; i < quarks.length; i++) {
      const q = quarks[i];
      drawSprite(SPR_LIST[q.img], q.pr.x, q.pr.y, q.size * q.pr.d * 2.4, 0.85);
      crispDot(q.pr.x, q.pr.y, 1.1 * q.pr.d, rgba(PAL.ivory, 0.95), 0.95);
      if (i % 2 === 1) {
        const q0 = quarks[i - 1];
        ctx.globalAlpha = 0.35 + 0.25 * Math.sin(t * 1.3 + i);
        ctx.beginPath();
        ctx.moveTo(q0.pr.x, q0.pr.y);
        ctx.lineTo(q.pr.x, q.pr.y);
        ctx.stroke();
      }
    }
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
  }
  function drawPlanets(t) {
    ctx.globalCompositeOperation = "lighter";
    for (const o of orbits) {
      const trailN = o.planet.trail;
      for (let k = trailN; k >= 1; k--) {
        const tt = t - k * 0.11;
        const th = o.theta + o.speed * tt + 0.09 * Math.sin(tt * 0.063 + o.phase);
        const pr = project(planePoint(o.r, th, o.axN, o.azN, o.ayN));
        const fade = 1 - k / (trailN + 1);
        drawSprite(SPR_LIST[o.planet.img], pr.x, pr.y, o.planet.size * pr.d * 2.2 * (0.5 + 0.5 * fade), 0.3 * fade);
      }
      const pr = project(planePoint(o.r, o.thetaN, o.axN, o.azN, o.ayN));
      drawSprite(SPR_LIST[o.planet.img], pr.x, pr.y, o.planet.size * pr.d * 4.4, 0.75);
      crispDot(pr.x, pr.y, Math.max(1.2, o.planet.size * 0.46 * pr.d), rgba(PAL.ivory, 0.96), 0.95);
    }
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
  }

  function arcPath(r, a0, a1, plane, steps) {
    const [ax, az, ay] = plane;
    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const a = a0 + ((a1 - a0) * i) / steps;
      const pr = project(planePoint(r, a, ax, az, ay));
      if (i === 0) ctx.moveTo(pr.x, pr.y); else ctx.lineTo(pr.x, pr.y);
    }
    ctx.stroke();
  }
  function drawTunnelAndGate(t) {
    const c = S.client, o = S.origin;
    const [ax, az, ay] = S.mitmPlane;
    const boost = state.gateFlash;

    // TLS chord with a dark under-stroke so it stays readable across the core glow
    ctx.save();
    ctx.globalCompositeOperation = "source-over";
    ctx.strokeStyle = "rgba(12,13,10,0.6)";
    ctx.globalAlpha = 0.85;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(c.x, c.y);
    ctx.lineTo(o.x, o.y);
    ctx.stroke();
    ctx.strokeStyle = rgba(PAL.goldBright, 1);
    ctx.setLineDash([3, 5]);
    ctx.globalAlpha = 0.34 + boost * 0.3;
    ctx.lineWidth = 1.15;
    ctx.beginPath();
    ctx.moveTo(c.x, c.y);
    ctx.lineTo(o.x, o.y);
    ctx.stroke();
    ctx.setLineDash([]);

    // gate ring + brackets: dark under-stroke then gold so they read over the star
    ctx.strokeStyle = "rgba(12,13,10,0.55)";
    ctx.globalAlpha = 0.85;
    ctx.lineWidth = 3.4;
    arcPath(0.26, 0, TAU, S.mitmPlane, 72);
    ctx.globalAlpha = 0.8;
    ctx.lineWidth = 4.2 + boost * 0.7;
    arcPath(0.292, mitmTheta - 0.52, mitmTheta + 0.52, S.mitmPlane, 20);
    arcPath(0.292, mitmTheta + Math.PI - 0.52, mitmTheta + Math.PI + 0.52, S.mitmPlane, 20);

    ctx.strokeStyle = rgba(PAL.goldBright, 1);
    ctx.globalAlpha = 0.32 + boost * 0.38;
    ctx.lineWidth = 1.05;
    arcPath(0.26, 0, TAU, S.mitmPlane, 72);
    ctx.globalAlpha = 0.88 + boost * 0.12;
    ctx.lineWidth = 1.7 + boost * 0.6;
    arcPath(0.292, mitmTheta - 0.52, mitmTheta + 0.52, S.mitmPlane, 20);
    arcPath(0.292, mitmTheta + Math.PI - 0.52, mitmTheta + Math.PI + 0.52, S.mitmPlane, 20);
    // gate ticks
    ctx.lineWidth = 1.1;
    ctx.globalAlpha = 0.55 + boost * 0.35;
    for (let i = 0; i < 4; i++) {
      const a = mitmTheta + Math.PI / 4 + i * Math.PI / 2;
      const p1 = project(planePoint(0.24, a, ax, az, ay));
      const p2 = project(planePoint(0.314, a, ax, az, ay));
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
    }
    ctx.restore();
    ctx.globalAlpha = 1;

    // client and origin nodes
    ctx.globalCompositeOperation = "lighter";
    for (const node of [c, o]) {
      const size = 30 * node.d;
      drawSprite(SPR.ivory, node.x, node.y, size, 0.55);
      crispDot(node.x, node.y, Math.max(2.2, 3.1 * node.d), rgba(PAL.ivory, 0.98), 1);
      ctx.globalAlpha = 0.55;
      ctx.strokeStyle = rgba(PAL.goldBright, 1);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(node.x, node.y, Math.max(7, 9 * node.d), 0, TAU);
      ctx.stroke();
    }
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
  }

  function drawPackets() {
    const c = S.client3, o = S.origin3;
    ctx.globalCompositeOperation = "lighter";
    for (const pk of packets) {
      const u = pk.dir === 1 ? pk.s : 1 - pk.s;
      const tail = pk.probe ? 7 : 5;
      for (let k = tail; k >= 1; k--) {
        const uu = u - pk.dir * k * 0.014;
        if (uu < 0 || uu > 1) continue;
        const wp = { x: c.x + (o.x - c.x) * uu, y: c.y + (o.y - c.y) * uu, z: c.z + (o.z - c.z) * uu };
        const pr = project(wp);
        const fade = 1 - k / (tail + 1);
        drawSprite(pk.probe ? SPR.ivory : SPR.bright, pr.x, pr.y, (pk.probe ? 11 : 8.2) * pr.d * (0.45 + 0.55 * fade), 0.42 * fade);
      }
      if (u >= 0 && u <= 1) {
        const wp = { x: c.x + (o.x - c.x) * u, y: c.y + (o.y - c.y) * u, z: c.z + (o.z - c.z) * u };
        const pr = project(wp);
        const size = (pk.probe ? 2.9 : 2.2) * pr.d;
        drawSprite(pk.probe ? SPR.ivory : SPR.bright, pr.x, pr.y, size * 7.4, pk.probe ? 0.9 : 0.78);
        crispDot(pr.x, pr.y, size, rgba(PAL.ivory, 0.98), 0.98);
        if (pk.probe) {
          ctx.globalAlpha = 0.45;
          ctx.strokeStyle = rgba(PAL.ivory, 1);
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(pr.x, pr.y, size * 3.2, 0, TAU);
          ctx.stroke();
        }
      }
    }
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
  }

  function drawBursts() {
    const [ax, az, ay] = S.mitmPlane;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (const b of bursts) {
      const u = clamp(b.age / b.life, 0, 1);
      const e = 1 - Math.pow(1 - u, 3);
      const r = 0.24 + 0.62 * e;
      ctx.globalAlpha = Math.pow(1 - u, 2) * 0.75 * b.strength;
      ctx.strokeStyle = rgba(PAL.goldBright, 1);
      ctx.lineWidth = 1.5 - u * 0.6;
      arcPath(r, 0, TAU, S.mitmPlane, 54);
      ctx.globalAlpha *= 0.5;
      arcPath(r * 0.82, 0.4, TAU - 0.7, S.mitmPlane, 40);
    }
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  function drawLabels() {
    const c = S.client, o = S.origin;
    const cx = S.cx, cy = S.cy;
    ctx.save();
    ctx.globalCompositeOperation = "source-over";
    ctx.textBaseline = "middle";
    const baseSize = clamp(S.w * 0.017, 9.5, 11.5);
    const drawNodeLabel = (node, text) => {
      const dx = node.x - cx, dy = node.y - cy;
      const len = Math.hypot(dx, dy) || 1;
      const ux = dx / len, uy = dy / len;
      const lx = node.x + ux * clamp(S.scale * 0.12, 12, 22);
      const ly = node.y + uy * clamp(S.scale * 0.12, 12, 22);
      ctx.textAlign = ux >= 0 ? "left" : "right";
      ctx.shadowColor = "rgba(10, 10, 8, .85)";
      ctx.shadowBlur = 5;
      setLabelFont(baseSize);
      ctx.fillStyle = rgba(PAL.ivory, 0.9);
      ctx.fillText(text, lx, ly);
      ctx.shadowBlur = 0;
    };
    drawNodeLabel(c, "CLIENT");
    drawNodeLabel(o, "ORIGIN");

    // TLS label + lock (placed on the client half of the chord)
    const u = 0.27;
    const wc = S.client3, wo = S.origin3;
    const wp = { x: wc.x + (wo.x - wc.x) * u, y: wc.y + (wo.y - wc.y) * u, z: wc.z + (wo.z - wc.z) * u };
    const pr = project(wp);
    let nx = -(o.y - c.y), ny = o.x - c.x;
    const nl = Math.hypot(nx, ny) || 1;
    nx /= nl; ny /= nl;
    if (ny < 0) { nx = -nx; ny = -ny; }
    const off = clamp(S.scale * 0.13, 13, 20);
    const tx = pr.x + nx * off, ty = pr.y + ny * off;
    ctx.textAlign = "left";
    ctx.fillStyle = "rgba(13,14,11,0.55)";
    ctx.beginPath();
    ctx.rect(tx - 9, ty - 9, baseSize * 4.4, baseSize * 1.85);
    ctx.fill();
    setLabelFont(baseSize * 0.95);
    ctx.shadowColor = "rgba(10, 10, 8, .85)";
    ctx.shadowBlur = 5;
    ctx.fillStyle = rgba(PAL.goldBright, 0.9);
    ctx.fillText("TLS", tx + 1, ty);
    ctx.shadowBlur = 0;
    // tiny padlock that opens during interception
    const open = state.lockOpen > 0.35;
    const bx = tx - 5, by = ty + 1.5;
    ctx.strokeStyle = rgba(PAL.goldBright, 0.9);
    ctx.lineWidth = 1;
    ctx.strokeRect(bx - 3, by - 2, 6, 5);
    ctx.beginPath();
    if (open) {
      ctx.arc(bx + 0.6, by - 3.2, 2.2, Math.PI, Math.PI * 1.9);
    } else {
      ctx.arc(bx, by - 2, 2.2, Math.PI, 0);
      ctx.lineTo(bx + 2.2, by - 2);
    }
    ctx.stroke();

    // MITM callout anchored to the gate
    const [ax, az, ay] = S.mitmPlane;
    const anchorA = mitmTheta + 2.15;
    const ap = project(planePoint(0.33, anchorA, ax, az, ay));
    const dx = ap.x - cx, dy = ap.y - cy;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len, uy = dy / len;
    const lx = ap.x + ux * clamp(S.scale * 0.2, 20, 34);
    const ly = ap.y + uy * clamp(S.scale * 0.2, 20, 34);
    ctx.globalAlpha = 0.55 + state.gateFlash * 0.25;
    ctx.strokeStyle = rgba(PAL.goldBright, 1);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ap.x, ap.y);
    ctx.lineTo(lx, ly);
    ctx.lineTo(lx + (ux >= 0 ? 1 : -1) * 12, ly);
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.textAlign = ux >= 0 ? "left" : "right";
    const tx2 = lx + (ux >= 0 ? 16 : -16);
    const plateW = baseSize * 8.6, plateH = baseSize * 3.2;
    const plateX = ux >= 0 ? tx2 - 7 : tx2 - plateW + 7;
    ctx.fillStyle = "rgba(13,14,11,0.56)";
    ctx.beginPath();
    ctx.rect(plateX, ly - plateH / 2 - 1, plateW, plateH);
    ctx.fill();
    ctx.strokeStyle = rgba(PAL.goldBright, 0.22 + state.gateFlash * 0.3);
    ctx.lineWidth = 0.8;
    ctx.strokeRect(plateX, ly - plateH / 2 - 1, plateW, plateH);
    ctx.shadowColor = "rgba(10, 10, 8, .9)";
    ctx.shadowBlur = 6;
    setLabelFont(baseSize * 1.05);
    ctx.fillStyle = rgba(PAL.goldBright, 0.9 + state.gateFlash * 0.1);
    ctx.fillText("MITM", tx2, ly - 5);
    setLabelFont(baseSize * 0.72);
    ctx.fillStyle = rgba(PAL.ivory, 0.82);
    ctx.fillText("INTERCEPT", tx2, ly + 8);
    ctx.shadowBlur = 0;
    ctx.restore();
  }

  function drawRipples() {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (const r of ripples) {
      const u = clamp(r.age / r.life, 0, 1);
      const e = 1 - Math.pow(1 - u, 2.5);
      const rad = 6 + e * S.scale * 0.45;
      ctx.globalAlpha = (1 - u) * (1 - u) * 0.85;
      ctx.strokeStyle = rgba(PAL.goldBright, 1);
      ctx.lineWidth = 1.3 - u * 0.6;
      ctx.beginPath();
      ctx.arc(r.x, r.y, rad, 0, TAU);
      ctx.stroke();
      ctx.globalAlpha *= 0.55;
      ctx.beginPath();
      ctx.arc(r.x, r.y, rad * 0.6, 0, TAU);
      ctx.stroke();
    }
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  /* ---------- loop ---------- */
  function startLoop() {
    if (S.running || S.reduced || !S.visible) return;
    S.running = true;
    S.last = performance.now();
    S.raf = requestAnimationFrame(frame);
  }
  function stopLoop() {
    S.running = false;
    if (S.raf) cancelAnimationFrame(S.raf);
    S.raf = 0;
  }
  function frame(now) {
    if (!S.running) return;
    const dt = clamp((now - S.last) / 1000, 0.001, 0.05);
    S.last = now;
    update(dt);
    renderScene();
    if (S.running) S.raf = requestAnimationFrame(frame);
  }

  /* ---------- interaction ---------- */
  function localPoint(e) {
    const rect = canvas.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }
  function beginDrag(e) {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    view.dragging = true;
    view.moved = 0;
    view.lastX = e.clientX; view.lastY = e.clientY;
    view.lastT = e.timeStamp;
    view.startX = e.clientX; view.startY = e.clientY;
    view.pointerId = e.pointerId;
    view.vYaw = 0; view.vPitch = 0;
    view.touchLocked = e.pointerType !== "touch";
    try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
    canvas.classList.add("is-dragging");
  }
  function moveDrag(e) {
    if (!view.dragging || e.pointerId !== view.pointerId) return;
    const dx = e.clientX - view.lastX;
    const dy = e.clientY - view.lastY;
    const totalX = e.clientX - view.startX;
    const totalY = e.clientY - view.startY;
    view.moved = Math.max(view.moved, Math.hypot(e.clientX - view.startX, e.clientY - view.startY));
    if (!view.touchLocked) {
      if (Math.abs(totalX) < 5 && Math.abs(totalY) < 5) return;
      if (Math.abs(totalX) > Math.abs(totalY) * 1.15) view.touchLocked = true;
      else return; // let vertical swipe scroll the page
    }
    const now = e.timeStamp || performance.now();
    const dts = clamp((now - view.lastT) / 1000, 0.008, 0.06);
    const ky = e.pointerType === "touch" ? 0.0085 : 0.0072;
    const kp = e.pointerType === "touch" ? 0.0045 : 0.0065;
    const dYaw = dx * ky;
    const dPitch = (e.pointerType === "touch" ? dy * kp : dy * kp);
    view.yaw += dYaw;
    view.pitch = clamp(view.pitch + dPitch, -0.05, 0.95);
    view.vYaw = clamp((dYaw / dts) * 0.55, -2.4, 2.4);
    view.vPitch = clamp((dPitch / dts) * 0.5, -1.4, 1.4);
    view.lastX = e.clientX; view.lastY = e.clientY; view.lastT = now;
    if (S.reduced) renderScene();
  }
  function endDrag(e) {
    if (!view.dragging || e.pointerId !== view.pointerId) return;
    const wasClick = view.moved < 8 && (e.type === "pointerup");
    view.dragging = false;
    view.pointerId = null;
    canvas.classList.remove("is-dragging");
    try { canvas.releasePointerCapture(e.pointerId); } catch (err) {}
    if (wasClick) {
      const pt = localPoint(e);
      interceptPulse(pt.x, pt.y);
    }
  }
  function attachEvents() {
    canvas.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "mouse") e.preventDefault();
      beginDrag(e);
    });
    canvas.addEventListener("pointermove", (e) => {
      if (view.dragging) { moveDrag(e); return; }
      if (e.pointerType === "mouse") {
        const rect = canvas.getBoundingClientRect();
        mouse.inside = true;
        mouse.nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        mouse.ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      }
    });
    canvas.addEventListener("pointerup", endDrag);
    canvas.addEventListener("pointercancel", endDrag);
    canvas.addEventListener("pointerleave", () => {
      if (!view.dragging) mouse.inside = false;
    });
    canvas.addEventListener("pointerenter", (e) => {
      if (e.pointerType === "mouse") mouse.inside = true;
    });
    canvas.addEventListener("keydown", (e) => {
      const step = e.shiftKey ? 0.3 : 0.14;
      let used = true;
      switch (e.key) {
        case "ArrowLeft": view.yaw -= step; break;
        case "ArrowRight": view.yaw += step; break;
        case "ArrowUp": view.pitch = clamp(view.pitch + 0.08, -0.05, 0.95); break;
        case "ArrowDown": view.pitch = clamp(view.pitch - 0.08, -0.05, 0.95); break;
        case " ":
        case "Enter":
          interceptPulse(S.cx, S.cy);
          break;
        default: used = false;
      }
      if (used) {
        e.preventDefault();
        if (S.reduced) renderScene();
      }
    });
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((entries) => {
        S.visible = entries[0].isIntersecting;
        if (S.visible) startLoop(); else stopLoop();
      }, { threshold: 0.08 });
      io.observe(stage);
    }
    document.addEventListener("visibilitychange", () => {
      S.visible = !document.hidden;
      if (!document.hidden) startLoop(); else stopLoop();
    });
    document.addEventListener("concord:reader", evaluateMotion);
    const mo = new MutationObserver(evaluateMotion);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-motion", "data-theme"] });
    if (reduceQuery.addEventListener) reduceQuery.addEventListener("change", evaluateMotion);
    window.addEventListener("resize", resize);
  }

  /* ---------- boot ---------- */
  buildScene();
  resize();
  if ("ResizeObserver" in window) new ResizeObserver(() => { resize(); if (S.reduced) renderScene(); }).observe(stage);
  attachEvents();
  window.addEventListener("load", resize);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (S.reduced) renderScene(); });
  S.reduced = reduceQuery.matches || document.documentElement.dataset.motion === "reduced";
  for (let i = 0; i < 5; i++) {
    packets.push({ dir: i % 2 ? -1 : 1, s: 0.12 + i * 0.17, speed: rand(0.22, 0.32), crossed: false, probe: false });
  }
  update(0.016);
  booted = true;
  renderScene();
  if (!S.reduced) startLoop();
  // debugging / verification hook
  window.__cosmosDebug = {
    state,
    view,
    get packets() { return packets.length; },
    trigger: () => interceptPulse(S.cx, S.cy),
  };
})();
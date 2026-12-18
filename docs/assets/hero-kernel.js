(function () {
  "use strict";

  var canvas = document.getElementById("kernel-scene");
  if (!canvas) return;
  var frame = canvas.closest(".hero-art");
  var ctx = canvas.getContext("2d");
  if (!frame || !ctx) return;
  var root = document.documentElement;
  var liveEl = frame.querySelector(".art-live");
  var TAU = Math.PI * 2;
  var reducedQuery = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;

  // ---------- math helpers ----------
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rand(a, b) { return a + Math.random() * (b - a); }
  function smooth(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function vadd(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function vsub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function vscale(a, k) { return [a[0] * k, a[1] * k, a[2] * k]; }
  function vlen(a) { return Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]); }
  function vnorm(a) { var l = vlen(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function vcross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function vlerp(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  function rx(p, a) { var c = Math.cos(a), s = Math.sin(a); return [p[0], p[1] * c - p[2] * s, p[1] * s + p[2] * c]; }
  function rz(p, a) { var c = Math.cos(a), s = Math.sin(a); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c, p[2]]; }
  function ry(p, a) { var c = Math.cos(a), s = Math.sin(a); return [p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c]; }
  function plane(p, tiltX, tiltZ, node) { return ry(rz(rx(p, tiltX), tiltZ), node); }
  function randomDir() {
    var z = rand(-1, 1), a = rand(0, TAU), r = Math.sqrt(Math.max(0, 1 - z * z));
    return [Math.cos(a) * r, z, Math.sin(a) * r];
  }

  // ---------- palette ----------
  function parseColor(str) {
    str = (str || "").trim();
    if (str.charAt(0) === "#") {
      if (str.length === 4) return [parseInt(str[1] + str[1], 16), parseInt(str[2] + str[2], 16), parseInt(str[3] + str[3], 16)];
      if (str.length >= 7) return [parseInt(str.slice(1, 3), 16), parseInt(str.slice(3, 5), 16), parseInt(str.slice(5, 7), 16)];
    }
    var m = str.match(/rgba?\(([^)]+)\)/);
    if (m) { var parts = m[1].split(","); return [parseFloat(parts[0]), parseFloat(parts[1]), parseFloat(parts[2])]; }
    return [166, 131, 80];
  }
  function rgba(rgb, a) { return "rgba(" + rgb[0] + "," + rgb[1] + "," + rgb[2] + "," + clamp(a, 0, 1) + ")"; }
  function makeGlow(rgb, light) {
    var c = document.createElement("canvas"); c.width = c.height = 64;
    var g = c.getContext("2d");
    var grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    var col = function (a) { return "rgba(" + rgb[0] + "," + rgb[1] + "," + rgb[2] + "," + a + ")"; };
    if (light) {
      grd.addColorStop(0, col(0.55)); grd.addColorStop(0.3, col(0.28)); grd.addColorStop(0.65, col(0.07)); grd.addColorStop(1, col(0));
    } else {
      grd.addColorStop(0, col(0.95)); grd.addColorStop(0.22, col(0.52)); grd.addColorStop(0.58, col(0.13)); grd.addColorStop(1, col(0));
    }
    g.fillStyle = grd; g.fillRect(0, 0, 64, 64);
    return c;
  }
  var palette = null;
  function readPalette() {
    var cs = getComputedStyle(root);
    var light = root.dataset.theme === "light";
    var gold = parseColor(cs.getPropertyValue("--gold") || "#a38350");
    var bright = parseColor(cs.getPropertyValue("--gold-bright") || "#c6a56e");
    var fg = parseColor(cs.getPropertyValue("--fg") || "#f1eee7");
    var muted = parseColor(cs.getPropertyValue("--muted") || "#9b9588");
    var ivory = light ? [78, 60, 38] : [246, 236, 216];
    var bg = parseColor(cs.getPropertyValue("--bg-elevated") || (light ? "#f6f3eb" : "#1e1f1b"));
    return {
      light: light, gold: gold, bright: bright, fg: fg, muted: muted, ivory: ivory, bg: bg,
      sprites: { bright: makeGlow(bright, light), ivory: makeGlow(ivory, light), gold: makeGlow(gold, light) }
    };
  }
  function drawSprite(name, x, y, size, alpha) {
    if (alpha <= 0.004 || size <= 0) return;
    var spr = palette.sprites[name] || palette.sprites.bright;
    ctx.globalAlpha = clamp(alpha, 0, 1);
    ctx.drawImage(spr, x - size, y - size, size * 2, size * 2);
    ctx.globalAlpha = 1;
  }

  // ---------- viewport ----------
  var DPR = 1, W = 0, H = 0, CX = 0, CY = 0, S = 1, TOP_IN = 70, BOT_IN = 36, compact = false;
  var FOCAL = 3.6;
  var view = { yaw: 0, pitch: 0 };
  function project(p) {
    var cy = Math.cos(view.yaw), sy = Math.sin(view.yaw);
    var x1 = p[0] * cy + p[2] * sy;
    var z1 = -p[0] * sy + p[2] * cy;
    var cp = Math.cos(view.pitch), sp = Math.sin(view.pitch);
    var y2 = p[1] * cp - z1 * sp;
    var z2 = p[1] * sp + z1 * cp;
    var sc = FOCAL / (FOCAL - z2);
    return { x: CX + x1 * sc * S, y: CY - y2 * sc * S, z: z2, scale: sc, near: clamp((z2 + 1.4) / 2.8, 0, 1) };
  }
  function resize() {
    var rect = frame.getBoundingClientRect();
    W = Math.max(1, rect.width); H = Math.max(1, rect.height);
    DPR = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR);
    canvas.style.width = W + "px"; canvas.style.height = H + "px";
    var head = frame.querySelector(".art-head");
    var foot = frame.querySelector(".art-foot");
    var topInset = 72, botInset = 40;
    if (head) topInset = head.getBoundingClientRect().bottom - rect.top + 10;
    if (foot) botInset = rect.bottom - foot.getBoundingClientRect().top + 8;
    TOP_IN = topInset; BOT_IN = botInset;
    CX = W * 0.5;
    var usable = Math.max(140, H - topInset - botInset);
    CY = topInset + usable * 0.5;
    S = Math.min(W * 0.40, usable * 0.46);
    compact = W < 500;
  }

  // ---------- camera & world ----------
  var cam = { yaw: -0.55, pitch: 0.36, velYaw: 0, velPitch: 0, last: -10 };
  var disc = { inner: 0.50, outer: 0.74, tiltX: 0.42, tiltZ: -0.22, node: 0.0, pre: 0.018 };
  var state = {
    t: 0, frames: 0, intercepts: 0, streams: [], free: [], ripples: [], flashes: [],
    pairs: [], clusters: [], dust: [], orbits: [], streamTimer: 0.25, spawnCounter: 0,
    ringPulse: 0, lastBurst: -10
  };
  function discBasis(time) {
    var node = disc.node + disc.pre * time;
    return {
      u: plane([1, 0, 0], disc.tiltX, disc.tiltZ, node),
      v: plane([0, 0, 1], disc.tiltX, disc.tiltZ, node),
      n: plane([0, 1, 0], disc.tiltX, disc.tiltZ, node)
    };
  }
  function orbitPoint(o, theta, time) {
    return plane([Math.cos(theta) * o.r, 0, Math.sin(theta) * o.r], o.tiltX, o.tiltZ, o.node + o.pre * time);
  }
  function newPair(initial) {
    var p = {
      r: rand(0.34, 1.12), angle: rand(0, TAU), speed: rand(-0.24, 0.24),
      tiltX: rand(-1.05, 1.05), tiltZ: rand(-1.05, 1.05), node: rand(0, TAU), pre: rand(-0.05, 0.05),
      sep: rand(0.018, 0.032), sepRate: rand(0.6, 1.3), sepPhase: rand(0, TAU),
      orient: rand(0, TAU), orientRate: rand(-0.6, 0.6),
      life: rand(5, 11), age: 0
    };
    if (initial) p.age = rand(0, p.life * 0.8);
    return p;
  }
  function pairCenter(p, time) {
    return plane([Math.cos(p.angle + p.speed * time) * p.r, 0, Math.sin(p.angle + p.speed * time) * p.r], p.tiltX, p.tiltZ, p.node + p.pre * time);
  }
  function clusterCenter(c, time) {
    var th = c.phase + c.speed * time;
    return plane([Math.cos(th) * c.r, 0, Math.sin(th) * c.r], c.tiltX, c.tiltZ, c.node + c.pre * time);
  }
  function clusterQuarks(c, time) {
    var center = clusterCenter(c, time);
    var out = [];
    for (var j = 0; j < 3; j++) {
      var m = c.members[j];
      var w1 = time * m.rate + m.p1;
      var w2 = time * m.rate * 1.37 + m.p2;
      var off = [
        Math.sin(w1) * 0.036 + Math.sin(w2 * 1.7) * 0.012,
        Math.cos(w1 * 1.13 + m.p2) * 0.032 + Math.sin(w2) * 0.011,
        Math.sin(w1 * 0.87 + m.p1) * 0.030 + Math.cos(w2 * 1.4) * 0.012
      ];
      out.push([center[0] + off[0], center[1] + off[1], center[2] + off[2]]);
    }
    return out;
  }
  function buildWorld() {
    state.orbits = [
      { r: 0.34, tiltX: 0.42, tiltZ: -0.22, node: 0.0, pre: 0.03, speed: 0.72, alpha: 0.34, dash: false, tone: "gold", body: { phase: 0.5, size: 2.3, tone: "bright" } },
      { r: 0.90, tiltX: 0.35, tiltZ: -0.26, node: 0.35, pre: -0.02, speed: -0.28, alpha: 0.32, dash: false, tone: "gold", body: { phase: 2.1, size: 3.0, tone: "ivory" } },
      { r: 1.07, tiltX: 0.46, tiltZ: -0.18, node: -0.25, pre: 0.015, speed: 0.19, alpha: 0.24, dash: true, tone: "gold", body: { phase: 4.2, size: 2.0, tone: "bright" } },
      { r: 0.84, tiltX: 0.98, tiltZ: 0.12, node: 1.1, pre: 0.025, speed: 0.33, alpha: 0.20, dash: false, tone: "gold", body: null }
    ];
    var clusterCount = compact ? 5 : 6;
    for (var i = 0; i < clusterCount; i++) {
      state.clusters.push({
        r: rand(0.14, 0.30), tiltX: rand(-1.2, 1.2), tiltZ: rand(-1.2, 1.2), node: rand(0, TAU), pre: rand(-0.05, 0.05),
        speed: rand(0.35, 0.62) * (Math.random() < 0.5 ? -1 : 1), phase: rand(0, TAU),
        members: [0, 1, 2].map(function () { return { p1: rand(0, TAU), p2: rand(0, TAU), rate: rand(1.1, 2.1) }; })
      });
    }
    var pairCount = compact ? 16 : 26;
    for (var j = 0; j < pairCount; j++) state.pairs.push(newPair(true));
    var dustCount = compact ? 46 : 64;
    for (var k = 0; k < dustCount; k++) {
      var dir = randomDir();
      var rad = 0.35 + Math.pow(Math.random(), 0.62) * 1.15;
      state.dust.push({
        x: dir[0] * rad, y: dir[1] * rad, z: dir[2] * rad,
        phase: rand(0, TAU), rate: rand(0.35, 1.1), size: rand(0.45, 1.25),
        tone: Math.random() < 0.3 ? "ivory" : "bright"
      });
    }
  }

  function spawnStream() {
    var maxStreams = compact ? 11 : 15;
    if (state.streams.length >= maxStreams) return;
    var b = discBasis(state.t);
    var theta = rand(0, TAU);
    var rho = rand(disc.inner + 0.05, disc.outer - 0.025);
    var C = vadd(vscale(b.u, Math.cos(theta) * rho), vscale(b.v, Math.sin(theta) * rho));
    var side = Math.random() < 0.5 ? 1 : -1;
    var dist = rand(1.02, 1.34);
    var tan = vadd(vscale(b.u, rand(-0.55, 0.55)), vscale(b.v, rand(-0.55, 0.55)));
    var start = vadd(vadd(C, vscale(b.n, side * dist)), tan);
    var speed = rand(0.38, 0.58);
    var delta = vsub(C, start);
    var crossT = vlen(delta) / speed;
    state.streams.push({
      start: start, C: C, p: start, dir: vnorm(delta), t: 0, crossT: crossT, speed: speed,
      tag: (state.spawnCounter++ % 3) === 0
    });
  }
  function intercept(s) {
    var C = s.C;
    state.intercepts += 1;
    state.ringPulse = Math.min(1.6, state.ringPulse + 0.55);
    var b = discBasis(state.t);
    for (var i = 0; i < 3; i++) {
      var ang = rand(0, TAU);
      var tan = vnorm(vadd(vscale(b.u, Math.cos(ang)), vscale(b.v, Math.sin(ang))));
      var p = vadd(C, vadd(vscale(tan, rand(-0.014, 0.014)), vscale(b.n, rand(-0.01, 0.01))));
      var inward = vnorm(vscale(p, -1));
      var vel = vadd(vscale(inward, rand(0.09, 0.16)), vscale(tan, rand(0.10, 0.20)));
      state.free.push({ p: p, prev: p.slice(), v: vel, age: 0, life: rand(1.2, 1.85), tone: i === 0 ? "ivory" : "bright", seed: rand(0, TAU) });
    }
    if (state.free.length > 150) state.free.splice(0, state.free.length - 150);
    state.ripples.push({ c: C, age: 0, life: 0.8, max: 0.15 });
    state.flashes.push({ p: C, age: 0, life: 0.55 });
  }
  function burst() {
    var b = discBasis(state.t);
    for (var k = 0; k < 2; k++) {
      var theta = rand(0, TAU), rho = rand(disc.inner + 0.05, disc.outer - 0.03);
      var C = vadd(vscale(b.u, Math.cos(theta) * rho), vscale(b.v, Math.sin(theta) * rho));
      intercept({ C: C });
    }
    var n = compact ? 4 : 6;
    for (var j = 0; j < n; j++) spawnStream();
    state.ringPulse = Math.min(1.8, state.ringPulse + 0.3);
    state.lastBurst = state.t;
  }

  function step(dt) {
    state.t += dt;
    var t = state.t;
    if (!isReduced()) {
      var idle = t - cam.last > 1.3;
      if (idle) cam.yaw += dt * 0.05;
      cam.yaw += cam.velYaw * dt;
      cam.pitch = clamp(cam.pitch + cam.velPitch * dt, -0.35, 1.1);
      var damp = Math.exp(-dt * 4.2);
      cam.velYaw *= damp; cam.velPitch *= damp;
    }
    if (state.streams.length < (compact ? 11 : 15)) {
      state.streamTimer -= dt;
      if (state.streamTimer <= 0) {
        spawnStream();
        state.streamTimer = rand(0.38, 0.78);
      }
    } else state.streamTimer = 0.2;
    for (var i = state.streams.length - 1; i >= 0; i--) {
      var s = state.streams[i];
      s.t += dt;
      if (s.t >= s.crossT) { state.streams.splice(i, 1); intercept(s); }
      else s.p = vlerp(s.start, s.C, s.t / s.crossT);
    }
    for (var j = state.free.length - 1; j >= 0; j--) {
      var q = state.free[j];
      q.prev[0] = q.p[0]; q.prev[1] = q.p[1]; q.prev[2] = q.p[2];
      q.age += dt;
      var p = q.p;
      var r = vlen(p) || 0.001;
      var inward = [-p[0] / r, -p[1] / r, -p[2] / r];
      var sw = vnorm(vcross(p, [0.12, 1, 0.28]));
      q.v[0] += (inward[0] * 0.62 + sw[0] * 0.42) * dt;
      q.v[1] += (inward[1] * 0.62 + sw[1] * 0.42) * dt;
      q.v[2] += (inward[2] * 0.62 + sw[2] * 0.42) * dt;
      var dm = Math.exp(-dt * 0.85);
      q.v[0] *= dm; q.v[1] *= dm; q.v[2] *= dm;
      q.p[0] += q.v[0] * dt; q.p[1] += q.v[1] * dt; q.p[2] += q.v[2] * dt;
      var wig = 0.05 * dt;
      q.p[0] += Math.sin(q.seed + q.age * 8.3) * wig;
      q.p[1] += Math.sin(q.seed * 1.7 + q.age * 7.1 + 1.0) * wig;
      q.p[2] += Math.cos(q.seed + q.age * 6.4) * wig;
      if (q.age >= q.life || r < 0.075) state.free.splice(j, 1);
    }
    for (var k = state.pairs.length - 1; k >= 0; k--) {
      var pr = state.pairs[k];
      pr.age += dt; pr.angle += pr.speed * dt; pr.orient += pr.orientRate * dt;
      if (pr.age >= pr.life) state.pairs[k] = newPair(false);
    }
    for (var n = state.ripples.length - 1; n >= 0; n--) {
      state.ripples[n].age += dt;
      if (state.ripples[n].age >= state.ripples[n].life) state.ripples.splice(n, 1);
    }
    for (var m = state.flashes.length - 1; m >= 0; m--) {
      state.flashes[m].age += dt;
      if (state.flashes[m].age >= state.flashes[m].life) state.flashes.splice(m, 1);
    }
    state.ringPulse *= Math.exp(-dt * 3.6);
  }

  // ---------- rendering ----------
  function traceHalf(pts, nearPass) {
    var pen = false;
    for (var i = 0; i < pts.length - 1; i++) {
      var a = pts[i], b = pts[i + 1];
      var near = (a.z + b.z) * 0.5 >= 0;
      if (near !== nearPass) { pen = false; continue; }
      if (!pen) { ctx.moveTo(a.x, a.y); pen = true; }
      ctx.lineTo(b.x, b.y);
    }
  }
  function render() {
    if (!W || !H || !palette) return;
    var time = state.t;
    var reduced = isReduced();
    var bob = reduced ? 0 : 0.035 * Math.sin(time * 0.083) + 0.022 * Math.sin(time * 0.029 + 1.2);
    view.yaw = cam.yaw;
    view.pitch = clamp(cam.pitch + bob, -0.5, 1.25);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1;
    var k = S / 265;
    var additive = palette.light ? "source-over" : "lighter";
    var b = discBasis(time);
    var u = b.u, v = b.v, n = b.n;
    var R1 = disc.outer, R0 = disc.inner, RINGS = 72;
    var rim = [];
    var i, s, ang, pt;
    for (i = 0; i <= RINGS; i++) {
      ang = (i / RINGS) * TAU;
      rim.push(project(vadd(vscale(u, Math.cos(ang) * R1), vscale(v, Math.sin(ang) * R1))));
    }
    var innerPts = [];
    for (i = 0; i <= RINGS; i++) {
      ang = (i / RINGS) * TAU;
      innerPts.push(project(vadd(vscale(u, Math.cos(ang) * R0), vscale(v, Math.sin(ang) * R0))));
    }

    // dust / stars
    for (i = 0; i < state.dust.length; i++) {
      var d = state.dust[i];
      var dp = project([d.x, d.y, d.z]);
      if (dp.x < -12 || dp.x > W + 12 || dp.y < -12 || dp.y > H + 12) continue;
      var tw = 0.55 + 0.45 * Math.sin(time * d.rate + d.phase);
      var da = (0.10 + 0.40 * dp.near) * tw * (palette.light ? 0.8 : 1);
      ctx.fillStyle = rgba(d.tone === "ivory" ? palette.ivory : palette.bright, da);
      ctx.beginPath(); ctx.arc(dp.x, dp.y, Math.max(0.4, d.size * (0.65 + 0.55 * dp.near) * k), 0, TAU); ctx.fill();
    }

    // disc fill (annulus, very faint)
    ctx.beginPath();
    for (i = 0; i < RINGS; i++) { if (i === 0) ctx.moveTo(rim[i].x, rim[i].y); else ctx.lineTo(rim[i].x, rim[i].y); }
    ctx.closePath();
    for (i = 0; i < RINGS; i++) { if (i === 0) ctx.moveTo(innerPts[i].x, innerPts[i].y); else ctx.lineTo(innerPts[i].x, innerPts[i].y); }
    ctx.closePath();
    ctx.fillStyle = rgba(palette.gold, palette.light ? 0.055 : 0.042);
    ctx.fill("evenodd");

    var ringSpecs = [
      { r: R1, w: 1.2, a: 0.62, pulse: true },
      { r: R1 - 0.035, w: 0.8, a: 0.24, pulse: false },
      { r: R0, w: 1.0, a: 0.46, pulse: false },
      { r: R0 + 0.09, w: 0.75, a: 0.16, pulse: false }
    ];
    function drawDiscRings(nearPass) {
      for (var ri = 0; ri < ringSpecs.length; ri++) {
        var spec = ringSpecs[ri];
        var pts = [];
        for (var q = 0; q <= RINGS; q++) {
          var th = (q / RINGS) * TAU;
          pts.push(project(vadd(vscale(u, Math.cos(th) * spec.r), vscale(v, Math.sin(th) * spec.r))));
        }
        ctx.beginPath(); traceHalf(pts, nearPass);
        var boost = spec.pulse ? state.ringPulse : 0;
        ctx.strokeStyle = rgba(palette.bright, Math.min(1, spec.a * (nearPass ? 1.15 : 0.68) + boost * (nearPass ? 0.28 : 0.12)));
        ctx.lineWidth = spec.w + (spec.pulse ? boost * 0.7 : 0);
        ctx.stroke();
      }
      var tickCount = 36;
      for (var ti = 0; ti < tickCount; ti++) {
        var ta = (ti / tickCount) * TAU;
        var longTick = ti % 6 === 0;
        var rA = R1, rB = R1 + (longTick ? 0.045 : 0.022);
        var A = project(vadd(vscale(u, Math.cos(ta) * rA), vscale(v, Math.sin(ta) * rA)));
        var B = project(vadd(vscale(u, Math.cos(ta) * rB), vscale(v, Math.sin(ta) * rB)));
        if (((A.z + B.z) >= 0) !== nearPass) continue;
        ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y);
        ctx.strokeStyle = rgba(palette.gold, (longTick ? 0.55 : 0.32) * (nearPass ? 1.15 : 0.65));
        ctx.lineWidth = 0.9; ctx.stroke();
      }
    }
    function drawOrbit(o, nearPass) {
      var N = 72, pts = [];
      for (var q = 0; q <= N; q++) pts.push(project(orbitPoint(o, (q / N) * TAU, time)));
      ctx.beginPath(); traceHalf(pts, nearPass);
      ctx.setLineDash(o.dash ? [2, 5] : []);
      ctx.strokeStyle = rgba(palette.gold, o.alpha * (nearPass ? 1.3 : 0.6));
      ctx.lineWidth = nearPass ? 1.1 : 0.8;
      ctx.stroke(); ctx.setLineDash([]);
    }

    // far disc rings, far orbits
    drawDiscRings(false);
    for (i = 0; i < state.orbits.length; i++) drawOrbit(state.orbits[i], false);

    function drawPass(nearPass) {
      ctx.globalCompositeOperation = additive;
      // virtual quark pairs
      for (var pi = 0; pi < state.pairs.length; pi++) {
        var pair = state.pairs[pi];
        var pc = pairCenter(pair, time);
        var pp = project(pc);
        if ((pp.z >= 0) !== nearPass) continue;
        var fade = clamp(Math.min(pair.age * 1.5, (pair.life - pair.age) * 1.5), 0, 1);
        if (fade <= 0.02) continue;
        var sep = pair.sep * (0.62 + 0.38 * Math.sin(time * pair.sepRate + pair.sepPhase));
        var oo = pair.orient + time * pair.orientRate;
        var dir = vnorm([Math.cos(oo), Math.sin(oo * 1.1), Math.sin(oo * 0.7)]);
        var pa = project(vadd(pc, vscale(dir, sep)));
        var pb = project(vsub(pc, vscale(dir, sep)));
        var a2 = 0.34 * fade * (0.4 + 0.6 * pp.near);
        var mx = (pa.x + pb.x) * 0.5, my = (pa.y + pb.y) * 0.5;
        var dxl = pb.x - pa.x, dyl = pb.y - pa.y;
        var ll = Math.sqrt(dxl * dxl + dyl * dyl) || 1;
        var bend = 5 * Math.sin(time * 2.3 + pair.sepPhase) * k;
        ctx.strokeStyle = rgba(palette.gold, a2); ctx.lineWidth = 0.8;
        ctx.beginPath(); ctx.moveTo(pa.x, pa.y);
        ctx.quadraticCurveTo(mx - (dyl / ll) * bend, my + (dxl / ll) * bend, pb.x, pb.y);
        ctx.stroke();
        drawSprite("bright", pa.x, pa.y, Math.max(3.5, 6.5 * k * pa.scale), 0.5 * fade);
        drawSprite("ivory", pb.x, pb.y, Math.max(3.5, 6.5 * k * pb.scale), 0.45 * fade);
        ctx.fillStyle = rgba(palette.bright, a2 * 1.8);
        ctx.beginPath(); ctx.arc(pa.x, pa.y, Math.max(0.8, 1.15 * k * pa.scale), 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.arc(pb.x, pb.y, Math.max(0.8, 1.15 * k * pb.scale), 0, TAU); ctx.fill();
      }

      // quark clusters around core
      for (var ci = 0; ci < state.clusters.length; ci++) {
        var cluster = state.clusters[ci];
        var cq = clusterQuarks(cluster, time);
        var cc = project(clusterCenter(cluster, time));
        if ((cc.z >= 0) !== nearPass) continue;
        var qp = [project(cq[0]), project(cq[1]), project(cq[2])];
        ctx.strokeStyle = rgba(palette.gold, 0.34 * (0.45 + 0.55 * cc.near));
        ctx.lineWidth = 0.8;
        ctx.beginPath(); ctx.moveTo(qp[0].x, qp[0].y); ctx.lineTo(qp[1].x, qp[1].y); ctx.lineTo(qp[2].x, qp[2].y); ctx.closePath(); ctx.stroke();
        for (var qi = 0; qi < 3; qi++) {
          var qpp = qp[qi];
          var tone = qi === 0 ? "ivory" : qi === 1 ? "bright" : "gold";
          drawSprite(tone, qpp.x, qpp.y, Math.max(5, 10 * k * qpp.scale), 0.72 * (0.35 + 0.65 * qpp.near));
          ctx.fillStyle = rgba(tone === "ivory" ? palette.ivory : palette.bright, 0.75 + 0.25 * qpp.near);
          ctx.beginPath(); ctx.arc(qpp.x, qpp.y, Math.max(1, 1.65 * k * qpp.scale), 0, TAU); ctx.fill();
        }
      }

      // planets on orbits
      for (var oi = 0; oi < state.orbits.length; oi++) {
        var orb = state.orbits[oi];
        if (!orb.body) continue;
        var a = orb.body.phase + time * orb.speed;
        var bp = project(orbitPoint(orb, a, time));
        if ((bp.z >= 0) !== nearPass) continue;
        var dirRight = orb.speed >= 0 ? 1 : -1;
        for (var tr = 1; tr <= 9; tr++) {
          var tp = project(orbitPoint(orb, a - dirRight * tr * 0.042, time));
          var tfa = (1 - tr / 10) * 0.34 * (0.4 + 0.6 * tp.near);
          ctx.fillStyle = rgba(orb.body.tone === "ivory" ? palette.ivory : palette.bright, tfa);
          ctx.beginPath(); ctx.arc(tp.x, tp.y, Math.max(0.5, (1.8 - tr * 0.13) * k * tp.scale), 0, TAU); ctx.fill();
        }
        drawSprite(orb.body.tone, bp.x, bp.y, Math.max(5, orb.body.size * 5.2 * k * bp.scale), 0.6);
        ctx.fillStyle = rgba(orb.body.tone === "ivory" ? palette.ivory : palette.bright, 0.95);
        ctx.beginPath(); ctx.arc(bp.x, bp.y, Math.max(1.3, orb.body.size * k * bp.scale), 0, TAU); ctx.fill();
      }

      // inbound encrypted TLS streams
      var tags = [];
      for (var si = 0; si < state.streams.length; si++) {
        var str = state.streams[si];
        var sp = project(str.p);
        if ((sp.z >= 0) !== nearPass) continue;
        var prog = str.t / str.crossT;
        var sa = clamp(str.t / 0.3, 0, 1) * (prog > 0.9 ? 1 - (prog - 0.9) * 4 : 1);
        if (sa <= 0.01) continue;
        var back = project(vsub(str.p, vscale(str.dir, 0.13)));
        ctx.strokeStyle = rgba(palette.ivory, 0.2 * sa * (0.4 + 0.6 * sp.near));
        ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(back.x, back.y); ctx.lineTo(sp.x, sp.y); ctx.stroke();
        drawSprite("ivory", sp.x, sp.y, Math.max(5, 11 * k * sp.scale), 0.72 * sa);
        ctx.strokeStyle = rgba(palette.ivory, 0.8 * sa); ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(sp.x, sp.y, Math.max(1.8, 3.0 * k * sp.scale), 0, TAU); ctx.stroke();
        ctx.fillStyle = rgba(palette.bright, 0.9 * sa);
        ctx.beginPath(); ctx.arc(sp.x, sp.y, Math.max(0.8, 1.25 * k * sp.scale), 0, TAU); ctx.fill();
        if (str.tag && tags.length < 2 && sp.y > TOP_IN + 8 && sp.y < H - BOT_IN - 8 && sp.x > 18 && sp.x < W - 64) {
          tags.push({ x: sp.x, y: sp.y, a: sa });
        }
      }

      // free quarks from intercepted TLS
      for (var fi = 0; fi < state.free.length; fi++) {
        var fq = state.free[fi];
        var fp = project(fq.p);
        if ((fp.z >= 0) !== nearPass) continue;
        var fprev = project(fq.prev);
        var rfade = clamp((vlen(fq.p) - 0.07) / 0.12, 0, 1);
        var fa = clamp(Math.min(fq.age / 0.12, 1) * (fq.life - fq.age) / 0.35, 0, 1) * (0.35 + 0.65 * rfade);
        if (fa <= 0.01) continue;
        ctx.strokeStyle = rgba(palette.bright, 0.32 * fa); ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.moveTo(fprev.x, fprev.y); ctx.lineTo(fp.x, fp.y); ctx.stroke();
        drawSprite(fq.tone, fp.x, fp.y, Math.max(4.5, 9 * k * fp.scale), 0.65 * fa);
        ctx.fillStyle = rgba(fq.tone === "ivory" ? palette.ivory : palette.bright, 0.9 * fa);
        ctx.beginPath(); ctx.arc(fp.x, fp.y, Math.max(1, 1.55 * k * fp.scale), 0, TAU); ctx.fill();
      }

      // interception ripples inside the disc plane
      for (var ri2 = 0; ri2 < state.ripples.length; ri2++) {
        var rip = state.ripples[ri2];
        var rc = project(rip.c);
        if ((rc.z >= 0) !== nearPass) continue;
        var rr = 0.02 + (rip.age / rip.life) * rip.max;
        var rp = [];
        for (var rj = 0; rj <= 32; rj++) {
          var ra = (rj / 32) * TAU;
          rp.push(project(vadd(rip.c, vadd(vscale(u, Math.cos(ra) * rr), vscale(v, Math.sin(ra) * rr)))));
        }
        ctx.beginPath();
        for (var rk = 0; rk < rp.length; rk++) { if (rk === 0) ctx.moveTo(rp[rk].x, rp[rk].y); else ctx.lineTo(rp[rk].x, rp[rk].y); }
        ctx.strokeStyle = rgba(palette.bright, Math.pow(1 - rip.age / rip.life, 1.5) * 0.8);
        ctx.lineWidth = 1.2; ctx.stroke();
      }

      // interception flashes
      for (var fl = 0; fl < state.flashes.length; fl++) {
        var flash = state.flashes[fl];
        var fproj = project(flash.p);
        if ((fproj.z >= 0) !== nearPass) continue;
        var flife = 1 - flash.age / flash.life;
        drawSprite("ivory", fproj.x, fproj.y, Math.max(8, 26 * k * fproj.scale * (0.5 + flash.age * 2)), Math.pow(flife, 2) * 0.8);
        ctx.strokeStyle = rgba(palette.bright, Math.pow(flife, 2) * 0.6); ctx.lineWidth = 1;
        var L = 10 * k * (0.4 + flash.age);
        ctx.beginPath();
        ctx.moveTo(fproj.x - L, fproj.y); ctx.lineTo(fproj.x + L, fproj.y);
        ctx.moveTo(fproj.x, fproj.y - L); ctx.lineTo(fproj.x, fproj.y + L);
        ctx.stroke();
      }
      ctx.globalCompositeOperation = "source-over";
      return tags;
    }

    var farTags = drawPass(false);

    // core sun / nucleus
    var c = project([0, 0, 0]);
    var coreBase = Math.max(5, 0.125 * S * c.scale) * (1 + 0.018 * Math.sin(time * 1.4));
    ctx.globalCompositeOperation = additive;
    drawSprite("bright", c.x, c.y, coreBase * 6.5, 0.22 + Math.min(0.14, state.ringPulse * 0.1));
    drawSprite("gold", c.x, c.y, coreBase * 11, 0.12);
    ctx.globalCompositeOperation = "source-over";
    var grad = ctx.createRadialGradient(c.x - coreBase * 0.32, c.y - coreBase * 0.35, coreBase * 0.04, c.x, c.y, coreBase * 1.25);
    if (palette.light) {
      grad.addColorStop(0, "rgba(255,250,238,0.92)");
      grad.addColorStop(0.32, "rgba(190,152,93,0.82)");
      grad.addColorStop(0.68, "rgba(137,106,59,0.5)");
      grad.addColorStop(1, "rgba(137,106,59,0)");
    } else {
      grad.addColorStop(0, "rgba(252,245,229,0.98)");
      grad.addColorStop(0.28, "rgba(226,194,139,0.95)");
      grad.addColorStop(0.62, "rgba(163,131,80,0.72)");
      grad.addColorStop(1, "rgba(163,131,80,0)");
    }
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.arc(c.x, c.y, coreBase * 1.25, 0, TAU); ctx.fill();
    ctx.strokeStyle = rgba(palette.bright, 0.22); ctx.lineWidth = 0.8;
    ctx.beginPath(); ctx.arc(c.x, c.y, coreBase * 1.85, 0, TAU); ctx.stroke();

    // near rings and orbits
    drawDiscRings(true);
    for (i = 0; i < state.orbits.length; i++) drawOrbit(state.orbits[i], true);
    var nearTags = drawPass(true);

    // ---- overlay labels ----
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
    var anchor = rim[0];
    for (i = 1; i < rim.length; i++) if (rim[i].x > anchor.x) anchor = rim[i];
    var msize = Math.max(9, Math.round(10 * k));
    var ssize = Math.max(8, Math.round(9.5 * k));
    var mainFont = "500 " + msize + "px \"DM Mono\", ui-monospace, monospace";
    var subFont = "italic " + ssize + "px \"Playfair Display\", Georgia, serif";
    ctx.font = mainFont;
    if ("letterSpacing" in ctx) ctx.letterSpacing = "1.4px";
    var wMain = ctx.measureText("MITM").width;
    if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
    ctx.font = subFont;
    var wSub = ctx.measureText("tls intercept").width;
    var labelW = Math.max(wMain, wSub) + 6;
    var lx = anchor.x + 11, align = "left";
    if (lx + labelW > W - 10) { align = "right"; lx = Math.max(anchor.x - 11, labelW + 10); }
    var ly = clamp(anchor.y - 2, TOP_IN + 8, H - BOT_IN - 8);
    ctx.strokeStyle = rgba(palette.bright, 0.65); ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(anchor.x + (align === "left" ? 3 : -3), anchor.y); ctx.lineTo(anchor.x + (align === "left" ? 9 : -9), anchor.y); ctx.stroke();
    ctx.textBaseline = "middle"; ctx.textAlign = align;
    ctx.font = mainFont;
    if ("letterSpacing" in ctx) ctx.letterSpacing = "1.4px";
    ctx.lineJoin = "round";
    ctx.lineWidth = 3.2;
    ctx.fillStyle = rgba(palette.bright, 0.95);
    ctx.strokeStyle = rgba(palette.bg, 0.82);
    ctx.strokeText("MITM", lx, ly);
    ctx.fillText("MITM", lx, ly);
    if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
    ctx.font = subFont;
    ctx.fillStyle = rgba(palette.muted, 0.9);
    var sy = ly + Math.max(11, 12 * k);
    ctx.strokeText("tls intercept", lx, sy);
    ctx.fillText("tls intercept", lx, sy);

    // TLS stream tags
    var allTags = farTags.concat(nearTags);
    ctx.font = "500 " + Math.max(8, Math.round(8.8 * k)) + "px \"DM Mono\", ui-monospace, monospace";
    ctx.textAlign = "left"; ctx.textBaseline = "middle";
    if ("letterSpacing" in ctx) ctx.letterSpacing = "1px";
    ctx.lineWidth = 2.6;
    for (i = 0; i < allTags.length; i++) {
      ctx.fillStyle = rgba(palette.bright, 0.78 * allTags[i].a);
      ctx.strokeStyle = rgba(palette.bg, 0.8 * allTags[i].a);
      ctx.strokeText("TLS", allTags[i].x + 8, allTags[i].y - 8);
      ctx.fillText("TLS", allTags[i].x + 8, allTags[i].y - 8);
    }
    if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";

    // live dot status driven by simulation, not CSS loops
    if (liveEl) {
      var pulse = 0.55 + 0.3 * Math.sin(time * 1.9 + Math.sin(time * 0.41) * 1.7) + Math.min(0.4, state.ringPulse * 0.5);
      liveEl.style.setProperty("--live", clamp(pulse, 0.2, 1).toFixed(3));
    }
  }

  // ---------- loop & lifecycle ----------
  var rafId = 0, lastTs = 0, visible = true;
  function isReduced() {
    return !!(reducedQuery && reducedQuery.matches) || root.dataset.motion === "reduced" || root.dataset.motionEffective === "off";
  }
  function schedule() { if (!rafId) rafId = requestAnimationFrame(tick); }
  function tick(ts) {
    rafId = 0;
    if (!W) resize();
    if (!lastTs) lastTs = ts;
    var dt = Math.min(0.05, Math.max(0, (ts - lastTs) / 1000));
    lastTs = ts;
    if (!isReduced() && !document.hidden && visible) {
      step(dt);
      render();
      state.frames++;
      schedule();
    } else {
      render();
    }
  }

  // ---------- interactions ----------
  var drag = null;
  function pointerDown(e) {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    drag = {
      id: e.pointerId, lastX: e.clientX, lastY: e.clientY, lastT: performance.now(), t0: performance.now(),
      moved: 0, touch: e.pointerType === "touch", vx: 0, vy: 0
    };
    cam.last = state.t;
    try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
    canvas.style.cursor = "grabbing";
    if (e.pointerType === "mouse") e.preventDefault();
  }
  function pointerMove(e) {
    if (!drag || e.pointerId !== drag.id) return;
    var dx = e.clientX - drag.lastX, dy = e.clientY - drag.lastY;
    drag.lastX = e.clientX; drag.lastY = e.clientY;
    drag.moved += Math.abs(dx) + Math.abs(dy);
    if (dx === 0 && dy === 0) return;
    var now = performance.now();
    var dtime = Math.max(0.008, (now - drag.lastT) / 1000);
    drag.lastT = now;
    cam.yaw -= dx * 0.0062;
    if (!drag.touch) cam.pitch = clamp(cam.pitch + dy * 0.0055, -0.35, 1.12);
    drag.vx = -dx * 0.0062 / dtime;
    drag.vy = drag.touch ? 0 : dy * 0.0055 / dtime;
    cam.last = state.t;
    if (e.pointerType === "mouse") e.preventDefault();
    if (isReduced()) render(); else schedule();
  }
  function pointerUp(e) {
    if (!drag || e.pointerId !== drag.id) return;
    var d = drag; drag = null;
    canvas.style.cursor = "grab";
    try { canvas.releasePointerCapture(e.pointerId); } catch (err) {}
    cam.last = state.t;
    cam.velYaw = clamp(d.vx, -2.2, 2.2);
    cam.velPitch = d.touch ? 0 : clamp(d.vy, -1.2, 1.2);
    var elapsed = performance.now() - d.t0;
    if (d.moved < 9 && elapsed < 450) {
      cam.velYaw = 0; cam.velPitch = 0;
      burst();
    }
    if (isReduced()) render(); else schedule();
  }
  function pointerCancel(e) {
    if (!drag || e.pointerId !== drag.id) return;
    drag = null;
    canvas.style.cursor = "grab";
  }
  canvas.addEventListener("pointerdown", pointerDown);
  canvas.addEventListener("pointermove", pointerMove);
  canvas.addEventListener("pointerup", pointerUp);
  canvas.addEventListener("pointercancel", pointerCancel);
  canvas.addEventListener("lostpointercapture", function () { drag = null; canvas.style.cursor = "grab"; });
  canvas.addEventListener("keydown", function (e) {
    var handled = true;
    if (e.key === "ArrowLeft") cam.yaw += 0.16;
    else if (e.key === "ArrowRight") cam.yaw -= 0.16;
    else if (e.key === "ArrowUp") cam.pitch = clamp(cam.pitch - 0.1, -0.35, 1.1);
    else if (e.key === "ArrowDown") cam.pitch = clamp(cam.pitch + 0.1, -0.35, 1.1);
    else if (e.key === " " || e.key === "Enter") burst();
    else handled = false;
    if (!handled) return;
    e.preventDefault();
    cam.last = state.t;
    if (isReduced()) render(); else schedule();
  });

  // ---------- init ----------
  palette = readPalette();
  buildWorld();
  var pre = 0;
  while (pre < 185) { step(0.016); pre++; }
  cam.yaw = -0.55; cam.pitch = 0.36; cam.velYaw = 0; cam.velPitch = 0; cam.last = -10; state.lastBurst = -10;
  resize();
  render();
  state.frames = 1;
  canvas.dataset.ready = "true";
  if (!isReduced()) schedule();

  if (window.ResizeObserver) {
    var ro = new ResizeObserver(function () { resize(); render(); if (!isReduced()) schedule(); });
    ro.observe(frame);
  } else window.addEventListener("resize", function () { resize(); render(); });
  if (window.IntersectionObserver) {
    var io = new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      if (visible) { lastTs = 0; if (!isReduced()) schedule(); }
    }, { threshold: 0.04 });
    io.observe(frame);
  }
  document.addEventListener("visibilitychange", function () {
    if (!document.hidden) { lastTs = 0; if (!isReduced()) schedule(); }
  });
  if (window.MutationObserver) {
    new MutationObserver(function () {
      palette = readPalette();
      lastTs = 0;
      if (isReduced()) render(); else schedule();
    }).observe(root, { attributes: true, attributeFilter: ["data-theme", "data-motion", "data-motion-effective", "class", "style"] });
  }
  if (reducedQuery) {
    var onReducedChange = function () { lastTs = 0; if (isReduced()) render(); else schedule(); };
    if (reducedQuery.addEventListener) reducedQuery.addEventListener("change", onReducedChange);
    else if (reducedQuery.addListener) reducedQuery.addListener(onReducedChange);
  }
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () { resize(); render(); });
  }
  window.__kernelHero = {
    getState: function () {
      return {
        frames: state.frames, intercepts: state.intercepts, streams: state.streams.length, free: state.free.length,
        yaw: cam.yaw, pitch: cam.pitch, reduced: isReduced(), width: W, height: H
      };
    },
    burst: burst,
    resize: function () { resize(); render(); }
  };
})();

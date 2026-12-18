(function () {
  "use strict";
  var canvas = document.getElementById("scene");
  if (!canvas) return;
  var frame = canvas.closest(".hero-art");
  var ctx = canvas.getContext("2d");
  if (!frame || !ctx) return;
  var root = document.documentElement;
  var liveEl = frame.querySelector(".art-live");
  var TAU = Math.PI * 2;
  var reducedQuery = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;

  // ---------- math ----------
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rand(a, b) { return a + Math.random() * (b - a); }
  function smooth(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function mix(a, b, t) { return a + (b - a) * t; }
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
  function plane(p, tx, tz, node) { return ry(rz(rx(p, tx), tz), node); }
  function randomDir() {
    var z = rand(-1, 1), a = rand(0, TAU), r = Math.sqrt(Math.max(0, 1 - z * z));
    return [Math.cos(a) * r, z, Math.sin(a) * r];
  }
  function randTangent(n) {
    var v = randomDir(), d = vadd(v, vscale(n, -v[0] * n[0] - v[1] * n[1] - v[2] * n[2]));
    if (vlen(d) < 0.05) d = vcross(n, [1, 0, 0]);
    if (vlen(d) < 0.05) d = vcross(n, [0, 0, 1]);
    return vnorm(d);
  }
  function basis(tx, tz, node) {
    var u = plane([1, 0, 0], tx, tz, node), v = plane([0, 1, 0], tx, tz, node), w = plane([0, 0, 1], tx, tz, node);
    return { u: u, v: v, w: w, pt: function (x, y, z) { return [u[0] * x + v[0] * y + w[0] * z, u[1] * x + v[1] * y + w[1] * z, u[2] * x + v[2] * y + w[2] * z]; } };
  }
  function bez(a, b, c, t) {
    var q = 1 - t;
    return [q * q * a[0] + 2 * q * t * b[0] + t * t * c[0], q * q * a[1] + 2 * q * t * b[1] + t * t * c[1], q * q * a[2] + 2 * q * t * b[2] + t * t * c[2]];
  }
  function bez3(a, b, c, d, t) {
    var q = 1 - t;
    return [q * q * q * a[0] + 3 * q * q * t * b[0] + 3 * q * t * t * c[0] + t * t * t * d[0],
      q * q * q * a[1] + 3 * q * q * t * b[1] + 3 * q * t * t * c[1] + t * t * t * d[1],
      q * q * q * a[2] + 3 * q * q * t * b[2] + 3 * q * t * t * c[2] + t * t * t * d[2]];
  }

  // ---------- versions ----------
  var VERSIONS = {
    m1: { name: "Orrery", tag: "m1 / orrery", labelShift: 0, zoom0: 1.1, yaw0: -0.55, pitch0: 0.36, solid: 1, particles: 0.22, coreSolid: 1, coreQuark: 0.38, flareParticles: 0, flareThin: 0.15, ticks: 0.35, orbitAlpha: 1 },
    m2: { name: "Quark Corona", tag: "m2 / quark", labelShift: 0.14, zoom0: 1.22, yaw0: -0.82, pitch0: 0.3, solid: 0.18, particles: 1, coreSolid: 0.35, coreQuark: 1, flareParticles: 1, flareThin: 0, ticks: 0, orbitAlpha: 0.45 },
    m3: { name: "Astral Plate", tag: "m3 / plate", labelShift: -0.12, zoom0: 1.04, yaw0: -0.3, pitch0: 0.42, solid: 1, particles: 0.08, coreSolid: 1, coreQuark: 0.2, flareParticles: 0, flareThin: 1, ticks: 1, orbitAlpha: 1 },
    m4: { name: "Hybrid", tag: "m4 / hybrid", labelShift: 0.02, zoom0: 1.12, yaw0: -0.62, pitch0: 0.34, solid: 0.85, particles: 0.7, coreSolid: 0.9, coreQuark: 0.8, flareParticles: 0.65, flareThin: 0.35, ticks: 0.65, orbitAlpha: 0.9 }
  };
  var VER = frame.dataset.version || "m1";
  var mode = VERSIONS[VER] || VERSIONS.m1;

  var SUN_R = 0.19;
  var SYSTEMS = [
    { key: "dns", name: "DNS", sub: "resolve", r: 0.4, tx: 0.36, tz: -0.18, node: 0.25, pre: 0.015, speed: 0.56, phase: 0.4 },
    { key: "sniff", name: "SNIFF", sub: "inspect", r: 0.55, tx: 0.43, tz: -0.12, node: 1.15, pre: -0.012, speed: 0.42, phase: 2.1 },
    { key: "mitm", name: "MITM", sub: "intercept", r: 0.7, tx: 0.39, tz: -0.22, node: 2.0, pre: 0.018, speed: 0.33, phase: 3.0 },
    { key: "rules", name: "RULES", sub: "dispatch", r: 0.86, tx: 0.44, tz: -0.15, node: -0.65, pre: 0.01, speed: 0.27, phase: 4.2 },
    { key: "script", name: "SCRIPT", sub: "execute", r: 1.02, tx: 0.37, tz: -0.25, node: 0.95, pre: -0.008, speed: 0.22, phase: 5.1 }
  ];
  var INBOUND = [
    { key: "listener", name: "LISTENER", tone: "ivory" },
    { key: "port", name: "PORT", tone: "bright" },
    { key: "tun", name: "TUN", tone: "gold" },
    { key: "mesh", name: "MESH", tone: "ivory" }
  ];
  var FLARES = [
    { key: "hysteria2", name: "HYSTERIA2", sub: "eruption", life: 3.7, tone: "bright" },
    { key: "naive", name: "NAIVE", sub: "corona", life: 5.8, tone: "gold" },
    { key: "wireguard", name: "WIREGUARD", sub: "prominence", life: 6.6, tone: "gold" },
    { key: "direct", name: "DIRECT", sub: "needle", life: 2.9, tone: "bright" }
  ];
  var MITM_T = [1.2, 2.0, 2.8, 3.8], MITM_END = 5.5;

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
    if (light) { grd.addColorStop(0, col(0.55)); grd.addColorStop(0.3, col(0.28)); grd.addColorStop(0.65, col(0.07)); grd.addColorStop(1, col(0)); }
    else { grd.addColorStop(0, col(0.95)); grd.addColorStop(0.22, col(0.52)); grd.addColorStop(0.58, col(0.13)); grd.addColorStop(1, col(0)); }
    g.fillStyle = grd; g.fillRect(0, 0, 64, 64);
    return c;
  }
  var palette = null;
  function readPalette() {
    var cs = getComputedStyle(root);
    var light = root.dataset.theme === "light";
    var bright = parseColor(cs.getPropertyValue("--gold-bright") || "#c6a56e");
    var gold = parseColor(cs.getPropertyValue("--gold") || "#a38350");
    var muted = parseColor(cs.getPropertyValue("--muted") || "#9b9588");
    var fg = parseColor(cs.getPropertyValue("--fg") || "#f1eee7");
    var bg = parseColor(cs.getPropertyValue("--bg-elevated") || (light ? "#f6f3eb" : "#1e1f1b"));
    return {
      light: light, gold: gold, bright: bright, muted: muted, fg: fg, bg: bg,
      ivory: light ? [82, 63, 40] : [246, 236, 216],
      sprites: { bright: makeGlow(bright, light), ivory: makeGlow(light ? [82, 63, 40] : [246, 236, 216], light), gold: makeGlow(gold, light) }
    };
  }
  function toneRGB(tone) { return palette[tone] || palette.bright; }
  function sprite(tone, x, y, size, alpha) {
    if (alpha <= 0.004 || size <= 0) return;
    var spr = palette.sprites[tone] || palette.sprites.bright;
    ctx.globalAlpha = clamp(alpha, 0, 1);
    ctx.drawImage(spr, x - size, y - size, size * 2, size * 2);
    ctx.globalAlpha = 1;
  }

  // ---------- viewport / projection ----------
  var W = 0, H = 0, DPR = 1, CX = 0, CY = 0, S = 1, TOP_IN = 70, BOT_IN = 36, sm = false;
  var FOCAL = 3.6;
  var view = { yaw: 0, pitch: 0, zoom: 1 };
  var ST = 1, LAB = 1, FINE = 0, LOWQ = 0, K = 1;
  function project(p) {
    var cy = Math.cos(view.yaw), sy = Math.sin(view.yaw);
    var x1 = p[0] * cy + p[2] * sy;
    var z1 = -p[0] * sy + p[2] * cy;
    var cp = Math.cos(view.pitch), sp = Math.sin(view.pitch);
    var y2 = p[1] * cp - z1 * sp;
    var z2 = p[1] * sp + z1 * cp;
    var sc = FOCAL / (FOCAL - z2);
    var u = S * view.zoom * sc;
    return { x: CX + x1 * u, y: CY - y2 * u, z: z2, scale: sc, u: u, near: clamp((z2 + 1.5) / 3, 0, 1) };
  }
  function resize() {
    var rect = frame.getBoundingClientRect();
    W = Math.max(1, rect.width); H = Math.max(1, rect.height);
    DPR = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR);
    canvas.style.width = W + "px"; canvas.style.height = H + "px";
    var head = frame.querySelector(".art-head"), foot = frame.querySelector(".art-foot");
    var top = 72, bot = 40;
    if (head) top = head.getBoundingClientRect().bottom - rect.top + 10;
    if (foot) bot = rect.bottom - foot.getBoundingClientRect().top + 8;
    TOP_IN = top; BOT_IN = bot;
    CX = W * 0.5;
    var usable = Math.max(140, H - top - bot);
    CY = top + usable * 0.5;
    S = Math.min(W * 0.36, usable * 0.43);
    sm = W < 500;
  }

  // ---------- world ----------
  var cam = { yaw: mode.yaw0, pitch: mode.pitch0, velYaw: 0, velPitch: 0, zoom: mode.zoom0, zoomTarget: mode.zoom0, last: -10 };
  var state = {
    t: 0, frames: 0, inbounds: [], flares: [], events: [], pairs: [], clusters: [], dust: [], orbits: [],
    inTimer: 0.4, inCursor: 0, captured: [0, 0, 0, 0], corePulse: 0,
    flareTimer: 0.5, flareCursor: 0, eventTimer: 1.0, lastEventTap: -10
  };
  function sysFrame(s, t) {
    var b = basis(s.tx, s.tz, s.node + s.pre * t);
    var a = s.phase + s.speed * t;
    var rr = s.r * (1 + 0.014 * Math.sin(t * 0.33 + s.phase * 2));
    return { b: b, c: b.pt(Math.cos(a) * rr, 0, Math.sin(a) * rr), rr: rr };
  }
  function mitmFrame(t) { return sysFrame(SYSTEMS[2], t); }
  function newPair(init) {
    var p = {
      r: rand(0.3, 1.15), angle: rand(0, TAU), speed: rand(-0.2, 0.2),
      tx: rand(-1.05, 1.05), tz: rand(-1.05, 1.05), node: rand(0, TAU), pre: rand(-0.04, 0.04),
      sep: rand(0.016, 0.028), sepRate: rand(0.6, 1.3), sepPhase: rand(0, TAU),
      orient: rand(0, TAU), orientRate: rand(-0.5, 0.5), life: rand(5, 10), age: 0
    };
    if (init) p.age = rand(0, p.life * 0.8);
    return p;
  }
  function buildWorld() {
    var pairCount = sm ? 15 : 22;
    for (var i = 0; i < pairCount; i++) state.pairs.push(newPair(true));
    var cl = 6;
    for (var j = 0; j < cl; j++) {
      state.clusters.push({
        r: rand(0.1, 0.24), tx: rand(-1.2, 1.2), tz: rand(-1.2, 1.2), node: rand(0, TAU), pre: rand(-0.05, 0.05),
        speed: rand(0.35, 0.7) * (Math.random() < 0.5 ? -1 : 1), phase: rand(0, TAU),
        members: [0, 1, 2].map(function () { return { p1: rand(0, TAU), p2: rand(0, TAU), rate: rand(1.3, 2.3) }; })
      });
    }
    var dustCount = sm ? 42 : 58;
    for (var k = 0; k < dustCount; k++) {
      var d = randomDir(), rad = 0.35 + Math.pow(Math.random(), 0.62) * 1.15;
      state.dust.push({ x: d[0] * rad, y: d[1] * rad, z: d[2] * rad, phase: rand(0, TAU), rate: rand(0.35, 1.1), size: rand(0.45, 1.2), tone: Math.random() < 0.3 ? "ivory" : "bright" });
    }
    state.sea = [];
    var seaCount = sm ? 24 : 32;
    for (var ti = 0; ti < seaCount; ti++) {
      state.sea.push({
        rad: Math.sqrt(rand(0.03, 1.0)), ang: rand(0, TAU), speed: rand(0.05, 0.28) * (Math.random() < 0.5 ? -1 : 1),
        squash: rand(0.4, 0.85), rot: rand(0, TAU), ph: rand(0, TAU), rate: rand(0.7, 1.5),
        size: rand(0.018, 0.032), tone: Math.random() < 0.5 ? "bright" : "ivory"
      });
    }
    state.seaDots = [];
    var sdCount = sm ? 46 : 72;
    for (var sd = 0; sd < sdCount; sd++) {
      state.seaDots.push({
        rad: Math.sqrt(rand(0.02, 1.05)), ang: rand(0, TAU), speed: rand(0.03, 0.22) * (Math.random() < 0.5 ? -1 : 1),
        squash: rand(0.3, 0.95), rot: rand(0, TAU), size: rand(0.5, 1.3),
        tone: Math.random() < 0.35 ? "ivory" : "gold", tw: rand(0.4, 1)
      });
    }
  }
  function spawnInbound(type, r0) {
    if (state.inbounds.length >= (sm ? 9 : 13)) return;
    var dir = randomDir();
    var rr = r0 || rand(1.2, 1.44);
    var p = vscale(dir, rr);
    var tan = vnorm(vcross([0, 1, 0], dir));
    if (vlen(tan) < 0.1) tan = randTangent(dir);
    var v = vadd(vscale(tan, rand(0.1, 0.18)), vscale(dir, -rand(0.03, 0.08)));
    state.inbounds.push({ p: p, v: v, type: type, age: 0, trail: [p.slice()], seed: rand(0, TAU) });
  }
  function spawnFlare(type) {
    var n = randomDir();
    var tang = randTangent(n);
    var bin = vcross(n, tang);
    state.flares.push({
      type: type, age: 0, life: FLARES[type].life, n: n, tang: tang, bin: bin,
      anchor: vscale(n, SUN_R * 0.95), seed: rand(0, TAU), spin: rand(0.5, 1.2) * (Math.random() < 0.5 ? -1 : 1)
    });
  }
  function spawnEvent(age) {
    state.events.push({ age: typeof age === "number" ? age : 0, seed: rand(0, TAU), side: Math.random() < 0.5 ? 1 : -1 });
    if (state.events.length > 4) state.events.shift();
  }
  function triggerMitm() {
    if (state.t - state.lastEventTap < 0.18) return;
    state.lastEventTap = state.t;
    if (isReduced()) spawnEvent(MITM_T[1] + 0.35);
    else spawnEvent(0);
    cam.last = state.t;
  }
  function pairCenter(p, t) { return plane([Math.cos(p.angle + p.speed * t) * p.r, 0, Math.sin(p.angle + p.speed * t) * p.r], p.tx, p.tz, p.node + p.pre * t); }
  function clusterQuarks(c, t) {
    var center = plane([Math.cos(c.phase + c.speed * t) * c.r, 0, Math.sin(c.phase + c.speed * t) * c.r], c.tx, c.tz, c.node + c.pre * t);
    var out = [];
    for (var j = 0; j < 3; j++) {
      var m = c.members[j], w1 = t * m.rate + m.p1, w2 = t * m.rate * 1.37 + m.p2;
      out.push([center[0] + Math.sin(w1) * 0.032 + Math.sin(w2 * 1.7) * 0.011,
        center[1] + Math.cos(w1 * 1.13 + m.p2) * 0.028 + Math.sin(w2) * 0.01,
        center[2] + Math.sin(w1 * 0.87 + m.p1) * 0.027 + Math.cos(w2 * 1.4) * 0.011, center]);
    }
    return out;
  }
  function step(dt) {
    state.t += dt;
    var t = state.t;
    if (!isReduced()) {
      if (t - cam.last > 1.3) cam.yaw += dt * 0.042;
      cam.yaw += cam.velYaw * dt;
      cam.pitch = clamp(cam.pitch + cam.velPitch * dt, -0.35, 1.1);
      var damp = Math.exp(-dt * 4.2);
      cam.velYaw *= damp; cam.velPitch *= damp;
    }
    cam.zoom += (cam.zoomTarget - cam.zoom) * (1 - Math.exp(-dt * 13));
    state.corePulse *= Math.exp(-dt * 3.2);

    // inbound gravity streams
    state.inTimer -= dt;
    if (state.inTimer <= 0 && state.inbounds.length < (sm ? 9 : 13)) {
      spawnInbound((state.inCursor++) % 4);
      state.inTimer = rand(0.85, 1.55);
    }
    for (var i = state.inbounds.length - 1; i >= 0; i--) {
      var ib = state.inbounds[i];
      var rr = vlen(ib.p) || 0.001;
      var mu = 0.22;
      var a = vscale(ib.p, -mu / (rr * rr * rr));
      ib.v = vadd(ib.v, vscale(a, dt));
      ib.p = vadd(ib.p, vscale(ib.v, dt));
      ib.age += dt;
      ib.trail.push(ib.p.slice());
      if (ib.trail.length > 20) ib.trail.shift();
      if (rr < SUN_R * 0.9) {
        state.captured[ib.type] += 1;
        state.corePulse = Math.min(1.4, state.corePulse + 0.45);
        state.inbounds.splice(i, 1);
      }
    }

    // outbound flares
    state.flareTimer -= dt;
    if (state.flareTimer <= 0 && state.flares.length < (sm ? 4 : 6)) {
      spawnFlare((state.flareCursor++) % 4);
      state.flareTimer = rand(1.0, 1.8);
    }
    for (var fi = state.flares.length - 1; fi >= 0; fi--) {
      state.flares[fi].age += dt;
      if (state.flares[fi].age >= state.flares[fi].life) state.flares.splice(fi, 1);
    }

    // MITM events
    state.eventTimer -= dt;
    if (state.eventTimer <= 0) {
      spawnEvent(0);
      state.eventTimer = rand(3.6, 6.4);
    }
    for (var ei = state.events.length - 1; ei >= 0; ei--) {
      state.events[ei].age += dt;
      if (state.events[ei].age >= MITM_END) state.events.splice(ei, 1);
    }

    // mid-field quark pairs
    for (var pi = state.pairs.length - 1; pi >= 0; pi--) {
      var pr = state.pairs[pi];
      pr.age += dt; pr.angle += pr.speed * dt; pr.orient += pr.orientRate * dt;
      if (pr.age >= pr.life) state.pairs[pi] = newPair(false);
    }
  }

  // ---------- drawing helpers ----------
  function worldLine(points, tone, alpha, width, dash) {
    if (alpha <= 0.004 || points.length < 2) return;
    ctx.beginPath();
    for (var i = 0; i < points.length; i++) {
      var q = project(points[i]);
      if (i === 0) ctx.moveTo(q.x, q.y); else ctx.lineTo(q.x, q.y);
    }
    ctx.strokeStyle = rgba(toneRGB(tone), alpha);
    ctx.lineWidth = width;
    if (dash) ctx.setLineDash(dash);
    ctx.stroke();
    if (dash) ctx.setLineDash([]);
  }
  function localLine(c, b, pts, tone, alpha, width, dash) {
    var w = [];
    for (var i = 0; i < pts.length; i++) { var q = b.pt(pts[i][0], pts[i][1], pts[i][2]); w.push([c[0] + q[0], c[1] + q[1], c[2] + q[2]]); }
    worldLine(w, tone, alpha, width, dash);
  }
  function label(str, x, y, tone, alpha, size, opts) {
    if (alpha <= 0.025) return;
    opts = opts || {};
    ctx.font = opts.font || ("500 " + Math.round(size) + "px \"DM Mono\", ui-monospace, monospace");
    ctx.textAlign = opts.align || "left";
    ctx.textBaseline = opts.base || "middle";
    if ("letterSpacing" in ctx) ctx.letterSpacing = (opts.ls == null ? 1.3 : opts.ls) + "px";
    ctx.lineJoin = "round";
    ctx.lineWidth = opts.halo == null ? 3 : opts.halo;
    ctx.fillStyle = rgba(toneRGB(tone), alpha);
    ctx.strokeStyle = rgba(palette.bg, Math.min(0.86, alpha * 0.9));
    ctx.strokeText(str, x, y);
    ctx.fillText(str, x, y);
    if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
  }
  function inSafe(x, y, pad) { pad = pad || 12; return x > pad && x < W - pad && y > TOP_IN + 4 && y < H - BOT_IN - 4; }
  function safePos(x, y) { return { x: clamp(x, 14, W - 14), y: clamp(y, TOP_IN + 14, H - BOT_IN - 14) }; }

  // ---------- zoom detail ----------
  function updateDetail() {
    var z = cam.zoom;
    ST = smooth((z - 0.78) / 0.34);
    LAB = smooth((z - (0.98 + mode.labelShift)) / 0.22);
    FINE = smooth((z - (1.02 + mode.labelShift)) / 0.3);
    LOWQ = 1 - smooth((z - 0.68) / 0.3);
    K = S * view.zoom / 265;
  }

  // ---------- orbit rings ----------
  function drawOrbits(nearPass) {
    if (ST <= 0.02) return;
    var N = 64;
    for (var si = 0; si < SYSTEMS.length; si++) {
      var s = SYSTEMS[si];
      var b = basis(s.tx, s.tz, s.node + s.pre * state.t);
      var pts = [];
      for (var k = 0; k <= N; k++) {
        var th = (k / N) * TAU;
        var w = b.pt(Math.cos(th) * s.r, 0, Math.sin(th) * s.r);
        pts.push(project(w));
      }
      // split path by camera depth, keep both closed halves connected
      ctx.beginPath();
      var pen = false;
      for (var k2 = 0; k2 < N; k2++) {
        var p1 = pts[k2], p2 = pts[k2 + 1];
        if (((p1.z + p2.z) * 0.5 >= 0) !== nearPass) { pen = false; continue; }
        if (!pen) { ctx.moveTo(p1.x, p1.y); pen = true; }
        ctx.lineTo(p2.x, p2.y);
      }
      var dash = (VER === "m2") ? [1, 5] : null;
      if (dash) ctx.setLineDash(dash);
      ctx.strokeStyle = rgba(palette.gold, mode.orbitAlpha * ST * (nearPass ? 0.34 : 0.16));
      ctx.lineWidth = nearPass ? 1 : 0.7;
      ctx.stroke();
      if (dash) ctx.setLineDash([]);
      // plate ticks
      if (mode.ticks > 0.1 && FINE > 0.12) {
        var steps = 24;
        ctx.beginPath();
        for (var ti = 0; ti < steps; ti++) {
          var ta = (ti / steps) * TAU;
          var long = ti % 4 === 0;
          var r2 = s.r + (long ? 0.022 : 0.011);
          var a1 = b.pt(Math.cos(ta) * s.r, 0, Math.sin(ta) * s.r);
          var a2 = b.pt(Math.cos(ta) * r2, 0, Math.sin(ta) * r2);
          var q1 = project(a1), q2 = project(a2);
          if (((q1.z + q2.z) * 0.5 >= 0) !== nearPass) continue;
          ctx.moveTo(q1.x, q1.y); ctx.lineTo(q2.x, q2.y);
        }
        ctx.strokeStyle = rgba(palette.gold, 0.32 * FINE * mode.ticks * (nearPass ? 1 : 0.55));
        ctx.lineWidth = 0.8; ctx.stroke();
      }
    }
  }

  // ---------- systems ----------
  function ringLocal(b, r, planeKind, steps, spin) {
    var out = [], cs = Math.cos(spin || 0), sn = Math.sin(spin || 0);
    for (var i = 0; i <= steps; i++) {
      var a = (i / steps) * TAU, co = Math.cos(a) * r, si = Math.sin(a) * r;
      var x = co, y = 0, z = si;
      if (planeKind === 1) { y = si; z = 0; }
      else if (planeKind === 2) { x = 0; y = si; z = co; }
      else { var xr = x * cs - z * sn; z = x * sn + z * cs; x = xr; }
      out.push([x, y, z]);
    }
    return out;
  }
  function drawSystems(nearPass, t) {
    var mitmPulse = 0;
    for (var e = 0; e < state.events.length; e++) {
      var ea = state.events[e].age;
      if (ea > MITM_T[0] - 0.15 && ea < MITM_T[3] + 0.2) mitmPulse = Math.max(mitmPulse, 0.7 + 0.3 * Math.sin(t * 8));
    }
    for (var i = 0; i < SYSTEMS.length; i++) {
      var s = SYSTEMS[i], f = sysFrame(s, t), cp = project(f.c);
      if (((cp.z >= 0) !== nearPass)) continue;
      var nearA = 0.55 + 0.45 * cp.near;
      var c = f.c, b = f.b;
      // planet body glow + quarks
      sprite("bright", cp.x, cp.y, Math.max(4.5, 0.04 * cp.u * 1.5), 0.5 * nearA);
      var cr = Math.max(1.3, 0.013 * cp.u);
      ctx.fillStyle = rgba(toneRGB(s.key === "mitm" ? "bright" : "ivory"), 0.92 * nearA);
      ctx.beginPath(); ctx.arc(cp.x, cp.y, cr, 0, TAU); ctx.fill();
      for (var qd = 0; qd < 3; qd++) {
        var qa = t * (1.3 + qd * 0.37) + qd * 2.1 + s.phase;
        var qx = cp.x + Math.cos(qa) * cr * 3.4, qy = cp.y + Math.sin(qa * 1.21) * cr * 2.8;
        ctx.fillStyle = rgba(toneRGB(qd === 1 ? "gold" : "ivory"), (0.22 + 0.5 * LOWQ) * nearA);
        ctx.beginPath(); ctx.arc(qx, qy, Math.max(0.7, cr * 0.52), 0, TAU); ctx.fill();
      }
      if (ST <= 0.02) continue;
      var sa = ST * nearA;
      var lineK = 0.22 + 0.78 * mode.solid;
      var beadK = 0.16 + 0.84 * mode.particles;
      var lw = (mode.solid > 0.5 ? 1 : 0.72);
      var fa = FINE * nearA;
      if (s.key === "dns") {
        var rA = 0.088, rB = 0.07, rC = 0.058;
        localLine(c, b, ringLocal(b, rA, 0, 26, 0), "gold", 0.55 * sa * lineK, lw);
        localLine(c, b, ringLocal(b, rB, 1, 22, 0), "gold", 0.42 * sa * lineK, lw * 0.9);
        localLine(c, b, ringLocal(b, rC, 2, 20, 0), "ivory", 0.5 * sa * lineK, lw * 0.9);
        var aA = t * 1.25 + 0.4, aB = -t * 1.7 + 1.2, aC = t * 0.95 + 2.7;
        var sA = [Math.cos(aA) * rA, 0, Math.sin(aA) * rA];
        var sB = [Math.cos(aB) * rB, Math.sin(aB) * rB, 0];
        var sC = [0, Math.cos(aC) * rC, Math.sin(aC) * rC];
        localLine(c, b, [sA, sB], "bright", 0.2 * sa + 0.35 * sa * (0.5 + 0.5 * Math.sin(t * 1.9 + Math.sin(t * 0.43) * 2)), 0.9);
        localLine(c, b, [sB, sC], "ivory", 0.24 * sa, 0.8);
        var spPts = [sA, sB, sC];
        for (var dpi = 0; dpi < 3; dpi++) {
          var dw = b.pt(spPts[dpi][0], spPts[dpi][1], spPts[dpi][2]);
          var dp = project([c[0] + dw[0], c[1] + dw[1], c[2] + dw[2]]);
          var dsz = Math.max(3.5, 0.014 * dp.u * 1.6);
          if (beadK > 0.15) sprite("ivory", dp.x, dp.y, dsz * (0.8 + 0.5 * beadK), 0.5 * sa * nearA);
          ctx.fillStyle = rgba(toneRGB("ivory"), 0.9 * sa * (0.55 + 0.45 * beadK));
          ctx.beginPath(); ctx.arc(dp.x, dp.y, Math.max(1, 0.008 * dp.u), 0, TAU); ctx.fill();
        }
        if (fa > 0.1 && mode.ticks > 0.2) {
          for (var ti = 0; ti < 8; ti++) {
            var ta = (ti / 8) * TAU;
            localLine(c, b, [[Math.cos(ta) * rA, 0, Math.sin(ta) * rA], [Math.cos(ta) * (rA + 0.012), 0, Math.sin(ta) * (rA + 0.012)]], "gold", 0.45 * fa * mode.ticks, 0.8);
          }
        }
      } else if (s.key === "sniff") {
        var R = 0.072;
        var vtx = [[R, 0, 0], [-R, 0, 0], [0, R, 0], [0, -R, 0], [0, 0, R], [0, 0, -R]];
        var edges = [[0, 2], [0, 3], [0, 4], [0, 5], [1, 2], [1, 3], [1, 4], [1, 5], [2, 4], [2, 5], [3, 4], [3, 5]];
        for (var ed = 0; ed < edges.length; ed++) localLine(c, b, [vtx[edges[ed][0]], vtx[edges[ed][1]]], ed % 2 ? "gold" : "ivory", 0.42 * sa * lineK, 0.9 * lw);
        for (var vv = 0; vv < 6; vv++) {
          if (beadK < 0.1) break;
          var vw = b.pt(vtx[vv][0], vtx[vv][1], vtx[vv][2]);
          var vp = project([c[0] + vw[0], c[1] + vw[1], c[2] + vw[2]]);
          sprite(vv % 2 ? "gold" : "ivory", vp.x, vp.y, Math.max(3, 0.011 * vp.u), 0.42 * sa * beadK);
          ctx.fillStyle = rgba(toneRGB(vv % 2 ? "gold" : "ivory"), 0.7 * sa * (0.4 + 0.6 * beadK));
          ctx.beginPath(); ctx.arc(vp.x, vp.y, Math.max(0.8, 0.006 * vp.u), 0, TAU); ctx.fill();
        }
        var ba = t * 0.72 + 0.3;
        var len = 0.19;
        var b1 = [Math.cos(ba) * len, 0.035 + Math.sin(t * 0.7) * 0.015, Math.sin(ba) * len];
        var b2 = [Math.cos(ba + 0.2) * len, -0.03 + Math.sin(t * 0.9 + 1) * 0.015, Math.sin(ba + 0.2) * len];
        localLine(c, b, [[0, 0, 0], b1], "bright", 0.55 * sa, 1.05);
        localLine(c, b, [[0, 0, 0], b2], "ivory", 0.45 * sa, 0.95);
        var sw1 = b.pt(b1[0], b1[1], b1[2]), sw2 = b.pt(b2[0], b2[1], b2[2]);
        var rp1 = project([c[0] + sw1[0], c[1] + sw1[1], c[2] + sw1[2]]);
        var rp2 = project([c[0] + sw2[0], c[1] + sw2[1], c[2] + sw2[2]]);
        sprite("bright", rp1.x, rp1.y, Math.max(3.5, 0.013 * rp1.u), 0.55 * sa);
        sprite("ivory", rp2.x, rp2.y, Math.max(3.2, 0.011 * rp2.u), 0.45 * sa);
        if (fa > 0.12) localLine(c, b, [[Math.cos(ba + 0.1) * R, 0, Math.sin(ba + 0.1) * R], [Math.cos(ba + 0.1) * (R + 0.05), 0, Math.sin(ba + 0.1) * (R + 0.05)]], "gold", 0.4 * fa, 0.8);
      } else if (s.key === "mitm") {
        var pulse = mitmPulse;
        var spin = t * 0.18;
        var gap = 0.2;
        for (var rr2 = 0; rr2 < 2; rr2++) {
          var rad = rr2 === 0 ? 0.125 : 0.102;
          var arc1 = [], arc2 = [];
          for (var ak = 0; ak <= 20; ak++) {
            var aa = gap + (Math.PI - 2 * gap) * (ak / 20);
            var aa2 = Math.PI + gap + (Math.PI - 2 * gap) * (ak / 20);
            arc1.push([Math.cos(aa + spin) * rad, 0, Math.sin(aa + spin) * rad]);
            arc2.push([Math.cos(aa2 + spin) * rad, 0, Math.sin(aa2 + spin) * rad]);
          }
          var ringA = 0.62 * sa * lineK * (rr2 === 0 ? 1 : 0.6) * (0.8 + 0.4 * pulse);
          localLine(c, b, arc1, rr2 === 0 ? "bright" : "gold", ringA, (rr2 === 0 ? 1.25 : 0.9) * lw);
          localLine(c, b, arc2, rr2 === 0 ? "bright" : "gold", ringA, (rr2 === 0 ? 1.25 : 0.9) * lw);
          if (beadK > 0.15) {
            for (var bj = 0; bj < 4; bj++) {
              var baa = spin + (bj / 4) * TAU + (rr2 ? 0.4 : 0);
              var bw = b.pt(Math.cos(baa) * rad, 0, Math.sin(baa) * rad);
              var bp = project([c[0] + bw[0], c[1] + bw[1], c[2] + bw[2]]);
              sprite(bj % 2 ? "gold" : "bright", bp.x, bp.y, Math.max(2.8, 0.01 * bp.u), 0.4 * sa * beadK);
            }
          }
        }
        // certificate seal (diamond + keyhole)
        var seal = [[0, 0.062, 0], [0.048, 0, 0], [0, -0.062, 0], [-0.048, 0, 0]];
        localLine(c, b, [seal[0], seal[1], seal[2], seal[3], seal[0]], "ivory", (0.55 + 0.3 * pulse) * sa * lineK, 1.0 * lw);
        var spw = b.pt(0, 0, 0);
        ctx.strokeStyle = rgba(toneRGB("bright"), (0.55 + 0.35 * pulse) * sa); ctx.lineWidth = 1.1;
        var kq = project([c[0] + spw[0], c[1] + spw[1], c[2] + spw[2]]);
        ctx.beginPath(); ctx.arc(kq.x, kq.y - 0.01 * kq.u, Math.max(1, 0.01 * kq.u), 0, TAU); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(kq.x, kq.y); ctx.lineTo(kq.x, kq.y + 0.022 * kq.u); ctx.stroke();
        if (pulse > 0.25) {
          var pr2 = project([c[0], c[1], c[2]]);
          sprite("bright", pr2.x, pr2.y, Math.max(6, 0.085 * pr2.u), 0.32 * pulse);
        }
        if (fa > 0.1 && mode.ticks > 0.25) {
          for (var mt = 0; mt < 10; mt++) {
            var ma = (mt / 10) * TAU + spin;
            localLine(c, b, [[Math.cos(ma) * 0.125, 0, Math.sin(ma) * 0.125], [Math.cos(ma) * 0.142, 0, Math.sin(ma) * 0.142]], "gold", 0.4 * fa * mode.ticks, 0.8);
          }
        }
      } else if (s.key === "rules") {
        var rr3 = 0.1, segs = 12;
        for (var sg = 0; sg < segs; sg++) {
          var a0 = (sg / segs) * TAU + 0.035, a1 = ((sg + 1) / segs) * TAU - 0.035;
          localLine(c, b, [[Math.cos(a0) * rr3, 0, Math.sin(a0) * rr3], [Math.cos((a0 + a1) / 2) * rr3, 0, Math.sin((a0 + a1) / 2) * rr3], [Math.cos(a1) * rr3, 0, Math.sin(a1) * rr3]], sg % 3 === 0 ? "bright" : "gold", (0.42 + (sg % 3 === 0 ? 0.2 : 0)) * sa * lineK, lw);
        }
        var na = t * 1.05 + 0.5;
        localLine(c, b, [[0, 0, 0], [Math.cos(na) * 0.086, 0, Math.sin(na) * 0.086]], "bright", 0.7 * sa * lineK, 1.2 * lw);
        var nw = b.pt(Math.cos(na) * 0.086, 0, Math.sin(na) * 0.086);
        var np = project([c[0] + nw[0], c[1] + nw[1], c[2] + nw[2]]);
        sprite("bright", np.x, np.y, Math.max(3.5, 0.013 * np.u), 0.55 * sa);
        for (var br = -1; br <= 1; br++) {
          var bAng = na + br * 0.52, ptsB = [];
          for (var bk = 0; bk <= 7; bk++) {
            var bs = bk / 7, brr = 0.11 + bs * 0.085;
            var ba2 = bAng + Math.sin(bs * Math.PI) * 0.12 * br;
            ptsB.push([Math.cos(ba2) * brr, 0, Math.sin(ba2) * brr]);
          }
          localLine(c, b, ptsB, "gold", 0.38 * sa * lineK, 0.8 * lw);
          var endp = ptsB[7], ew = b.pt(endp[0], endp[1], endp[2]);
          var ep = project([c[0] + ew[0], c[1] + ew[1], c[2] + ew[2]]);
          if (beadK > 0.15) sprite(br === 0 ? "bright" : "gold", ep.x, ep.y, Math.max(3, 0.011 * ep.u), 0.42 * sa * beadK);
        }
        if (fa > 0.1 && mode.ticks > 0.25) {
          for (var rt = 0; rt < 16; rt++) {
            var ra = (rt / 16) * TAU;
            localLine(c, b, [[Math.cos(ra) * 0.1, 0, Math.sin(ra) * 0.1], [Math.cos(ra) * 0.115, 0, Math.sin(ra) * 0.115]], "gold", 0.4 * fa * mode.ticks, 0.8);
          }
        }
      } else if (s.key === "script") {
        var len2 = 0.11, hrad = 0.046, turns = 1.45;
        var strandA = [], strandB = [], rungs = [];
        for (var hk = 0; hk <= 22; hk++) {
          var hs = hk / 22, hy = (hs - 0.5) * 2 * len2;
          var ha = hs * TAU * turns + t * 0.95;
          strandA.push([Math.cos(ha) * hrad, hy, Math.sin(ha) * hrad]);
          strandB.push([-Math.cos(ha) * hrad, hy, -Math.sin(ha) * hrad]);
          if (hk % 3 === 0) rungs.push([[Math.cos(ha) * hrad, hy, Math.sin(ha) * hrad], [-Math.cos(ha) * hrad, hy, -Math.sin(ha) * hrad]]);
        }
        localLine(c, b, strandA, "bright", 0.55 * sa * lineK, 1.0 * lw);
        localLine(c, b, strandB, "gold", 0.5 * sa * lineK, 0.95 * lw);
        for (var rg = 0; rg < rungs.length; rg++) localLine(c, b, rungs[rg], "ivory", 0.25 * sa * (0.4 + 0.6 * beadK), 0.75 * lw);
        var tokA = 0.5 + 0.42 * Math.sin(t * 0.8 + 0.5), tokB = 0.5 + 0.42 * Math.sin(t * 0.63 + 2.1);
        var tpts = [strandA[Math.round(tokA * 22)], strandA[Math.round(tokB * 22)]];
        for (var tk = 0; tk < 2; tk++) {
          var tw = b.pt(tpts[tk][0], tpts[tk][1], tpts[tk][2]);
          var tp = project([c[0] + tw[0], c[1] + tw[1], c[2] + tw[2]]);
          sprite(tk ? "ivory" : "bright", tp.x, tp.y, Math.max(3.5, 0.013 * tp.u), 0.55 * sa);
          ctx.fillStyle = rgba(toneRGB(tk ? "ivory" : "bright"), 0.9 * sa);
          ctx.beginPath(); ctx.arc(tp.x, tp.y, Math.max(0.9, 0.007 * tp.u), 0, TAU); ctx.fill();
        }
      }
    }
  }

  // ---------- quark field ----------
  function drawPairs(nearPass, t) {
    var boost = 0.5 + 0.55 * LOWQ + 0.35 * mode.coreQuark;
    for (var i = 0; i < state.pairs.length; i++) {
      var p = state.pairs[i];
      var pc = pairCenter(p, t), pp = project(pc);
      if ((pp.z >= 0) !== nearPass) continue;
      var fade = clamp(Math.min(p.age * 1.5, (p.life - p.age) * 1.5), 0, 1);
      if (fade <= 0.02) continue;
      var sep = p.sep * (0.62 + 0.38 * Math.sin(t * p.sepRate + p.sepPhase));
      var oo = p.orient + t * p.orientRate;
      var dir = vnorm([Math.cos(oo), Math.sin(oo * 1.1), Math.sin(oo * 0.7)]);
      var pa = project(vadd(pc, vscale(dir, sep))), pb = project(vsub(pc, vscale(dir, sep)));
      var a = 0.3 * fade * (0.35 + 0.65 * pp.near) * boost;
      var mx = (pa.x + pb.x) * 0.5, my = (pa.y + pb.y) * 0.5;
      var dx = pb.x - pa.x, dy = pb.y - pa.y, ll = Math.sqrt(dx * dx + dy * dy) || 1;
      var bend = 4.5 * Math.sin(t * 2.3 + p.sepPhase) * K;
      ctx.strokeStyle = rgba(toneRGB("gold"), a); ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.moveTo(pa.x, pa.y); ctx.quadraticCurveTo(mx - (dy / ll) * bend, my + (dx / ll) * bend, pb.x, pb.y); ctx.stroke();
      sprite("bright", pa.x, pa.y, Math.max(3.3, 6.2 * K * pa.scale), 0.46 * fade * boost);
      sprite("ivory", pb.x, pb.y, Math.max(3.3, 6.2 * K * pb.scale), 0.42 * fade * boost);
      ctx.fillStyle = rgba(toneRGB("bright"), Math.min(1, a * 1.7));
      ctx.beginPath(); ctx.arc(pa.x, pa.y, Math.max(0.8, 1.05 * K * pa.scale), 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.arc(pb.x, pb.y, Math.max(0.8, 1.05 * K * pb.scale), 0, TAU); ctx.fill();
    }
  }
  function drawClusters(t) {
    var boost = clamp(0.35 + 0.55 * LOWQ + 0.45 * mode.coreQuark, 0, 1.25);
    for (var i = 0; i < state.clusters.length; i++) {
      var c = state.clusters[i], qs = clusterQuarks(c, t), center = qs[0][3];
      var cp = project(center);
      var qp = [project(qs[0]), project(qs[1]), project(qs[2])];
      var a = (0.38 + 0.62 * cp.near) * boost;
      ctx.strokeStyle = rgba(toneRGB("gold"), 0.3 * a);
      ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.moveTo(qp[0].x, qp[0].y); ctx.lineTo(qp[1].x, qp[1].y); ctx.lineTo(qp[2].x, qp[2].y); ctx.closePath(); ctx.stroke();
      for (var q = 0; q < 3; q++) {
        var tone = q === 0 ? "ivory" : q === 1 ? "bright" : "gold";
        var size = Math.max(3.8, (0.014 + 0.006 * LOWQ) * qp[q].u);
        sprite(tone, qp[q].x, qp[q].y, size * 1.5, 0.65 * a);
        ctx.fillStyle = rgba(toneRGB(tone), Math.min(1, 0.85 * a + 0.1));
        ctx.beginPath(); ctx.arc(qp[q].x, qp[q].y, Math.max(0.9, 0.0065 * qp[q].u), 0, TAU); ctx.fill();
      }
    }
  }
  function drawQuarkSea(t) {
    if (LOWQ <= 0.04) return;
    var a0 = clamp((LOWQ - 0.1) / 0.55, 0, 1);
    var R = Math.min(W, H) * 0.43;
    var yawOff = cam.yaw * 0.4;
    for (var i = 0; i < state.seaDots.length; i++) {
      var d = state.seaDots[i];
      var a = d.ang + t * d.speed + yawOff * 0.7;
      var x = Math.cos(a) * d.rad * R, y = Math.sin(a) * d.rad * R * d.squash;
      var rx = x * Math.cos(d.rot) - y * Math.sin(d.rot), ry = x * Math.sin(d.rot) + y * Math.cos(d.rot);
      var tw = 0.55 + 0.45 * Math.sin(t * d.tw + d.ang);
      ctx.fillStyle = rgba(toneRGB(d.tone), a0 * (0.14 + 0.3 * d.rad) * tw);
      ctx.beginPath(); ctx.arc(CX + rx, CY + ry, Math.max(0.5, d.size * 0.9 * K), 0, TAU); ctx.fill();
    }
    for (var k = 0; k < state.sea.length; k++) {
      var tr = state.sea[k];
      var ang = tr.ang + t * tr.speed + yawOff;
      var bx = Math.cos(ang) * tr.rad * R, by = Math.sin(ang) * tr.rad * R * tr.squash;
      var cx2 = CX + bx * Math.cos(tr.rot) - by * Math.sin(tr.rot);
      var cy2 = CY + bx * Math.sin(tr.rot) + by * Math.cos(tr.rot);
      var sep = tr.size * R * (0.85 + 0.25 * Math.sin(t * 0.7 + tr.ph));
      var pts = [], al = a0 * (0.35 + 0.5 * tr.rad) * (0.75 + 0.25 * Math.sin(t * tr.rate + tr.ph));
      for (var j = 0; j < 3; j++) {
        var ma = t * tr.rate + j * TAU / 3 + tr.ph;
        pts.push([cx2 + Math.cos(ma) * sep, cy2 + Math.sin(ma * 1.08) * sep * 0.82]);
      }
      ctx.strokeStyle = rgba(toneRGB("gold"), 0.3 * al); ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); ctx.lineTo(pts[1][0], pts[1][1]); ctx.lineTo(pts[2][0], pts[2][1]); ctx.closePath(); ctx.stroke();
      for (var q = 0; q < 3; q++) {
        var tone = q === 0 ? "ivory" : q === 1 ? "bright" : "gold";
        sprite(tone, pts[q][0], pts[q][1], Math.max(2.6, sep * 0.85), 0.55 * al);
        ctx.fillStyle = rgba(toneRGB(tone), Math.min(1, al * 1.2));
        ctx.beginPath(); ctx.arc(pts[q][0], pts[q][1], Math.max(0.8, sep * 0.2), 0, TAU); ctx.fill();
      }
    }
  }
  function drawCore(t) {
    var c = project([0, 0, 0]);
    var R = SUN_R * c.u;
    var pulse = state.corePulse;
    ctx.globalCompositeOperation = palette.light ? "source-over" : "lighter";
    sprite("bright", c.x, c.y, Math.max(12, R * 6.2), 0.16 + 0.06 * pulse + 0.05 * LOWQ);
    sprite("gold", c.x, c.y, Math.max(20, R * 10.5), 0.09 + 0.03 * LOWQ);
    ctx.globalCompositeOperation = "source-over";
    var solid = clamp(mode.coreSolid * (1 - 0.72 * LOWQ), 0, 1);
    if (solid > 0.02) {
      var g = ctx.createRadialGradient(c.x - R * 0.32, c.y - R * 0.36, R * 0.04, c.x, c.y, R * 1.25);
      if (palette.light) {
        g.addColorStop(0, "rgba(255,250,238," + (0.9 * solid) + ")");
        g.addColorStop(0.32, "rgba(190,152,93," + (0.82 * solid) + ")");
        g.addColorStop(0.68, "rgba(137,106,59," + (0.5 * solid) + ")");
        g.addColorStop(1, "rgba(137,106,59,0)");
      } else {
        g.addColorStop(0, "rgba(252,245,229," + (0.98 * solid) + ")");
        g.addColorStop(0.28, "rgba(226,194,139," + (0.95 * solid) + ")");
        g.addColorStop(0.62, "rgba(163,131,80," + (0.72 * solid) + ")");
        g.addColorStop(1, "rgba(163,131,80,0)");
      }
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(c.x, c.y, R * 1.25, 0, TAU); ctx.fill();
    }
    // plate core rings + ticks
    if (mode.ticks > 0.2 && FINE > 0.05) {
      var ra = FINE * mode.ticks * 0.6;
      for (var i = 0; i < 3; i++) {
        var rr = R * (1.35 + i * 0.18);
        ctx.strokeStyle = rgba(toneRGB(i === 0 ? "bright" : "gold"), ra * (i === 0 ? 0.55 : 0.3));
        ctx.lineWidth = 0.8;
        ctx.beginPath(); ctx.arc(c.x, c.y, rr, 0, TAU); ctx.stroke();
      }
      for (var k = 0; k < 24; k++) {
        var a = (k / 24) * TAU + t * 0.06;
        var r1 = R * 1.35, r2 = R * (k % 4 === 0 ? 1.52 : 1.44);
        ctx.strokeStyle = rgba(toneRGB("gold"), ra * 0.45); ctx.lineWidth = 0.8;
        ctx.beginPath(); ctx.moveTo(c.x + Math.cos(a) * r1, c.y + Math.sin(a) * r1); ctx.lineTo(c.x + Math.cos(a) * r2, c.y + Math.sin(a) * r2); ctx.stroke();
      }
    }
    drawClusters(t);
  }

  // ---------- inbound ----------
  function drawInboundGlyph(ib, hp, pp, t) {
    var ang = Math.atan2(hp.y - pp.y, hp.x - pp.x);
    var g = Math.max(4.5, 0.042 * hp.u);
    var tone = INBOUND[ib.type].tone;
    sprite(tone, hp.x, hp.y, g * 2.4, 0.55);
    ctx.strokeStyle = rgba(toneRGB(tone), 0.88); ctx.lineWidth = 1.1;
    ctx.fillStyle = rgba(toneRGB("bright"), 0.95);
    ctx.save();
    ctx.translate(hp.x, hp.y);
    if (ib.type === 0) {
      // LISTENER: fan of three listening sensors
      for (var i = -1; i <= 1; i++) {
        var a = ang + i * 0.55;
        var x = Math.cos(a) * g * 0.8, y = Math.sin(a) * g * 0.8;
        ctx.beginPath(); ctx.arc(x, y, Math.max(1, g * 0.22), 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.moveTo(Math.cos(a) * g * 0.25, Math.sin(a) * g * 0.25); ctx.lineTo(x, y); ctx.stroke();
      }
      ctx.beginPath(); ctx.arc(0, 0, g * 0.36, 0, TAU); ctx.stroke();
    } else if (ib.type === 1) {
      // PORT: square aperture
      ctx.rotate(ang + Math.PI / 4);
      var s2 = g * 0.62;
      ctx.beginPath(); ctx.rect(-s2, -s2, s2 * 2, s2 * 2); ctx.stroke();
      ctx.rotate(-(ang + Math.PI / 4));
      ctx.beginPath(); ctx.arc(0, 0, g * 0.24, 0, TAU); ctx.fill();
    } else if (ib.type === 2) {
      // TUN: capsule
      ctx.rotate(ang);
      ctx.beginPath(); ctx.ellipse(0, 0, g * 1.05, g * 0.46, 0, 0, TAU); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-g * 0.55, 0); ctx.lineTo(g * 0.55, 0); ctx.stroke();
      ctx.rotate(-ang);
      ctx.beginPath(); ctx.arc(0, 0, g * 0.2, 0, TAU); ctx.fill();
    } else {
      // MESH: tiny tetrahedron
      ctx.rotate(ang);
      var pts = [[g * 0.7, 0], [-g * 0.5, g * 0.55], [-g * 0.5, -g * 0.55], [0, 0]];
      ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); ctx.lineTo(pts[1][0], pts[1][1]); ctx.lineTo(pts[2][0], pts[2][1]); ctx.closePath(); ctx.stroke();
      for (var j = 0; j < 3; j++) { ctx.beginPath(); ctx.arc(pts[j][0], pts[j][1], Math.max(0.9, g * 0.17), 0, TAU); ctx.fill(); }
      ctx.beginPath(); ctx.moveTo(pts[3][0], pts[3][1]); ctx.lineTo(pts[0][0], pts[0][1]); ctx.moveTo(pts[3][0], pts[3][1]); ctx.lineTo(pts[1][0], pts[1][1]); ctx.stroke();
    }
    ctx.restore();
  }
  function drawInbounds(nearPass, t) {
    for (var i = 0; i < state.inbounds.length; i++) {
      var ib = state.inbounds[i];
      var hp = project(ib.p);
      if ((hp.z >= 0) !== nearPass) continue;
      var tone = INBOUND[ib.type].tone;
      // trail
      var tr = ib.trail;
      if (tr.length > 1) {
        ctx.beginPath();
        for (var k = 0; k < tr.length; k++) {
          var q = project(tr[k]);
          if (k === 0) ctx.moveTo(q.x, q.y); else ctx.lineTo(q.x, q.y);
        }
        ctx.strokeStyle = rgba(toneRGB(tone), 0.26 * (0.4 + 0.6 * hp.near));
        ctx.lineWidth = 1.1; ctx.stroke();
        for (var d = Math.max(0, tr.length - 6); d < tr.length; d++) {
          var q2 = project(tr[d]);
          ctx.fillStyle = rgba(toneRGB(tone), 0.18 * ((d - tr.length + 6) / 6) * (0.4 + 0.6 * hp.near));
          ctx.beginPath(); ctx.arc(q2.x, q2.y, Math.max(0.7, 1.15 * K * q2.scale), 0, TAU); ctx.fill();
        }
      }
      var back = project(vsub(ib.p, vscale(vnorm(ib.v), 0.06)));
      drawInboundGlyph(ib, hp, back, t);
    }
  }

  // ---------- flares ----------
  function drawFlareCurve(pts, tone, alpha, width) {
    if (alpha <= 0.004) return;
    var lineK = (1 - 0.55 * mode.flareParticles) * (0.12 + 0.88 * ST);
    var partK = Math.max(mode.flareParticles, (1 - ST) * 0.95);
    var lineW = width * (mode.flareThin > 0.5 ? 0.72 : 1.25);
    if (lineK > 0.08) {
      ctx.beginPath();
      var last = null;
      for (var i = 0; i < pts.length; i++) {
        last = project(pts[i]);
        if (i === 0) ctx.moveTo(last.x, last.y); else ctx.lineTo(last.x, last.y);
      }
      ctx.strokeStyle = rgba(toneRGB(tone), alpha * lineK);
      ctx.lineWidth = lineW;
      ctx.stroke();
      if (mode.flareThin > 0.5 && FINE > 0.2) {
        ctx.strokeStyle = rgba(toneRGB("ivory"), alpha * 0.3 * FINE);
        ctx.lineWidth = 0.7; ctx.stroke();
      }
    }
    if (partK > 0.1) {
      for (var j = 2; j < pts.length; j += 2) {
        var q = project(pts[j]);
        var d = j / (pts.length - 1);
        var sz = Math.max(2.2, (0.007 + 0.006 * d) * q.u);
        sprite(tone, q.x, q.y, sz * 1.8, alpha * partK * (0.25 + 0.6 * d));
        ctx.fillStyle = rgba(toneRGB(tone), Math.min(1, alpha * partK * 0.9));
        ctx.beginPath(); ctx.arc(q.x, q.y, Math.max(0.7, 0.0045 * q.u), 0, TAU); ctx.fill();
      }
    }
  }
  function flareGeom(f, t) {
    var age = f.age, life = f.life;
    var a = smooth(age / 0.45) * (1 - smooth((age - (life - 1.15)) / 1.15));
    if (a <= 0.012) return null;
    var prog = smooth(Math.min(1, age / (f.type === 0 ? 0.85 : f.type === 3 ? 0.32 : 1.15)));
    var n = f.n, tg = f.tang, bn = f.bin, an = f.anchor;
    var curves = [];
    var tip = null;
    if (f.type === 0) {
      var L0 = 0.6 * prog;
      for (var j = 0; j < 3; j++) {
        var pts = [];
        for (var i = 0; i <= 16; i++) {
          var s = i / 16;
          var p = vadd(vadd(an, vscale(n, L0 * s)), vadd(vscale(tg, 0.12 * s * s),
            vscale(bn, Math.sin(s * 5 - t * 2.6 + f.seed + j * 1.7) * (0.032 - 0.012 * j) * s)));
          pts.push(p);
        }
        curves.push({ pts: pts, tone: j === 1 ? "bright" : j === 0 ? "ivory" : "gold", alpha: (j === 1 ? 0.85 : 0.55) * a, width: j === 1 ? 1.4 : 1 });
        if (j === 1) tip = pts[16];
      }
    } else if (f.type === 1) {
      var L1 = 0.92 * prog;
      for (var side = -1; side <= 1; side += 2) {
        var pts2 = [];
        for (var k = 0; k <= 18; k++) {
          var s2 = k / 18;
          var p2 = vadd(vadd(an, vscale(n, L1 * s2)), vadd(vscale(bn, side * (0.028 + 0.03 * s2) + Math.sin(s2 * 2.4 - t * 0.9 + f.seed) * 0.016 * s2), vscale(tg, Math.sin(s2 * 1.7 + t * 0.4 + f.seed) * 0.03 * s2)));
          pts2.push(p2);
        }
        curves.push({ pts: pts2, tone: "gold", alpha: 0.55 * a, width: 1.05 });
        var flow = (t * 0.32 + (side > 0 ? 0.5 : 0) + f.seed * 0.1) % 1;
        if (flow < 1) {
          var fp = pts2[Math.min(18, Math.round(flow * 18))];
          curves.push({ pts: [fp], tone: "ivory", alpha: 0.75 * a, width: 0, dot: true });
        }
        if (side > 0) tip = pts2[18];
      }
    } else if (f.type === 2) {
      var n2 = vnorm(vadd(n, vadd(vscale(tg, 0.55), vscale(bn, 0.15))));
      var A = vscale(n, SUN_R * 0.95), B = vscale(n2, SUN_R * 0.95);
      var C1 = vadd(A, vadd(vscale(n, 0.42 * prog), vscale(bn, 0.12 * prog)));
      var C2 = vadd(B, vadd(vscale(n2, 0.42 * prog), vscale(bn, -0.12 * prog)));
      var pts3 = [], pts3b = [];
      for (var m = 0; m <= 20; m++) {
        var s3 = m / 20;
        var q3 = bez3(A, C1, C2, B, s3);
        pts3.push(q3);
        pts3b.push(vadd(q3, vscale(bn, 0.007)));
      }
      curves.push({ pts: pts3, tone: "gold", alpha: 0.6 * a, width: 1.1 });
      curves.push({ pts: pts3b, tone: "ivory", alpha: 0.32 * a, width: 0.8 });
      var flow2 = (t * 0.2 + f.seed * 0.2) % 1;
      curves.push({ pts: [pts3[Math.round(flow2 * 20)]], tone: "ivory", alpha: 0.8 * a, width: 0, dot: true });
      tip = pts3[10];
    } else {
      var L3 = 0.36 * prog;
      for (var sd = -1; sd <= 1; sd += 2) {
        var pts4 = [];
        for (var kk = 0; kk <= 6; kk++) {
          var s4 = kk / 6;
          pts4.push(vadd(vadd(an, vscale(n, L3 * s4)), vscale(tg, sd * 0.005 * s4)));
        }
        curves.push({ pts: pts4, tone: sd === 0 ? "bright" : "bright", alpha: (sd < 0 ? 0.85 : 0.5) * a, width: sd < 0 ? 1.2 : 0.8 });
        if (sd < 0) tip = pts4[6];
      }
    }
    return { curves: curves, alpha: a, tip: tip };
  }
  function drawFlares(nearPass, t) {
    for (var i = 0; i < state.flares.length; i++) {
      var f = state.flares[i];
      var ap = project(f.anchor);
      if ((ap.z >= 0) !== nearPass) continue;
      var g = flareGeom(f, t);
      if (!g) continue;
      for (var c = 0; c < g.curves.length; c++) {
        var cv = g.curves[c];
        if (cv.dot) {
          var dp = project(cv.pts[0]);
          sprite(cv.tone, dp.x, dp.y, Math.max(3.2, 0.014 * dp.u), cv.alpha);
          ctx.fillStyle = rgba(toneRGB(cv.tone), Math.min(1, cv.alpha + 0.15));
          ctx.beginPath(); ctx.arc(dp.x, dp.y, Math.max(0.9, 0.006 * dp.u), 0, TAU); ctx.fill();
        } else drawFlareCurve(cv.pts, cv.tone, cv.alpha, cv.width);
      }
      if (g.tip) {
        var tp = project(g.tip);
        sprite("ivory", tp.x, tp.y, Math.max(4, 0.02 * tp.u), 0.5 * g.alpha);
        ctx.fillStyle = rgba(toneRGB("ivory"), 0.9 * g.alpha);
        ctx.beginPath(); ctx.arc(tp.x, tp.y, Math.max(1, 0.006 * tp.u), 0, TAU); ctx.fill();
      }
    }
  }

  // ---------- MITM events ----------
  function eventPoint(ev, t, mf, gr) {
    var gate = mf.c, outward = vnorm(gate);
    var tang = vnorm(vcross(outward, [0.15, 1, 0.2]));
    var bin = vcross(outward, tang);
    var start = vadd(gate, vadd(vscale(outward, 0.62), vadd(vscale(tang, ev.side * 0.2), vscale(bin, 0.05))));
    var stage, fade = 1, p;
    var age = ev.age;
    if (age < MITM_T[0]) {
      var u = smooth(age / MITM_T[0]);
      var ctrl = vadd(vlerp(start, gate, 0.5), vadd(vscale(tang, ev.side * 0.16), vscale(bin, 0.08)));
      p = bez(start, ctrl, gate, u);
      stage = "approach";
    } else if (age < MITM_T[3]) {
      p = gate;
      stage = age < MITM_T[1] ? "split" : age < MITM_T[2] ? "rewrite" : "rewrap";
    } else {
      var u2 = smooth(clamp((age - MITM_T[3]) / (MITM_END - MITM_T[3]), 0, 1));
      var ctrl2 = vadd(gate, vadd(vscale(tang, -ev.side * 0.15), vscale(bin, 0.06)));
      p = bez(gate, ctrl2, [0, 0, 0], Math.min(1, u2 * 1.05));
      fade = 1 - smooth(clamp((u2 - 0.7) / 0.3, 0, 1));
      stage = "depart";
    }
    return { p: p, stage: stage, fade: fade, gate: gate, outward: outward, tang: tang, bin: bin };
  }
  function drawEvents(nearPass, t, mf) {
    for (var i = 0; i < state.events.length; i++) {
      var ev = state.events[i];
      var e = eventPoint(ev, t, mf);
      var pp = project(e.p);
      if ((pp.z >= 0) !== nearPass) continue;
      var age = ev.age, fade = e.fade;
      var g = Math.max(5, 0.045 * pp.u);
      var split = clamp((age - MITM_T[0]) / 0.4, 0, 1);
      var rewrap = clamp((age - MITM_T[2]) / 0.6, 0, 1);
      var leaving = age >= MITM_T[3];
      // TLS / packet
      sprite("ivory", pp.x, pp.y, g * 2.3, 0.5 * fade);
      ctx.lineWidth = 1.1;
      var shellA = 1 - split * (1 - rewrap);
      if (!leaving && shellA > 0.03) {
        var rg = g * (1.25 + split * (1 - rewrap) * 0.7);
        ctx.strokeStyle = rgba(toneRGB("ivory"), 0.82 * fade * shellA);
        ctx.beginPath(); ctx.arc(pp.x, pp.y, rg, 0, TAU); ctx.stroke();
        ctx.strokeStyle = rgba(toneRGB("gold"), 0.55 * fade * shellA);
        ctx.beginPath(); ctx.arc(pp.x, pp.y, rg * 1.22, 0, TAU); ctx.stroke();
      }
      // payload: either one dot (TLS) or three quarks (HTTP)
      var plain = (age >= MITM_T[0] && age < MITM_T[3]);
      if (plain) {
        var innerR = g * 0.62;
        for (var q = 0; q < 3; q++) {
          var qa = t * 1.6 + q * TAU / 3;
          var qx = pp.x + Math.cos(qa) * innerR, qy = pp.y + Math.sin(qa) * innerR * 0.75;
          var qTone = (age >= MITM_T[2] && q === 0) ? "bright" : (q === 1 ? "bright" : "ivory");
          sprite(qTone, qx, qy, g * 0.7, 0.65 * fade);
          ctx.fillStyle = rgba(toneRGB(qTone), 0.95 * fade);
          ctx.beginPath(); ctx.arc(qx, qy, Math.max(1, g * 0.24), 0, TAU); ctx.fill();
        }
        ctx.strokeStyle = rgba(toneRGB("gold"), 0.6 * fade);
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        for (var q2 = 0; q2 < 3; q2++) {
          var a1 = t * 1.6 + q2 * TAU / 3, a2 = t * 1.6 + (q2 + 1) * TAU / 3;
          ctx.moveTo(pp.x + Math.cos(a1) * innerR, pp.y + Math.sin(a1) * innerR * 0.75);
          ctx.lineTo(pp.x + Math.cos(a2) * innerR, pp.y + Math.sin(a2) * innerR * 0.75);
        }
        ctx.stroke();
      } else {
        ctx.fillStyle = rgba(toneRGB("bright"), 0.95 * fade);
        ctx.beginPath(); ctx.arc(pp.x, pp.y, Math.max(1.2, g * 0.3), 0, TAU); ctx.fill();
      }
      // split fragments flying off ring
      if (split > 0 && rewrap < 1) {
        var frag = split * (1 - rewrap);
        for (var f2 = 0; f2 < 2; f2++) {
          var fa = t * 0.7 + f2 * Math.PI + ev.seed;
          var fx = pp.x + Math.cos(fa) * g * (1.5 + frag * 0.9);
          var fy = pp.y + Math.sin(fa) * g * (1.0 + frag * 0.5);
          ctx.strokeStyle = rgba(toneRGB("ivory"), 0.55 * fade * (1 - frag * 0.6));
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.arc(fx, fy, g * 0.35, fa, fa + 2.2); ctx.stroke();
        }
      }
      if (age >= MITM_T[2] && age < MITM_T[3]) {
        var rp = 1 - clamp((age - MITM_T[2]) / (MITM_T[3] - MITM_T[2]), 0, 1);
        ctx.strokeStyle = rgba(toneRGB("bright"), 0.6 * rp);
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(pp.x, pp.y, g * (1.4 + (1 - rp) * 1.6), 0, TAU); ctx.stroke();
      }
    }
  }

  // ---------- labels ----------
  function systemOffset(p) {
    var dx = p.x - CX, dy = p.y - CY;
    var d = Math.sqrt(dx * dx + dy * dy) || 1;
    return { x: p.x + dx / d * 14, y: p.y + dy / d * 14, align: dx >= 0 ? "left" : "right", ux: dx / d, uy: dy / d };
  }
  function flareTip(f, t) { var g = flareGeom(f, t); return g && g.tip ? project(g.tip) : null; }
  function drawLabels(t, mf) {
    if (LAB <= 0.03) return;
    var fs = sm ? 8.2 : 10.2, ss = sm ? 7.1 : 9.2;
    var cands = [];
    function add(pri, text, x, y, tone, alpha, size, align, leader, sub) {
      if (alpha <= 0.04) return;
      cands.push({ pri: pri, text: text, x: x, y: y, tone: tone, alpha: alpha, size: size, align: align, leader: leader || null, sub: sub || null });
    }
    var serif = function (sz) { return "italic " + Math.round(sz) + "px \"Playfair Display\", Georgia, serif"; };

    // MITM event labels (highest priority)
    for (var evi = 0; evi < state.events.length; evi++) {
      var ev = state.events[evi], ep = eventPoint(ev, t, mf), pp = project(ep.p);
      if (!inSafe(pp.x, pp.y, 18) || pp.x < 10 || pp.x > W - 10) continue;
      var text = ev.age < MITM_T[0] ? "TLS" : ev.age < MITM_T[2] ? "HTTP" : ev.age < MITM_T[3] ? "REWRITE" : "TLS";
      var ex = pp.x + 15, eal = "left";
      if (ex + 56 > W - 8) { ex = pp.x - 15; eal = "right"; }
      add(0, text, ex, pp.y - 15, "bright", LAB * ep.fade, Math.max(8.4, fs - 0.6), eal, { x: pp.x, y: pp.y });
    }

    // systems: MITM first, then others, then core
    var coreP = project([0, 0, 0]);
    for (var pass = 0; pass < 2; pass++) {
      for (var i = 0; i < SYSTEMS.length; i++) {
        var s = SYSTEMS[i];
        var isMitm = s.key === "mitm";
        if ((pass === 0) !== isMitm) continue;
        var f = sysFrame(s, t), p = project(f.c);
        if (p.x < 10 || p.x > W - 10 || p.y < TOP_IN + 6 || p.y > H - BOT_IN - 6) continue;
        var off = systemOffset(p);
        var a = LAB * (0.55 + 0.45 * p.near);
        add(isMitm ? 1 : 2, s.name, off.x, off.y, isMitm ? "bright" : "ivory", a, fs + 0.4, off.align, { x: p.x, y: p.y },
          { text: s.sub, alpha: a * 0.85 * FINE, size: ss, tone: "muted", font: serif(ss) });
      }
    }
    // core label
    var coreA = LAB * 0.82;
    add(3, "KERNEL CORE", coreP.x, clamp(coreP.y + 0.19 * coreP.u * 1.2 + 18, TOP_IN + 14, H - BOT_IN - 26), "bright", coreA, fs, "center", { x: coreP.x, y: coreP.y + 0.19 * coreP.u * 1.2 + 3 },
      { text: "gravity / rust", alpha: coreA * 0.85 * FINE, size: ss, tone: "muted", font: serif(ss) });

    // MITM note at fine zoom
    if (FINE > 0.3) {
      var mp = project(mf.c);
      if (inSafe(mp.x, mp.y, 30)) add(4, "tls -> http -> rewrite", mp.x, mp.y + 25, "muted", 0.85 * FINE, ss, "center", null, null);
    }

    // flare labels (one per type)
    var flareSeen = [null, null, null, null];
    for (var fl = 0; fl < state.flares.length; fl++) {
      var ff = state.flares[fl];
      var g = flareGeom(ff, t);
      if (!g || !g.tip) continue;
      var tp = project(g.tip);
      if (!inSafe(tp.x, tp.y, 38)) continue;
      if (!flareSeen[ff.type] || g.alpha > flareSeen[ff.type].alpha) flareSeen[ff.type] = { f: ff, p: tp, alpha: g.alpha };
    }
    for (var ft = 0; ft < 4; ft++) {
      if (!flareSeen[ft]) continue;
      var fp2 = flareSeen[ft].p;
      var fx = fp2.x + 12, fa2 = "left";
      if (fx + 62 > W - 8) { fx = fp2.x - 12; fa2 = "right"; }
      var fla = LAB * flareSeen[ft].alpha * 0.9;
      add(5, FLARES[ft].name, fx, fp2.y - 12, "bright", fla, Math.max(8.2, fs - 1.2), fa2, { x: fp2.x, y: fp2.y },
        { text: FLARES[ft].sub, alpha: fla * 0.85 * FINE, size: ss, tone: "muted", font: serif(ss) });
    }

    // inbound labels (one per type)
    var chosen = [null, null, null, null];
    for (var j = 0; j < state.inbounds.length; j++) {
      var ib = state.inbounds[j], ip = project(ib.p);
      if (!inSafe(ip.x, ip.y, 36)) continue;
      if (!chosen[ib.type] || ip.near > chosen[ib.type].p.near) chosen[ib.type] = { ib: ib, p: ip };
    }
    for (var ti = 0; ti < 4; ti++) {
      if (!chosen[ti]) continue;
      var ip2 = chosen[ti].p;
      var lxp = ip2.x + 13, al = "left";
      if (lxp + 58 > W - 8) { lxp = ip2.x - 13; al = "right"; }
      add(6, INBOUND[ti].name, lxp, ip2.y - 14, "ivory", LAB * 0.88, Math.max(8, fs - 1.2), al, { x: ip2.x, y: ip2.y });
    }

    // place with collision avoidance
    cands.sort(function (a, b) { return a.pri - b.pri; });
    var placed = [];
    for (var c = 0; c < cands.length; c++) {
      var cd = cands[c];
      var mainFont = "500 " + Math.round(cd.size) + "px \"DM Mono\", ui-monospace, monospace";
      ctx.font = mainFont;
      if ("letterSpacing" in ctx) ctx.letterSpacing = "1.25px";
      var wMain = ctx.measureText(cd.text).width + 2;
      if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
      var wSub = 0, hasSub = cd.sub && cd.sub.alpha > 0.06;
      if (hasSub) {
        ctx.font = cd.sub.font;
        wSub = ctx.measureText(cd.sub.text).width;
      }
      var w = Math.max(wMain, wSub);
      var lineH = cd.size + 3;
      var h = lineH + (hasSub ? ss + 4 : 0);
      var tries = [0, 15, -15, 30, -30, 45, -45];
      for (var ti2 = 0; ti2 < tries.length; ti2++) {
        var yy = cd.y + tries[ti2];
        var left = cd.align === "left" ? cd.x : cd.align === "right" ? cd.x - w : cd.x - w / 2;
        var top = yy - cd.size * 0.62;
        var box = { l: left - 5, t: top - 3, r: left + w + 5, b: top + h + 3 };
        if (box.l < 7 || box.r > W - 7 || box.t < TOP_IN + 5 || box.b > H - BOT_IN - 5) continue;
        var hit = false;
        for (var pi = 0; pi < placed.length; pi++) {
          var pb = placed[pi];
          if (!(box.r < pb.l || box.l > pb.r || box.b < pb.t || box.t > pb.b)) { hit = true; break; }
        }
        if (hit) continue;
        placed.push(box);
        if (cd.leader) {
          var lx = cd.align === "left" ? left - 4 : cd.align === "right" ? left + w + 4 : cd.x;
          ctx.strokeStyle = rgba(toneRGB("gold"), 0.45 * cd.alpha); ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(cd.leader.x, cd.leader.y); ctx.lineTo(lx, yy + 1); ctx.stroke();
        }
        label(cd.text, cd.x, yy, cd.tone, cd.alpha, cd.size, { align: cd.align });
        if (hasSub) label(cd.sub.text, cd.x, yy + lineH + ss * 0.42, cd.sub.tone, cd.sub.alpha, cd.sub.size, { align: cd.align, font: cd.sub.font, ls: 0.2 });
        break;
      }
    }
  }

  // ---------- main render ----------
  function render() {
    if (!W || !H || !palette) return;
    updateDetail();
    var t = state.t;
    var reduced = isReduced();
    var bob = reduced ? 0 : 0.03 * Math.sin(t * 0.083) + 0.02 * Math.sin(t * 0.029 + 1.2);
    view.yaw = cam.yaw;
    view.pitch = clamp(cam.pitch + bob, -0.5, 1.25);
    view.zoom = cam.zoom;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1;

    // dust
    for (var i = 0; i < state.dust.length; i++) {
      var d = state.dust[i], dp = project([d.x, d.y, d.z]);
      if (dp.x < -12 || dp.x > W + 12 || dp.y < -12 || dp.y > H + 12) continue;
      var tw = 0.55 + 0.45 * Math.sin(t * d.rate + d.phase);
      ctx.fillStyle = rgba(toneRGB(d.tone), (0.1 + 0.4 * dp.near) * tw * (palette.light ? 0.8 : 1));
      ctx.beginPath(); ctx.arc(dp.x, dp.y, Math.max(0.35, d.size * (0.65 + 0.55 * dp.near) * K), 0, TAU); ctx.fill();
    }

    ctx.globalCompositeOperation = palette.light ? "source-over" : "lighter";
    drawQuarkSea(t);
    ctx.globalCompositeOperation = "source-over";
    var mf = mitmFrame(t);
    drawOrbits(false);
    ctx.globalCompositeOperation = palette.light ? "source-over" : "lighter";
    drawPairs(false, t);
    drawSystems(false, t);
    drawFlares(false, t);
    drawInbounds(false, t);
    drawEvents(false, t, mf);
    ctx.globalCompositeOperation = "source-over";
    drawCore(t);
    drawOrbits(true);
    ctx.globalCompositeOperation = palette.light ? "source-over" : "lighter";
    drawPairs(true, t);
    drawSystems(true, t);
    drawFlares(true, t);
    drawInbounds(true, t);
    drawEvents(true, t, mf);
    ctx.globalCompositeOperation = "source-over";
    drawLabels(t, mf);

    if (liveEl) {
      var pulse2 = 0.55 + 0.3 * Math.sin(t * 1.9 + Math.sin(t * 0.41) * 1.7) + Math.min(0.4, state.corePulse * 0.5);
      liveEl.style.setProperty("--live", clamp(pulse2, 0.2, 1).toFixed(3));
    }
  }

  // ---------- lifecycle ----------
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
      step(dt); render(); state.frames++; schedule();
    } else render();
  }

  // ---------- input ----------
  var pointers = new Map(), drag = null, pinch = null;
  function pointerDown(e) {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
    if (pointers.size === 1) {
      drag = { id: e.pointerId, lx: e.clientX, ly: e.clientY, lt: performance.now(), t0: performance.now(), moved: 0, touch: e.pointerType === "touch", vx: 0, vy: 0 };
      cam.last = state.t;
    } else if (pointers.size === 2) {
      drag = null;
      var ps = Array.from(pointers.values());
      pinch = { d: Math.max(1, Math.hypot(ps[0].x - ps[1].x, ps[0].y - ps[1].y)), z: cam.zoomTarget };
      cam.last = state.t;
    }
    canvas.style.cursor = "grabbing";
    if (e.pointerType === "mouse") e.preventDefault();
    if (!isReduced()) schedule();
  }
  function pointerMove(e) {
    if (!pointers.has(e.pointerId)) return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 2 && pinch) {
      var ps = Array.from(pointers.values());
      var d = Math.max(1, Math.hypot(ps[0].x - ps[1].x, ps[0].y - ps[1].y));
      var nz = clamp(pinch.z * d / pinch.d, 0.55, 2.6);
      cam.zoomTarget = nz;
      if (isReduced()) cam.zoom = nz;
      cam.last = state.t;
      e.preventDefault();
      if (isReduced()) render(); else schedule();
      return;
    }
    if (!drag || e.pointerId !== drag.id) return;
    var dx = e.clientX - drag.lx, dy = e.clientY - drag.ly;
    drag.lx = e.clientX; drag.ly = e.clientY;
    drag.moved += Math.abs(dx) + Math.abs(dy);
    if (dx === 0 && dy === 0) return;
    var now = performance.now();
    var dt = Math.max(0.008, (now - drag.lt) / 1000);
    drag.lt = now;
    cam.yaw -= dx * 0.006;
    if (!drag.touch) cam.pitch = clamp(cam.pitch + dy * 0.0052, -0.35, 1.1);
    drag.vx = -dx * 0.006 / dt;
    drag.vy = drag.touch ? 0 : dy * 0.0052 / dt;
    cam.last = state.t;
    if (e.pointerType === "mouse") e.preventDefault();
    if (isReduced()) render(); else schedule();
  }
  function pointerUp(e) {
    if (!pointers.has(e.pointerId)) return;
    pointers.delete(e.pointerId);
    try { canvas.releasePointerCapture(e.pointerId); } catch (err) {}
    if (drag && e.pointerId === drag.id) {
      var d = drag; drag = null;
      canvas.style.cursor = "grab";
      cam.last = state.t;
      cam.velYaw = clamp(d.vx, -2.2, 2.2);
      cam.velPitch = d.touch ? 0 : clamp(d.vy, -1.2, 1.2);
      if (d.moved < 9 && performance.now() - d.t0 < 450) {
        cam.velYaw = 0; cam.velPitch = 0;
        triggerMitm();
      }
    } else if (drag) {
      // pointer up during pinch
      drag = null;
      canvas.style.cursor = "grab";
    }
    if (pointers.size < 2) pinch = null;
    if (pointers.size === 0) { drag = null; canvas.style.cursor = "grab"; }
    if (isReduced()) render(); else schedule();
  }
  function pointerCancel(e) {
    if (!pointers.has(e.pointerId)) return;
    pointers.delete(e.pointerId);
    if (drag && drag.id === e.pointerId) drag = null;
    if (pointers.size < 2) pinch = null;
    canvas.style.cursor = "grab";
  }
  canvas.addEventListener("pointerdown", pointerDown);
  canvas.addEventListener("pointermove", pointerMove);
  canvas.addEventListener("pointerup", pointerUp);
  canvas.addEventListener("pointercancel", pointerCancel);
  canvas.addEventListener("wheel", function (e) {
    if (!(e.ctrlKey || e.metaKey)) return;
    e.preventDefault();
    var nz = clamp(cam.zoomTarget * Math.exp(-e.deltaY * 0.0022), 0.55, 2.6);
    cam.zoomTarget = nz;
    if (isReduced()) cam.zoom = nz;
    cam.last = state.t;
    if (isReduced()) render(); else schedule();
  }, { passive: false });
  canvas.addEventListener("keydown", function (e) {
    var handled = true;
    if (e.key === "ArrowLeft") cam.yaw += 0.16;
    else if (e.key === "ArrowRight") cam.yaw -= 0.16;
    else if (e.key === "ArrowUp") cam.pitch = clamp(cam.pitch - 0.1, -0.35, 1.1);
    else if (e.key === "ArrowDown") cam.pitch = clamp(cam.pitch + 0.1, -0.35, 1.1);
    else if (e.key === "+" || e.key === "=") { cam.zoomTarget = clamp(cam.zoomTarget * 1.18, 0.55, 2.6); if (isReduced()) cam.zoom = cam.zoomTarget; }
    else if (e.key === "-" || e.key === "_") { cam.zoomTarget = clamp(cam.zoomTarget / 1.18, 0.55, 2.6); if (isReduced()) cam.zoom = cam.zoomTarget; }
    else if (e.key === "0") { cam.zoomTarget = mode.zoom0; if (isReduced()) cam.zoom = mode.zoom0; }
    else if (e.key === " " || e.key === "Enter") triggerMitm();
    else handled = false;
    if (!handled) return;
    e.preventDefault();
    cam.last = state.t;
    if (isReduced()) render(); else schedule();
  });

  // ---------- init ----------
  palette = readPalette();
  buildWorld();
  // seed all four inbound types so the first frame shows the grammar
  spawnInbound(0, 1.28); spawnInbound(1, 1.06); spawnInbound(2, 0.84); spawnInbound(3, 0.62);
  var pre = 0;
  while (pre < 170) { step(0.016); pre++; }
  var spread = [0.5, 1.78, 3.02, 4.26, 5.5];
  for (var spi = 0; spi < SYSTEMS.length; spi++) SYSTEMS[spi].phase = spread[spi] - SYSTEMS[spi].speed * state.t;
  cam.yaw = mode.yaw0; cam.pitch = mode.pitch0; cam.velYaw = 0; cam.velPitch = 0; cam.last = -10;
  cam.zoom = cam.zoomTarget = mode.zoom0;
  // ensure one active event and a full set of flare types for the opening frame
  if (!state.events.length) spawnEvent(MITM_T[0] + 0.35);
  var presentFlare = [false, false, false, false];
  for (var ffi = 0; ffi < state.flares.length; ffi++) presentFlare[state.flares[ffi].type] = true;
  for (var fft = 0; fft < 4; fft++) {
    if (!presentFlare[fft]) { spawnFlare(fft); state.flares[state.flares.length - 1].age = 0.9; }
  }
  // make sure one of each inbound is present at open
  var curTypes = [false, false, false, false];
  for (var ci = 0; ci < state.inbounds.length; ci++) curTypes[state.inbounds[ci].type] = true;
  for (var ct = 0; ct < 4; ct++) {
    if (!curTypes[ct]) spawnInbound(ct, [1.28, 1.06, 0.84, 0.62][ct]);
  }
  state.events.forEach(function (ev) { if (ev.age < 0.1) ev.age = 1.35; });
  resize();
  render();
  state.frames = 1;
  canvas.dataset.ready = "true";
  if (!isReduced()) schedule();
  if (window.ResizeObserver) {
    new ResizeObserver(function () { resize(); render(); if (!isReduced()) schedule(); }).observe(frame);
  } else window.addEventListener("resize", function () { resize(); render(); });
  if (window.IntersectionObserver) {
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      if (visible) { lastTs = 0; if (!isReduced()) schedule(); }
    }, { threshold: 0.04 }).observe(frame);
  }
  document.addEventListener("visibilitychange", function () { if (!document.hidden) { lastTs = 0; if (!isReduced()) schedule(); } });
  if (window.MutationObserver) {
    new MutationObserver(function () {
      palette = readPalette(); lastTs = 0;
      if (isReduced()) render(); else schedule();
    }).observe(root, { attributes: true, attributeFilter: ["data-theme", "data-motion", "data-motion-effective", "class", "style"] });
  }
  if (reducedQuery) {
    var onReduced = function () { lastTs = 0; if (isReduced()) render(); else schedule(); };
    if (reducedQuery.addEventListener) reducedQuery.addEventListener("change", onReduced);
    else if (reducedQuery.addListener) reducedQuery.addListener(onReduced);
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { resize(); render(); });
  window.__northHero = {
    version: VER,
    getState: function () {
      return { version: VER, frames: state.frames, zoom: cam.zoom, zoomTarget: cam.zoomTarget, yaw: cam.yaw, pitch: cam.pitch, inbound: state.inbounds.length, flares: state.flares.length, events: state.events.length, captured: state.captured.slice(), reduced: isReduced(), width: W, height: H };
    },
    triggerMitm: triggerMitm,
    resize: function () { resize(); render(); }
  };
})();

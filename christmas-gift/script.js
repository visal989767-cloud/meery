/* =========================================================
   EDIT THESE
   ========================================================= */
const LETTER = `Merry Christmas, my love.
Of all the gifts this season could bring,
having you in my life is my favourite.
You make the coldest days feel warm,
and the little moments feel magical.
I hope we get to share a thousand more
winters, silly laughs and quiet nights.
Thank you for being my safe place,
my happiness, and my sweetest wish.
I love you, today and always. ♡`;

// Put photos in assets/photos as 1.jpg ... 7.jpg (any missing one shows a placeholder)
const PHOTO_EXT = "jpg";
/* ========================================================= */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* ---------- Background music ---------- */
const backgroundMusic = $("#background-music");
backgroundMusic.volume = .45;
function startBackgroundMusic() {
  if (!backgroundMusic.paused) return;
  backgroundMusic.play().catch(error => {
    if (error.name !== "NotAllowedError") console.error("Could not play the background music.", error);
  });
}
function removeMusicStartListeners() {
  document.removeEventListener("pointerdown", startBackgroundMusic);
  document.removeEventListener("keydown", startBackgroundMusic);
}
backgroundMusic.addEventListener("play", removeMusicStartListeners, { once: true });
document.addEventListener("pointerdown", startBackgroundMusic);
document.addEventListener("keydown", startBackgroundMusic);
startBackgroundMusic();

/* ---------- Scene switching ---------- */
function show(id) {
  $$(".scene").forEach(s => s.classList.remove("active"));
  $("#" + id).classList.add("active");
}

/* ---------- Falling snow overlay ---------- */
const snowLayer = $("#snow-layer");
setInterval(() => {
  if (document.hidden) return;
  const f = document.createElement("span");
  f.className = "flake";
  f.textContent = Math.random() > .5 ? "❄" : "•";
  f.style.left = Math.random() * 100 + "vw";
  f.style.fontSize = 8 + Math.random() * 14 + "px";
  f.style.opacity = .4 + Math.random() * .6;
  f.style.setProperty("--dx", (Math.random() * 80 - 40) + "px");
  f.style.animationDuration = 6 + Math.random() * 6 + "s";
  snowLayer.appendChild(f);
  setTimeout(() => f.remove(), 12500);
}, 260);

/* ---------- 1. 3D particle Christmas tree (replaces old section 1) ---------- */
const rand = (a, b) => a + Math.random() * (b - a);          // still used by the snow globe
const cv = $("#tree"), cx = cv.getContext("2d");
let W, H, DPR, SC, OX, OY, BG;
function resize() {
  DPR = Math.min(devicePixelRatio || 1, 2);
  W = cv.width = innerWidth * DPR; H = cv.height = innerHeight * DPR;
  SC = Math.min(H * .42, W * .5); OX = W / 2; OY = H * .74; buildBG();
}
addEventListener("resize", resize); resize();

/* camera: auto-orbit + drag to spin (with momentum) */
const PITCH = .42, cp = Math.cos(PITCH), sp = Math.sin(PITCH);
let yaw = 0, yawOff = 0, vel = 0, dragging = false, lastX = 0;
cv.addEventListener("pointerdown", e => { dragging = true; lastX = e.clientX; vel = 0; cv.setPointerCapture(e.pointerId); });
cv.addEventListener("pointermove", e => { if (!dragging) return; vel = (e.clientX - lastX) * .006; yawOff += vel; lastX = e.clientX; });
addEventListener("pointerup", () => dragging = false);

/* world (x,y up,z) -> screen. d = depth toward viewer, k = perspective */
function pj(o, x, y, z) {
  const c = Math.cos(yaw), s = Math.sin(yaw), xr = x * c - z * s, zr = x * s + z * c;
  o.k = 1 / (1 - zr * .22);
  o.X = OX + xr * SC * o.k; o.Y = OY + (zr * sp - y * cp) * SC * o.k; o.d = zr * cp + y * sp;
  return o;
}

const TH = 1.5, TR = .52, ease = x => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
const rim = u => (1 - u) * TR * (.8 + .2 * ((u * 9) % 1));   // layered skirts

/* sprites for cheap glow */
const spr = {};
function sprite(c) {
  if (spr[c]) return spr[c];
  const s = document.createElement("canvas"); s.width = s.height = 64; const g = s.getContext("2d");
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, "#fff"); r.addColorStop(.25, c); r.addColorStop(1, "transparent");
  g.fillStyle = r; g.fillRect(0, 0, 64, 64); return spr[c] = s;
}

/* needles */
const GREENS = [[18, 95, 45], [25, 125, 55], [35, 150, 60], [12, 80, 40], [70, 175, 90]];
const SHADES = GREENS.map(c => [0, 1, 2, 3, 4, 5].map(i => { const f = .35 + i * .17; return `rgb(${c[0] * f | 0},${c[1] * f | 0},${c[2] * f | 0})`; }));
const needles = Array.from({ length: 11000 }, () => {
  const u = 1 - Math.cbrt(Math.random()), surf = 1 - Math.pow(Math.random(), 3) * .75;
  return { u, r: rim(u) * surf, a: Math.random() * 6.283 + u * 7, c: (Math.random() * 5) | 0, s: rand(1, 2.3), ph: Math.random() * 6 };
});
/* garland + ornaments + lights */
const garland = Array.from({ length: 1300 }, (_, i) => { const t = i / 1300, u = .06 + t * .86; return { u, r: rim(u) * 1.04 + .012 + rand(-.01, .01), a: t * 6.283 * 5.5, j: rand(-.012, .012) }; });
const COLORS = ["#ff4d4d", "#ffd23f", "#4dd2ff", "#7dff6b", "#ff7be5", "#ffa94d", "#b48cff", "#ffffff"];
const orbs = Array.from({ length: 60 }, (_, i) => { const u = rand(.1, .9); return { u, r: rim(u) * 1.05, a: Math.random() * 6.283, c: COLORS[i % 8], ph: Math.random() * 6, big: i % 3 === 0 }; });
const lights = Array.from({ length: 140 }, () => { const u = rand(.05, .93); return { u, r: rim(u) * 1.03, a: Math.random() * 6.283, ph: Math.random() * 6, c: COLORS[(Math.random() * 8) | 0] }; });
/* icy disc */
const disc = Array.from({ length: 3200 }, () => { const r = .98 * Math.sqrt(Math.random()), a = Math.random() * 6.283; return { x: Math.cos(a) * r, z: Math.sin(a) * r, y: .01 + (1 - r) * .035 * Math.random(), ph: Math.random() * 6, w: Math.random() }; });
/* rising magic dust, stars, snow, shooting stars */
const dust = Array.from({ length: 90 }, () => ({ a: Math.random() * 6.283, u: Math.random(), v: rand(.04, .12), ph: Math.random() * 6 }));
const stars = Array.from({ length: 220 }, () => ({ x: Math.random(), y: Math.random() * .8, p: Math.random() * 6, s: Math.random() }));
const snow = Array.from({ length: 160 }, () => ({ x: Math.random(), y: Math.random(), v: rand(.04, .16), s: rand(.8, 3), p: Math.random() * 6 }));
let shoot = null;

/* 3D gift boxes */
const GIFTS = [
  { a: .5, d: .76, w: .24, h: .17, k: 1, rot: .4, c: "#c8102e", r: "#ffd24a", pat: 1 },
  { a: 1.0, d: .84, w: .15, h: .2, k: 1, rot: -.3, c: "#1e5bd8", r: "#f4f4f4", pat: 2 },
  { a: 2.5, d: .74, w: .2, h: .14, k: 1.25, rot: .8, c: "#1f9d57", r: "#e63946", pat: 0 },
  { a: 3.4, d: .8, w: .26, h: .13, k: .8, rot: .1, c: "#7b3fb5", r: "#ffe066", pat: 1 },
  { a: 4.5, d: .72, w: .17, h: .17, k: 1, rot: -.6, c: "#f08a12", r: "#2b6cff", pat: 2 },
  { a: 5.6, d: .86, w: .19, h: .11, k: 1.3, rot: .5, c: "#e0457b", r: "#ffffff", pat: 0 },
];
const CORN = [[-1, 0, -1], [1, 0, -1], [1, 0, 1], [-1, 0, 1], [-1, 1, -1], [1, 1, -1], [1, 1, 1], [-1, 1, 1]];
const FACES = [{ v: [4, 5, 6, 7], n: [0, 1, 0] }, { v: [0, 1, 5, 4], n: [0, 0, -1] }, { v: [1, 2, 6, 5], n: [1, 0, 0] }, { v: [2, 3, 7, 6], n: [0, 0, 1] }, { v: [3, 0, 4, 7], n: [-1, 0, 0] }];
const gpos = g => [Math.cos(g.a) * g.d, Math.sin(g.a) * g.d];
function giftDepth(g) { const [x, z] = gpos(g); return pj({}, x, .05, z).d; }
const lerp2 = (a, b, f) => ({ X: a.X + (b.X - a.X) * f, Y: a.Y + (b.Y - a.Y) * f });
const poly = (pts, fill) => { cx.beginPath(); pts.forEach((p, i) => i ? cx.lineTo(p.X, p.Y) : cx.moveTo(p.X, p.Y)); cx.closePath(); cx.fillStyle = fill; cx.fill(); };
const strip = (A, B, C, D, w) => [lerp2(A, B, .5 - w), lerp2(A, B, .5 + w), lerp2(D, C, .5 + w), lerp2(D, C, .5 - w)];

function box(gx, y0, gz, hw, hd, h, rot, col, rib, rw, pat) {
  const cs = Math.cos(rot), sn = Math.sin(rot), c = Math.cos(yaw), s = Math.sin(yaw);
  const V = CORN.map(([sx, sy, sz]) => { const lx = sx * hw, lz = sz * hd; return pj({}, gx + lx * cs - lz * sn, y0 + sy * h, gz + lx * sn + lz * cs); });
  FACES.forEach(f => {
    const nx = f.n[0] * cs - f.n[2] * sn, nz = f.n[0] * sn + f.n[2] * cs, vis = f.n[1] * sp + (nx * s + nz * c) * cp;
    if (vis <= 0) return;
    const P = f.v.map(i => V[i]);
    poly(P, col);
    if (pat === 1) {                                   // polka dots
      cx.fillStyle = "rgba(255,255,255,.35)"; const r = Math.hypot(P[0].X - P[1].X, P[0].Y - P[1].Y) / 15;
      for (let i = 1; i < 6; i++) for (let j = 1; j < 6; j++) { if (i === 3 || j === 3) continue; const p = lerp2(lerp2(P[0], P[1], i / 6), lerp2(P[3], P[2], i / 6), j / 6); cx.beginPath(); cx.arc(p.X, p.Y, r, 0, 6.3); cx.fill(); }
    } else if (pat === 2) {                            // stripes
      cx.strokeStyle = "rgba(255,255,255,.28)"; cx.lineWidth = Math.max(1, Math.hypot(P[0].X - P[1].X, P[0].Y - P[1].Y) / 24);
      cx.beginPath(); [1, 2, 4, 5].forEach(i => { const a = lerp2(P[0], P[1], i / 6), b = lerp2(P[3], P[2], i / 6); cx.moveTo(a.X, a.Y); cx.lineTo(b.X, b.Y); }); cx.stroke();
    }
    const bands = [strip(P[0], P[1], P[2], P[3], rw)]; if (f.n[1]) bands.push(strip(P[1], P[2], P[3], P[0], rw));
    bands.forEach(b => poly(b, rib));
    bands.forEach(b => { const m = [lerp2(b[0], b[1], .25), lerp2(b[0], b[1], .5), lerp2(b[3], b[2], .5), lerp2(b[3], b[2], .25)]; poly(m, "rgba(255,255,255,.28)"); });
    poly(P, `rgba(0,10,30,${.58 - vis * .55})`);       // lighting
    if (f.n[1]) { const g = cx.createLinearGradient(P[0].X, P[0].Y, P[2].X, P[2].Y); g.addColorStop(0, "rgba(255,255,255,.22)"); g.addColorStop(1, "transparent"); poly(P, g); }
    cx.strokeStyle = "rgba(0,0,0,.3)"; cx.lineWidth = DPR; cx.stroke();
  });
}
function drawBow(X, Y, b, col) {
  cx.save(); cx.translate(X, Y); cx.strokeStyle = "rgba(0,0,0,.35)"; cx.lineWidth = DPR;
  [-1, 1].forEach(d => { cx.fillStyle = col; cx.beginPath(); cx.moveTo(0, 0); cx.lineTo(d * b * .15, b * 1.0); cx.lineTo(d * b * .5, b * .85); cx.lineTo(d * b * .5, b * .1); cx.fill(); cx.fillStyle = "rgba(0,0,0,.2)"; cx.fill(); });
  [[.6, -.1, .62, .3, .3], [.3, -.45, .5, .24, .95]].forEach(([ox, oy, rx, ry, rt]) => [-1, 1].forEach(d => {
    cx.beginPath(); cx.ellipse(d * b * ox, b * oy, b * rx, b * ry, -d * rt, 0, 6.3); cx.fillStyle = col; cx.fill(); cx.stroke();
    cx.beginPath(); cx.ellipse(d * b * ox, b * oy, b * rx * .55, b * ry * .45, -d * rt, 0, 6.3); cx.fillStyle = "rgba(0,0,0,.28)"; cx.fill();
  }));
  cx.beginPath(); cx.arc(0, -b * .08, b * .24, 0, 6.3); cx.fillStyle = col; cx.fill(); cx.stroke();
  cx.fillStyle = "rgba(255,255,255,.5)"; cx.beginPath(); cx.arc(-b * .07, -b * .15, b * .08, 0, 6.3); cx.fill(); cx.restore();
}
function drawGift(g, ap) {
  const [gx, gz] = gpos(g), y0 = .02 + (1 - ap) * 1.6 + Math.abs(Math.sin(ap * 10)) * (1 - ap) * .1, hw = g.w / 2, hd = hw * g.k, rw = .09;
  box(gx, y0, gz, hw, hd, g.h * .84, g.rot, g.c, g.r, rw, g.pat);                 // box
  box(gx, y0 + g.h * .84, gz, hw * 1.07, hd * 1.07, g.h * .16, g.rot, g.c, g.r, rw * .9, g.pat);   // lid
  const top = pj({}, gx, y0 + g.h, gz); drawBow(top.X, top.Y, g.w * SC * .32 * top.k, g.r);
}
function shadow(g, ap) {
  const [x, z] = gpos(g), p = pj({}, x, .015, z), r = g.w * SC * p.k * .95;
  cx.save(); cx.translate(p.X, p.Y); cx.scale(1, sp + .12); cx.globalAlpha = .45 * ap;
  const gr = cx.createRadialGradient(0, 0, 0, 0, 0, r * 1.2); gr.addColorStop(0, "rgba(0,10,30,.9)"); gr.addColorStop(1, "transparent");
  cx.fillStyle = gr; cx.fillRect(-r * 1.2, -r * 1.2, r * 2.4, r * 2.4); cx.restore();
}

/* ---------- background: baked scenery + animated sky ---------- */
const NEB = [[.2, .1, "#5b3bbf", .9], [.7, .2, "#1f6fd0", 1.1], [.45, .32, "#a23bbf", .8], [.9, .08, "#2bb6a6", .7]].map(a => ({ x: a[0], y: a[1], c: a[2], r: a[3], p: Math.random() * 6 }));
const AUR = ["80,255,170", "90,160,255", "190,110,255"], aur = {};
function aurSprite(c) {
  if (aur[c]) return aur[c];
  const s = document.createElement("canvas"); s.width = 2; s.height = 128; const g = s.getContext("2d"), l = g.createLinearGradient(0, 0, 0, 128);
  l.addColorStop(0, `rgba(${c},0)`); l.addColorStop(.45, `rgba(${c},.55)`); l.addColorStop(.8, `rgba(${c},.9)`); l.addColorStop(1, `rgba(${c},0)`);
  g.fillStyle = l; g.fillRect(0, 0, 2, 128); return aur[c] = s;
}
const BOK = Array.from({ length: 22 }, () => ({ x: Math.random(), y: Math.random(), r: rand(14, 42), v: rand(.005, .02), c: ["#ffd98a", "#ffb4c8", "#9fe3ff", "#ffffff"][(Math.random() * 4) | 0], p: Math.random() * 6 }));
const NEAR = Array.from({ length: 34 }, () => ({ x: Math.random(), y: Math.random(), v: rand(.1, .3), r: rand(4, 11), p: Math.random() * 6 }));
function buildBG() {
  BG = document.createElement("canvas"); BG.width = W; BG.height = H; const g = BG.getContext("2d"), hz = H * .66;
  let l = g.createLinearGradient(0, 0, 0, hz); l.addColorStop(0, "#01020a"); l.addColorStop(.45, "#0a1233"); l.addColorStop(.8, "#173556"); l.addColorStop(1, "#3b6c8c");
  g.fillStyle = l; g.fillRect(0, 0, W, H);
  const ridge = (base, amp, seed, col) => {
    g.beginPath(); g.moveTo(0, H);
    for (let x = 0; x <= W + 6; x += 6 * DPR) g.lineTo(x, base - amp * (Math.abs(Math.sin(x / W * 3.2 + seed)) * .7 + Math.abs(Math.sin(x / W * 7 + seed * 1.7)) * .3));
    g.lineTo(W, H); g.closePath(); g.fillStyle = col; g.fill(); g.strokeStyle = "rgba(200,230,255,.3)"; g.lineWidth = 1.5 * DPR; g.stroke();
  };
  ridge(hz + 6 * DPR, H * .17, 1, "#16305a"); ridge(hz + 10 * DPR, H * .1, 4, "#0e2140");
  for (let x = -10; x < W + 20; x += rand(9, 20) * DPR) {                      // pine forest
    const h = rand(26, 62) * DPR, w = h * .42, y = hz + 12 * DPR + rand(-4, 6) * DPR;
    g.fillStyle = "#06111f";
    for (let k = 0; k < 3; k++) { const ty = y - h * (.28 * k + .1), ww = w * (1 - k * .25); g.beginPath(); g.moveTo(x, ty - h * .5); g.lineTo(x + ww, ty); g.lineTo(x - ww, ty); g.fill(); }
    g.fillStyle = "rgba(200,230,255,.18)"; g.fillRect(x - 1, y - h * .98, 2 * DPR, 2 * DPR);
  }
  l = g.createLinearGradient(0, hz + 8 * DPR, 0, H); l.addColorStop(0, "#4b7a99"); l.addColorStop(.35, "#1c3b5a"); l.addColorStop(1, "#07101f");   // snow field
  g.fillStyle = l; g.fillRect(0, hz + 12 * DPR, W, H);
  for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * .5})`; g.fillRect(Math.random() * W, hz + 14 * DPR + Math.random() * (H - hz), 1.5 * DPR, 1.5 * DPR); }
  l = g.createRadialGradient(W / 2, H * .55, Math.min(W, H) * .35, W / 2, H * .55, Math.max(W, H) * .8);   // vignette
  l.addColorStop(0, "transparent"); l.addColorStop(1, "rgba(0,0,8,.7)"); g.fillStyle = l; g.fillRect(0, 0, W, H);
}

/* main loop */
const T0 = performance.now(); let phase = 0, prev = T0;
function frame(now) {
  if (!$("#scene-tree").classList.contains("active")) return requestAnimationFrame(frame);
  const t = (now - T0) / 1000, dt = Math.min(.05, (now - prev) / 1000); prev = now;
  if (!dragging) vel *= .94;
  yawOff += dragging ? 0 : vel; yaw = t * .45 + yawOff;
  cx.globalCompositeOperation = "source-over"; cx.globalAlpha = 1; cx.clearRect(0, 0, W, H);

  /* background */
  const hz = H * .66;
  cx.drawImage(BG, 0, 0); cx.globalCompositeOperation = "lighter";
  NEB.forEach(n => { cx.globalAlpha = .13; const r = n.r * W; cx.drawImage(sprite(n.c), n.x * W - r / 2 + Math.sin(t * .05 + n.p) * 40 * DPR, n.y * hz - r * .3, r, r * .6); });
  cx.fillStyle = "#fff";
  stars.forEach(s => { cx.globalAlpha = (.2 + .8 * Math.abs(Math.sin(t * (.6 + s.s) + s.p))) * .85; const z = (s.s > .93 ? 2.6 : 1.3) * DPR; cx.fillRect(s.x * W, s.y * hz * .95, z, z); });
  AUR.forEach((col, b) => {                                                 // aurora curtains
    const step = 9 * DPR, im = aurSprite(col);
    for (let x = 0; x < W; x += step) {
      const p = x / W, wv = Math.sin(p * 5 + t * .4 + b * 2) * .5 + Math.sin(p * 11 - t * .3 + b) * .3;
      cx.globalAlpha = .17 * (.6 + .4 * Math.sin(p * 7 + t * .5 + b)); cx.drawImage(im, x, H * (.08 + .07 * b) + wv * H * .05, step + 1, H * (.22 + .1 * Math.sin(p * 3 + t * .2 + b * 1.7)));
    }
  });
  cx.globalAlpha = .55; { const R = SC * .55, mx = W * .82, my = H * .13; cx.drawImage(sprite("#cfe4ff"), mx - R, my - R, R * 2, R * 2);
    cx.globalCompositeOperation = "source-over"; cx.globalAlpha = 1; cx.fillStyle = "#f6f1dc"; cx.beginPath(); cx.arc(mx, my, 26 * DPR, 0, 6.3); cx.fill();
    cx.fillStyle = "rgba(150,150,130,.35)"; [[-8, -6, 6], [7, 5, 8], [-4, 10, 4], [10, -9, 4]].forEach(c => { cx.beginPath(); cx.arc(mx + c[0] * DPR, my + c[1] * DPR, c[2] * DPR, 0, 6.3); cx.fill(); }); }
  cx.globalCompositeOperation = "lighter";
  if (!shoot && Math.random() < .004) shoot = { x: rand(.2, .9) * W, y: rand(0, .25) * H, l: 0 };
  if (shoot) {
    shoot.l += dt * 1.6; const L = 180 * DPR, x = shoot.x - shoot.l * L * 2, y = shoot.y + shoot.l * L;
    const g = cx.createLinearGradient(x, y, x + L * .8, y - L * .4); g.addColorStop(0, "#fff"); g.addColorStop(1, "transparent");
    cx.globalAlpha = 1 - shoot.l; cx.strokeStyle = g; cx.lineWidth = 2 * DPR; cx.beginPath(); cx.moveTo(x, y); cx.lineTo(x + L * .8, y - L * .4); cx.stroke();
    if (shoot.l > 1) shoot = null;
  }
  for (let i = 0; i < 6; i++) { cx.globalAlpha = .07; const w = W * .7; cx.drawImage(sprite("#bcd9ee"), ((i * .23 + t * .004 * (1 + i % 3)) % 1.3 - .3) * W, hz - 30 * DPR, w, 90 * DPR); }   // drifting mist
  BOK.forEach(b => { b.y -= b.v * dt; if (b.y < -.1) b.y = 1.1; const r = b.r * DPR, a = .1 + .08 * Math.sin(t + b.p); cx.globalAlpha = a; cx.drawImage(sprite(b.c), b.x * W - r + Math.sin(t * .3 + b.p) * 20 * DPR, b.y * H - r, r * 2, r * 2); });
  cx.fillStyle = "#fff"; snow.forEach(s => { s.y += s.v * dt; if (s.y > 1) s.y = 0; cx.globalAlpha = .45 + .4 * s.s / 3; cx.beginPath(); cx.arc((s.x + Math.sin(t * .6 + s.p) * .012) * W, s.y * H, s.s * DPR, 0, 6.3); cx.fill(); });
  cx.globalCompositeOperation = "source-over"; cx.globalAlpha = 1;

  /* timeline */
  const grow = ease(t / 3.2), gar = ease((t - 2.5) / 2.2), gift = ease((t - 4.5) / 1.4), glow = ease((t - 6.5) / 2), K = 3 * DPR;
  const P = { };

  /* ice disc */
  const dsc = ease(t / 1.6);
  disc.forEach(p => {
    pj(P, p.x * dsc, p.y, p.z * dsc); const tw = .5 + .5 * Math.sin(t * 2 + p.ph * 3);
    cx.fillStyle = p.w > .93 ? `rgba(255,255,255,${.6 + .4 * tw})` : `rgb(${90 + p.w * 80 | 0},${190 + p.w * 50 | 0},${235 + tw * 20 | 0})`;
    cx.fillRect(P.X, P.Y, 1.8 * DPR * P.k, 1.8 * DPR * P.k);
  });

  GIFTS.forEach(g => shadow(g, gift));

  /* tree particles: back half, gifts back, front half, gifts front */
  const tp = needles.filter(n => n.u <= grow).map(n => {
    const o = pj({}, Math.cos(n.a) * n.r, n.u * TH, Math.sin(n.a) * n.r); o.n = n;
    o.sh = Math.max(0, Math.min(5, ((o.d + .6) * 4.2 + (n.u * 1.4)) | 0)); return o;
  });
  const dn = o => { const n = o.n; cx.fillStyle = SHADES[n.c][o.sh]; const s = n.s * DPR * o.k * (1 + .35 * Math.sin(t * 2 + n.ph)); cx.fillRect(o.X, o.Y, s, s); };
  tp.forEach(o => { if (o.d < 0) dn(o); });
  const gl = GIFTS.map(g => ({ g, d: giftDepth(g) })).sort((a, b) => a.d - b.d);
  gl.forEach(o => { if (o.d < 0 && gift > 0) drawGift(o.g, gift); });
  tp.forEach(o => { if (o.d >= 0) dn(o); });
  gl.forEach(o => { if (o.d >= 0 && gift > 0) drawGift(o.g, gift); });

  /* garland */
  const gn = garland.length * gar | 0;
  for (let i = 0; i < gn; i++) {
    const g = garland[i]; pj(P, Math.cos(g.a) * g.r, g.u * TH + g.j, Math.sin(g.a) * g.r);
    const lt = .55 + .45 * P.d; cx.fillStyle = `rgb(${200 * lt + 40 | 0},${25 * lt | 0},${35 * lt | 0})`;
    cx.fillRect(P.X, P.Y, 2.6 * DPR * P.k, 2.6 * DPR * P.k);
  }

  /* glowing ornaments + twinkle lights (additive) */
  cx.globalCompositeOperation = "lighter";
  if (glow > 0) {
    lights.forEach(l => {
      pj(P, Math.cos(l.a) * l.r, l.u * TH, Math.sin(l.a) * l.r); if (P.d < -.35) return;
      const tw = .5 + .5 * Math.sin(t * 3 + l.ph * 5), r = 9 * DPR * P.k * (.6 + tw * .6);
      cx.globalAlpha = glow * (.35 + .65 * tw) * (P.d < 0 ? .45 : 1); cx.drawImage(sprite(l.c), P.X - r, P.Y - r, r * 2, r * 2);
    });
  }
  orbs.forEach((o, i) => {
    if (i / orbs.length > gar) return;
    pj(P, Math.cos(o.a) * o.r, o.u * TH, Math.sin(o.a) * o.r);
    const back = P.d < 0, rr = (o.big ? 6 : 4) * DPR * P.k;
    cx.globalCompositeOperation = "source-over"; cx.globalAlpha = back ? .55 : 1; cx.fillStyle = o.c;
    cx.beginPath(); cx.arc(P.X, P.Y, rr, 0, 6.3); cx.fill();
    cx.fillStyle = "rgba(255,255,255,.75)"; cx.beginPath(); cx.arc(P.X - rr * .3, P.Y - rr * .3, rr * .3, 0, 6.3); cx.fill();   // highlight
    if (glow > 0) {
      cx.globalCompositeOperation = "lighter";
      const tw = .55 + .45 * Math.sin(t * 2.4 + o.ph), R = (o.big ? 34 : 22) * DPR * P.k * glow * (.8 + .3 * tw);
      cx.globalAlpha = (back ? .4 : .9) * tw; cx.drawImage(sprite(o.c), P.X - R, P.Y - R, R * 2, R * 2);
    }
  });
  cx.globalCompositeOperation = "lighter";

  /* rising magic dust */
  if (glow > 0) dust.forEach(d => {
    d.u += d.v * dt; if (d.u > 1) { d.u = 0; d.a = Math.random() * 6.283; }
    pj(P, Math.cos(d.a + d.u * 5) * (rim(d.u) + .12), d.u * TH, Math.sin(d.a + d.u * 5) * (rim(d.u) + .12));
    const r = 7 * DPR * P.k; cx.globalAlpha = glow * Math.sin(d.u * 3.14) * (.5 + .5 * Math.sin(t * 6 + d.ph)); cx.drawImage(sprite("#ffd96b"), P.X - r, P.Y - r, r * 2, r * 2);
  });

  /* star on top: spins in 3D, glows, flares */
  const top = pj({}, 0, TH + .035, 0), pulse = 1 + .1 * Math.sin(t * 4), sa = ease(t / 2), sx = Math.cos(t * 1.5);
  const R = 70 * DPR * pulse * sa; cx.globalAlpha = .9; cx.drawImage(sprite("#ffc93c"), top.X - R, top.Y - R, R * 2, R * 2);
  cx.globalCompositeOperation = "source-over"; cx.globalAlpha = 1;
  cx.save(); cx.translate(top.X, top.Y); cx.scale(Math.max(.25, Math.abs(sx)), 1);
  cx.fillStyle = "#ffd23f"; cx.shadowColor = "#ffb400"; cx.shadowBlur = 20 * DPR; cx.beginPath();
  for (let i = 0; i < 10; i++) { const r = (i % 2 ? 7 : 17) * DPR * sa, a = i * Math.PI / 5 - Math.PI / 2; cx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
  cx.fill(); cx.restore(); cx.shadowBlur = 0;
  cx.globalCompositeOperation = "lighter"; cx.globalAlpha = .5 * glow; cx.fillStyle = "#fff";
  const fl = (30 + 10 * Math.sin(t * 5)) * DPR; cx.fillRect(top.X - fl, top.Y - .6 * DPR, fl * 2, 1.2 * DPR); cx.fillRect(top.X - .6 * DPR, top.Y - fl, 1.2 * DPR, fl * 2);
  cx.globalCompositeOperation = "source-over"; cx.globalAlpha = 1;

  /* foreground snow (big, soft, in front of the tree) */
  cx.globalCompositeOperation = "lighter";
  NEAR.forEach(n => { n.y += n.v * dt; if (n.y > 1.05) { n.y = -.05; n.x = Math.random(); } const r = n.r * DPR; cx.globalAlpha = .35; cx.drawImage(sprite("#ffffff"), (n.x + Math.sin(t * .8 + n.p) * .03) * W - r, n.y * H - r, r * 2, r * 2); });
  cx.globalCompositeOperation = "source-over"; cx.globalAlpha = 1;

  if (t > 10 && !phase) { phase = 1; $("#btn-open").classList.remove("hidden"); }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

$("#btn-open").onclick = () => show("scene-wrap");
$("#scene-tree").addEventListener("dblclick", () => show("scene-wrap")); // shortcut

/* ---------- 2. Pull the ribbon ---------- */
const BOWSVG = `<svg viewBox="0 0 230 150" xmlns="http://www.w3.org/2000/svg">
<defs>
 <radialGradient id="bl" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#ff7a6e"/><stop offset=".5" stop-color="#d9302c"/><stop offset="1" stop-color="#7a0c09"/></radialGradient>
 <linearGradient id="bt" x1="0" x2="1"><stop offset="0" stop-color="#8d100c"/><stop offset=".5" stop-color="#f0453d"/><stop offset="1" stop-color="#8d100c"/></linearGradient>
</defs>
<path d="M108 78 L82 142 L98 133 L106 148 L124 84Z" fill="url(#bt)" stroke="#6d0a07" stroke-width="2"/>
<path d="M122 78 L148 142 L132 133 L124 148 L106 84Z" fill="url(#bt)" stroke="#6d0a07" stroke-width="2"/>
<g stroke="#6d0a07" stroke-width="2.5">
 <ellipse cx="62" cy="52" rx="48" ry="30" transform="rotate(-18 62 52)" fill="url(#bl)"/>
 <ellipse cx="168" cy="52" rx="48" ry="30" transform="rotate(18 168 52)" fill="url(#bl)"/>
 <ellipse cx="86" cy="38" rx="30" ry="17" transform="rotate(-38 86 38)" fill="url(#bl)"/>
 <ellipse cx="144" cy="38" rx="30" ry="17" transform="rotate(38 144 38)" fill="url(#bl)"/>
</g>
<g fill="#5a0805" opacity=".35"><ellipse cx="66" cy="54" rx="30" ry="12" transform="rotate(-18 66 54)"/><ellipse cx="164" cy="54" rx="30" ry="12" transform="rotate(18 164 54)"/></g>
<g fill="#fff" opacity=".35"><ellipse cx="48" cy="40" rx="18" ry="4" transform="rotate(-22 48 40)"/><ellipse cx="182" cy="40" rx="18" ry="4" transform="rotate(22 182 40)"/></g>
<circle cx="115" cy="68" r="16" fill="url(#bl)" stroke="#6d0a07" stroke-width="2.5"/><ellipse cx="110" cy="62" rx="6" ry="3.5" fill="#fff" opacity=".55"/>
</svg>`;
function burst(x, y, n, confetti) {
  const C = ["#ffd24a", "#ff4d4d", "#4dd2ff", "#7dff6b", "#ff7be5", "#fff"];
  for (let i = 0; i < n; i++) {
    const e = document.createElement("i"), a = Math.random() * 6.283, d = 80 + Math.random() * (confetti ? 360 : 140);
    e.className = "spark" + (confetti ? "" : " round");
    e.style.cssText = `--x:${x}px;--y:${y}px;--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d + (confetti ? 120 : 0)}px;--r:${Math.random() * 720 - 360}deg;--s:${4 + Math.random() * 7}px;--c:${C[i % 6]};--t:${.9 + Math.random() * .9}s`;
    document.body.appendChild(e); setTimeout(() => e.remove(), 1900);
  }
}
const bow = $("#bow"), wrap = $("#scene-wrap"); bow.innerHTML = BOWSVG;
let drag = null;
bow.addEventListener("pointerdown", e => { drag = { x: e.clientX, y: e.clientY }; bow.classList.add("pulling"); bow.setPointerCapture(e.pointerId); });
bow.addEventListener("pointermove", e => {
  if (!drag) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  bow.style.transform = `translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) rotate(${dx / 12}deg)`;
  if (Math.hypot(dx, dy) > 110) openWrap();
});
bow.addEventListener("pointerup", () => { if (!drag) return; drag = null; bow.classList.remove("pulling"); bow.style.transform = ""; });
let wrapOpened = false;
function openWrap() {
  if (wrapOpened) return; wrapOpened = true; drag = null;
  bow.style.transform = ""; wrap.classList.add("opened"); burst(innerWidth / 2, innerHeight / 2, 90, true);
  setTimeout(() => show("scene-pick"), 1300);
}
$(".wrap-hint").addEventListener("click", openWrap);

/* ---------- 3. Pick a gift ---------- */
const PAL = [
  { m: "#c92138", l: "#ff7582", d: "#8a1528", r: "#18834c", rl: "#93edaa", rd: "#0b5530", pat: 1 },
  { m: "#23804e", l: "#73d79a", d: "#0e5032", r: "#d5223b", rl: "#ffb0b8", rd: "#921529", pat: 2 },
  { m: "#f5ead1", l: "#fffdf5", d: "#bfaa7a", r: "#c91d36", rl: "#fff1b8", rd: "#881329", pat: 1 },
];
const giftSVG = a => {
  const p = PAL[a % 3], pt = [`<circle cx="7" cy="7" r="2.2" fill="${p.r}"/>`, `<path d="M0 14L14 0" stroke="${p.r}" stroke-width="3"/>`, `<path d="M7 2v10M2 7h10" stroke="${p.r}" stroke-width="2"/>`][p.pat];
  return `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
<defs>
 <linearGradient id="f${a}" x1="0" x2="1"><stop offset="0" stop-color="${p.l}"/><stop offset=".4" stop-color="${p.m}"/><stop offset="1" stop-color="${p.d}"/></linearGradient>
 <linearGradient id="r${a}" x1="0" x2="1"><stop offset="0" stop-color="${p.rd}"/><stop offset=".3" stop-color="${p.rl}"/><stop offset=".6" stop-color="${p.r}"/><stop offset="1" stop-color="${p.rd}"/></linearGradient>
 <radialGradient id="b${a}" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="${p.rl}"/><stop offset=".55" stop-color="${p.r}"/><stop offset="1" stop-color="${p.rd}"/></radialGradient>
 <pattern id="p${a}" width="14" height="14" patternUnits="userSpaceOnUse">${pt}</pattern>
 <radialGradient id="g${a}"><stop offset="0" stop-color="#000" stop-opacity=".45"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
</defs>
<ellipse cx="100" cy="186" rx="86" ry="11" fill="url(#g${a})"/>
<polygon points="22,102 122,102 122,182 22,182" fill="url(#f${a})"/>
<polygon points="122,102 170,80 170,160 122,182" fill="${p.d}"/>
<g opacity=".22"><polygon points="22,102 122,102 122,182 22,182" fill="url(#p${a})"/><polygon points="122,102 170,80 170,160 122,182" fill="url(#p${a})"/></g>
<polygon points="22,102 62,102 42,182 22,182" fill="#fff" opacity=".13"/>
<polygon points="62,102 82,102 82,182 62,182" fill="url(#r${a})"/>
<polygon points="141,93 151,89 151,169 141,173" fill="${p.rd}"/>
<polygon points="122,102 170,80 170,160 122,182" fill="#000" opacity=".18"/>
<polygon points="16,84 128,84 128,102 16,102" fill="url(#f${a})"/><polygon points="128,84 176,62 176,80 128,102" fill="${p.d}"/>
<polygon points="16,84 128,84 176,62 64,62" fill="${p.l}"/>
<g opacity=".22"><polygon points="16,84 128,84 176,62 64,62" fill="url(#p${a})"/></g>
<polygon points="16,84 128,84 128,88 16,88" fill="#fff" opacity=".25"/>
<polygon points="62,84 82,84 82,102 62,102" fill="url(#r${a})"/><polygon points="62,84 82,84 130,62 110,62" fill="${p.rl}"/>
<polygon points="35,75 147,75 157,71 45,71" fill="${p.rl}"/><polygon points="147,75 157,71 157,89 147,93" fill="${p.rd}"/>
<polygon points="128,84 176,62 176,80 128,102" fill="#000" opacity=".15"/>
<g stroke="${p.rd}" stroke-width="1.6">
 <path d="M96 70 L70 100 L82 104 L100 78Z" fill="url(#r${a})"/><path d="M96 70 L124 98 L112 104 L94 78Z" fill="url(#r${a})"/>
 <ellipse cx="72" cy="56" rx="25" ry="14" transform="rotate(-24 72 56)" fill="url(#b${a})"/><ellipse cx="120" cy="56" rx="25" ry="14" transform="rotate(24 120 56)" fill="url(#b${a})"/>
 <ellipse cx="84" cy="48" rx="15" ry="8" transform="rotate(-55 84 48)" fill="url(#b${a})"/><ellipse cx="108" cy="48" rx="15" ry="8" transform="rotate(55 108 48)" fill="url(#b${a})"/>
 <circle cx="96" cy="64" r="9" fill="url(#b${a})"/></g>
<ellipse cx="92" cy="61" rx="3.5" ry="2" fill="#fff" opacity=".8"/>
<path class="sp" d="M178 28l3 9 9 3-9 3-3 9-3-9-9-3 9-3z" fill="#fff"/><path class="sp" style="animation-delay:-.9s" d="M20 56l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="#fff"/>
</svg>`;
};
const targets = ["scene-globe", "scene-book", "scene-letter"];
const giftBox = $("#gifts");
targets.forEach((id, i) => {
  const b = document.createElement("button");
  b.className = "gift"; b.setAttribute("aria-label", "Open gift " + (i + 1));
  b.innerHTML = giftSVG(i);
  b.onclick = () => {
    if (b.classList.contains("pop")) return;
    const r = b.getBoundingClientRect(); b.classList.add("pop"); burst(r.left + r.width / 2, r.top + r.height / 2, 40, false);
    setTimeout(() => { b.classList.remove("pop"); show(id); if (id === "scene-letter") typeLetter(); }, 520);
  };
  giftBox.appendChild(b);
});
$$("[data-back]").forEach(b => b.onclick = () => show("scene-pick"));

/* ---------- Gift 1: snow globe ---------- */
const gc = $("#globe-snow"), gx = gc.getContext("2d");
const GS = $("#scene-globe"), gw = $(".globe-wrap");
gc.width = gc.height = 520;
const gflakes = Array.from({ length: 230 }, () => { const b = rand(.35, 1.1); return { x: rand(0, 260), y: rand(0, 260), vx: 0, vy: b, b, s: rand(.9, 3.2), p: rand(0, 6) }; });
let tx = 0, ty = 0, cxn = 0, cyn = 0, shk = 0, held = false, lastP = null, gAct = false;
GS.addEventListener("pointermove", e => {
  tx = (e.clientX / innerWidth - .5) * 2; ty = (e.clientY / innerHeight - .5) * 2;
  if (held && lastP) shk = Math.min(14, shk + Math.hypot(e.clientX - lastP.x, e.clientY - lastP.y) * .08);
  if (held) lastP = { x: e.clientX, y: e.clientY };
});
gw.addEventListener("pointerdown", e => { held = true; lastP = { x: e.clientX, y: e.clientY }; shk = Math.min(14, shk + 5); gw.classList.add("grab"); });
addEventListener("pointerup", () => { held = false; gw.classList.remove("grab"); });
addEventListener("deviceorientation", e => { if (e.gamma == null) return; tx = Math.max(-1, Math.min(1, e.gamma / 30)); ty = Math.max(-1, Math.min(1, (e.beta - 45) / 30)); });
(function globeLoop(t) {
  const on = GS.classList.contains("active"); if (on && !gAct) shk = 9; gAct = on;
  if (on) {
    cxn += (tx - cxn) * .08; cyn += (ty - cyn) * .08;
    gw.style.transform = `perspective(1100px) rotateY(${cxn * 12}deg) rotateX(${-cyn * 8}deg)`;
    GS.style.setProperty("--tx", cxn.toFixed(3)); GS.style.setProperty("--ty", cyn.toFixed(3));
    gx.setTransform(2, 0, 0, 2, 0, 0); gx.clearRect(0, 0, 260, 260); gx.fillStyle = "#fff";
    const boost = shk > .05;
    gflakes.forEach(f => {
      if (boost) { f.vx += rand(-1, 1) * shk * .25; f.vy += rand(-1.4, .5) * shk * .25; }
      f.vx *= .97; f.vy += (f.b - f.vy) * .03;
      f.x += f.vx + Math.sin(t / 700 + f.p) * .35; f.y += f.vy;
      if (f.y > 262) f.y = -4; if (f.y < -6) f.y = 262; if (f.x > 264) f.x = -4; if (f.x < -4) f.x = 264;
      gx.globalAlpha = .45 + .55 * f.s / 3.2; gx.beginPath(); gx.arc(f.x, f.y, f.s, 0, 6.3); gx.fill();
    });
    gx.globalAlpha = 1; if (boost) shk *= .96;
  }
  requestAnimationFrame(globeLoop);
})(0);

/* ---------- Gift 1: pro snow-globe scene (village, snowmen, music-box base) ---------- */
const pine = (x, y, h, c = "#1f7a45") => `<g transform="translate(${x} ${y})"><rect x="-3" y="0" width="6" height="${h * .12}" fill="#5a3a22"/><polygon points="0,${-h} ${h * .36},${-h * .45} ${-h * .36},${-h * .45}" fill="${c}"/><polygon points="0,${-h * .75} ${h * .46},${-h * .1} ${-h * .46},${-h * .1}" fill="${c}"/><polygon points="0,${-h * .45} ${h * .56},${h * .06} ${-h * .56},${h * .06}" fill="${c}"/><path d="M${-h * .2} ${-h * .55}q${h * .2} ${h * .1} ${h * .4} 0M${-h * .3} ${-h * .2}q${h * .3} ${h * .12} ${h * .6} 0" stroke="#fff" stroke-width="2.4" fill="none" opacity=".85"/></g>`;
const house = (x, y, w, c) => `<g transform="translate(${x} ${y})"><rect x="0" y="0" width="${w}" height="${w * .6}" fill="${c}"/><polygon points="${-w * .08},0 ${w / 2},${-w * .42} ${w * 1.08},0" fill="#f3f8ff"/><path d="M${-w * .08} 0L${w / 2} ${-w * .42} ${w * 1.08} 0" stroke="#b9573a" stroke-width="3" fill="none"/><rect x="${w * .14}" y="${w * .14}" width="${w * .22}" height="${w * .22}" fill="#ffd36e"/><rect x="${w * .6}" y="${w * .14}" width="${w * .22}" height="${w * .22}" fill="#ffd36e"/><rect x="${w * .42}" y="${w * .3}" width="${w * .16}" height="${w * .3}" fill="#6b3a22"/><rect x="${w * .72}" y="${-w * .4}" width="${w * .1}" height="${w * .24}" fill="#8a4a32"/></g>`;
const snowman = (x, y, sc, hat, sc2) => `<g transform="translate(${x} ${y}) scale(${sc})"><circle cx="0" cy="-14" r="16" fill="#fff" stroke="#c7dcee" stroke-width="1.5"/><circle cx="0" cy="-38" r="12" fill="#fff" stroke="#c7dcee" stroke-width="1.5"/>
<circle cx="-4" cy="-40" r="1.6" fill="#222"/><circle cx="4" cy="-40" r="1.6" fill="#222"/><polygon points="0,-37 9,-35 0,-34" fill="#f08a12"/><circle cx="0" cy="-16" r="1.8" fill="#222"/><circle cx="0" cy="-9" r="1.8" fill="#222"/>
<path d="M-13 -29q13 7 26 0l-1 7q-12 6 -24 0z" fill="${sc2}"/><path d="M8 -26l4 14 5-2-3-12z" fill="${sc2}"/>
${hat ? `<rect x="-11" y="-62" width="22" height="18" fill="#222"/><rect x="-16" y="-48" width="32" height="5" fill="#222"/><rect x="-11" y="-52" width="22" height="4" fill="#d62839"/>` : `<path d="M-12 -46q12 -20 24 0z" fill="#d62839"/><circle cx="0" cy="-60" r="4" fill="#fff"/><rect x="-13" y="-48" width="26" height="5" rx="2" fill="#fff"/>`}
<path d="M-14 -20l-17 -8M14 -20l17 -8" stroke="#6b3a22" stroke-width="2.5" stroke-linecap="round"/></g>`;
const GLOBE_SVG = `<svg class="scene-art" viewBox="0 0 300 300" xmlns="http://www.w3.org/2000/svg">
<defs>
 <linearGradient id="gsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14224f"/><stop offset=".5" stop-color="#2d4f94"/><stop offset=".78" stop-color="#bcd9f0"/><stop offset="1" stop-color="#f4fbff"/></linearGradient>
 <radialGradient id="gmoon"><stop offset="0" stop-color="#fffbe0"/><stop offset="1" stop-color="#fffbe000"/></radialGradient>
 <linearGradient id="gglass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".25" stop-color="#fff" stop-opacity="0"/></linearGradient>
</defs>
<rect width="300" height="300" fill="url(#gsky)"/><g class="L1">
<circle cx="68" cy="48" r="26" fill="url(#gmoon)"/><circle cx="68" cy="48" r="13" fill="#fff6c8"/><circle cx="73" cy="45" r="11" fill="#2a447f"/>
<g fill="#fff" opacity=".8"><circle cx="150" cy="30" r="1.4"/><circle cx="210" cy="55" r="1.2"/><circle cx="120" cy="70" r="1"/><circle cx="240" cy="95" r="1.3"/></g>
</g><g class="L2">${pine(62, 168, 70, "#1b6b40")}${pine(240, 170, 62, "#1b6b40")}${pine(150, 150, 82, "#237a48")}
${house(36, 150, 62, "#c4623f")}
<g transform="translate(212 150)"><rect x="0" y="-10" width="30" height="48" fill="#e9e1d2"/><polygon points="-3,-10 15,-52 33,-10" fill="#a8442f"/><rect x="11" y="-4" width="8" height="12" fill="#ffd36e"/><rect x="12" y="-64" width="6" height="14" fill="#8a4a32"/></g>
<g transform="translate(203 186)"><rect x="-1" y="-30" width="3" height="30" fill="#333"/><rect x="-6" y="-42" width="13" height="13" rx="2" fill="#ffe08a"/><circle cx="0" cy="-36" r="13" fill="#ffe08a" opacity=".35"/></g>
</g><g class="L3"><path d="M-10 225Q60 188 150 206T310 196V300H-10Z" fill="#fff"/><path d="M-10 250Q90 226 180 244T310 236V300H-10Z" fill="#e6f3fb"/>
<g fill="#fff" stroke="#c7dcee" stroke-width="1.5"><ellipse cx="38" cy="236" rx="26" ry="8"/><ellipse cx="262" cy="232" rx="24" ry="7"/></g>
${snowman(122, 252, 1.25, true, "#2e8b57")}${snowman(176, 254, 1.2, false, "#d62839")}
<g transform="translate(212 252)"><rect x="0" y="-12" width="18" height="12" fill="#d62839"/><rect x="7" y="-12" width="4" height="12" fill="#ffd24a"/></g>
<g transform="translate(78 256)"><rect x="0" y="-9" width="13" height="9" fill="#2b6cff"/><rect x="5" y="-9" width="3" height="9" fill="#fff"/></g>
</g><ellipse cx="150" cy="150" rx="150" ry="150" fill="url(#gglass)"/>
</svg>`;
$(".globe").insertAdjacentHTML("afterbegin", GLOBE_SVG);
$("#scene-globe .pines").outerHTML = `<svg class="pine-row" viewBox="0 0 1200 120" preserveAspectRatio="xMidYMin slice">${Array.from({ length: 22 }, (_, i) => pine(30 + i * 56 + (i % 3) * 7, 100 - (i % 4) * 10, 72 + (i % 5) * 9, i % 2 ? "#1f7a45" : "#2a8a52")).join("")}</svg>`;
$(".globe-base").innerHTML = `<i class="rim"></i><span>Merry Christmas</span><b class="holly l">🌿</b><b class="holly r">🌿</b><u class="berry l"></u><u class="berry r"></u>`;
/* ---------- Gift 2: memory book photos ---------- */
const colors = ["#9fd6ea", "#ffd1dc", "#c9f0d4", "#ffe6a7"];
$$("img[data-photo]").forEach(img => {
  const n = img.dataset.photo;
  img.src = `assets/photos/${n}.${PHOTO_EXT}`;
  img.onerror = () => {
    img.onerror = null;
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><rect width='300' height='300' fill='${colors[n % 4]}'/><text x='150' y='160' font-size='46' text-anchor='middle' fill='#fff'>♡ ${n}</text></svg>`;
    img.src = "data:image/svg+xml," + encodeURIComponent(svg);
  };
});

/* ---------- Gift 3: typed letter ---------- */
let typing = 0;
function typeLetter() {
  const el = $("#letter-text"); el.textContent = ""; const id = ++typing; let i = 0;
  (function step() {
    if (id !== typing) return;
    el.textContent = LETTER.slice(0, ++i);
    if (i < LETTER.length) setTimeout(step, 38);
  })();
}
/* PRO add-on: load AFTER script.js */
(() => {
  const add = (tag, attrs) => Object.assign(document.head.appendChild(document.createElement(tag)), attrs);
  add("link", { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&display=swap" });
  add("link", { rel: "stylesheet", href: "pro.css" });

  /* aurora + bokeh layer on every themed page */
  document.querySelectorAll(".scene.snowy, #scene-globe").forEach(s => {
    const fx = document.createElement("div"); fx.className = "fx"; fx.setAttribute("aria-hidden", "true");
    s.prepend(fx);
  });

  /* golden sparkle trail following the cursor / finger */
  let last = 0;
  addEventListener("pointermove", e => {
    const now = performance.now(); if (now - last < 45) return; last = now;
    const t = document.createElement("span"); t.className = "trail";
    t.textContent = Math.random() > .5 ? "✦" : "✧";
    t.style.left = e.clientX + "px"; t.style.top = e.clientY + "px";
    t.style.fontSize = 8 + Math.random() * 12 + "px";
    t.style.setProperty("--dx", Math.random() * 40 - 20 + "px");
    document.body.appendChild(t); setTimeout(() => t.remove(), 900);
  });
  /* PRO add-on: loads AFTER script.js */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* =========================================================
     EDIT THESE: title + message for each of the 7 photos
     ========================================================= */
  const MEMORIES = [
    { t: "Where it all began", m: "I still smile when I think about this day.\nI didn't know it yet, but my whole world was about to change." },
    { t: "My favourite smile", m: "Of all the things I love about you,\nthis smile is the one that gets me every single time." },
    { t: "Just us being us", m: "No plans, no rush, no filter.\nThese are the moments I'd choose over anything." },
    { t: "Laughing until it hurts", m: "You are the only person who can make me laugh\nuntil I forget every bad day I ever had." },
    { t: "Adventures with you", m: "Wherever we go, it feels like home\nas long as you're next to me." },
    { t: "Cozy and warm", m: "Cold outside, but with you\nit always feels like the warmest place on earth." },
    { t: "And many more to come", m: "This is only the beginning of our story.\nI can't wait to make a thousand more memories with you. ♡" }
  ];
  /* ========================================================= */

  /* aurora/vignette layer on every themed page */
  $$(".scene.snowy").forEach(s => {
    const fx = document.createElement("div"); fx.className = "fx"; fx.setAttribute("aria-hidden", "true"); s.prepend(fx);
  });

  /* golden sparkle trail */
  let last = 0;
  addEventListener("pointermove", e => {
    const now = performance.now(); if (now - last < 80) return; last = now;
    const t = document.createElement("span"); t.className = "trail";
    t.textContent = Math.random() > .5 ? "✦" : "✧";
    t.style.left = e.clientX + "px"; t.style.top = e.clientY + "px";
    t.style.fontSize = 8 + Math.random() * 12 + "px";
    t.style.setProperty("--dx", Math.random() * 40 - 20 + "px");
    document.body.appendChild(t); setTimeout(() => t.remove(), 900);
  });

  /* music button */
  const m = $("#background-music");
  if (m) {
    const b = document.createElement("button"); b.id = "music-btn"; b.setAttribute("aria-label", "Toggle music");
    const sync = () => b.textContent = m.paused ? "🔇" : "🎵";
    b.onclick = e => { e.stopPropagation(); m.paused ? m.play() : m.pause(); };
    m.addEventListener("play", sync); m.addEventListener("pause", sync); sync();
    document.body.appendChild(b);
  }

  /* floating hearts (book + letter pages) */
  const hl = $("#float-hearts");
  function heart(x) {
    const h = document.createElement("span"); h.className = "fh"; h.textContent = Math.random() > .3 ? "♥" : "♡";
    h.style.left = (x ?? Math.random() * 100) + (x == null ? "vw" : "px");
    h.style.fontSize = 12 + Math.random() * 22 + "px";
    h.style.setProperty("--dx", Math.random() * 120 - 60 + "px");
    h.style.setProperty("--r", Math.random() * 60 - 30 + "deg");
    h.style.animationDuration = 6 + Math.random() * 5 + "s";
    hl.appendChild(h); setTimeout(() => h.remove(), 11500);
  }
  setInterval(() => {
    if (document.hidden) return;
    if ($("#scene-book.active") || $("#scene-letter.active") || $("#lb.on")) heart();
  }, 700);

  /* 3D tilt on memory-book photos */
  $$(".book img[data-photo]").forEach(img => {
    img.addEventListener("pointermove", e => {
      const r = img.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      img.style.setProperty("--ry", x * 22 + "deg"); img.style.setProperty("--rx", -y * 22 + "deg");
    });
    img.addEventListener("pointerleave", () => { img.style.setProperty("--ry", "0deg"); img.style.setProperty("--rx", "0deg"); });
  });

  /* ---------- Lightbox ---------- */
  const lb = $("#lb"), lbImg = $("#lb-img"), lbPhoto = $(".lb-photo"), msg = $("#lb-msg"), dots = $("#lb-dots");
  dots.innerHTML = MEMORIES.map(() => "<i></i>").join("");
  let cur = 0, tid = 0;

  function type(text) {
    const id = ++tid; let i = 0; msg.textContent = ""; msg.classList.add("typing");
    (function step() {
      if (id !== tid) return;
      msg.textContent = text.slice(0, ++i);
      if (i < text.length) setTimeout(step, 28); else msg.classList.remove("typing");
    })();
  }
  function open(i) {
    cur = (i + MEMORIES.length) % MEMORIES.length;
    const src = $(`.book img[data-photo="${cur + 1}"]`);
    lbImg.style.opacity = 0;
    setTimeout(() => { lbImg.src = src.currentSrc || src.src; lbImg.style.opacity = 1; }, 120);
    lbImg.style.transition = "opacity .3s";
    $("#lb-num").textContent = `Memory ${cur + 1} of ${MEMORIES.length}`;
    $("#lb-title").textContent = MEMORIES[cur].t;
    $$("i", dots).forEach((d, k) => d.classList.toggle("on", k === cur));
    type(MEMORIES[cur].m);
    lb.classList.add("on"); lb.setAttribute("aria-hidden", "false");
  }
  function close() { lb.classList.remove("on"); lb.setAttribute("aria-hidden", "true"); tid++; }

  $$(".book img[data-photo]").forEach(img => img.addEventListener("click", e => {
    e.stopPropagation(); open(+img.dataset.photo - 1);
    for (let k = 0; k < 14; k++) setTimeout(() => heart(e.clientX + Math.random() * 80 - 40), k * 40);
  }));
  $("#lb-close").onclick = close;
  $("#lb-prev").onclick = () => open(cur - 1);
  $("#lb-next").onclick = () => open(cur + 1);
  lb.addEventListener("click", e => { if (e.target === lb) close(); });
  addEventListener("keydown", e => {
    if (!lb.classList.contains("on")) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowLeft") open(cur - 1);
    if (e.key === "ArrowRight") open(cur + 1);
  });
  /* swipe on mobile */
  let sx = null;
  lb.addEventListener("pointerdown", e => sx = e.clientX);
  lb.addEventListener("pointerup", e => {
    if (sx == null) return; const dx = e.clientX - sx; sx = null;
    if (Math.abs(dx) > 70) open(cur + (dx < 0 ? 1 : -1));
  });
  /* 3D tilt + moving glare on the big photo */
  lb.addEventListener("pointermove", e => {
    const r = lbPhoto.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    const cx = Math.max(-.8, Math.min(.8, x)), cy = Math.max(-.8, Math.min(.8, y));
    lbPhoto.style.setProperty("--ry", cx * 18 + "deg"); lbPhoto.style.setProperty("--rx", -cy * 18 + "deg");
    lbPhoto.style.setProperty("--gx", (x + .5) * 100 + "%"); lbPhoto.style.setProperty("--gy", (y + .5) * 100 + "%");
  });
  lb.addEventListener("pointerleave", () => { lbPhoto.style.setProperty("--ry", "0deg"); lbPhoto.style.setProperty("--rx", "0deg"); });
})();

/* ===== GIFT 1: snow globe polish ===== */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const scene = $("#scene-globe"), gw = $(".globe-wrap", scene), globe = $(".globe", scene), base = $(".globe-base", scene);
  scene.insertAdjacentHTML("beforeend", '<h2 class="globe-title">Our Little Snow Globe</h2>');
  $(".fx", scene)?.insertAdjacentHTML("beforeend", '<i class="spot"></i>');
  base.insertAdjacentHTML("beforeend", '<em class="key"></em>');
  gw.insertAdjacentHTML("beforeend", '<p class="globe-hint">Drag to spin · Tap to shake ❄</p>');

  /* bubbles take turns glowing (on phones, one message at a time) */
  const bs = $$(".bubble", scene); let bi = 0;
  const cyc = () => { bs.forEach((b, i) => b.classList.toggle("on", i === bi)); bi = (bi + 1) % bs.length; };
  cyc(); setInterval(() => { if (scene.classList.contains("active")) cyc(); }, 3600);

  /* gold glitter swirling inside the glass */
  const cv = document.createElement("canvas"); cv.className = "glit"; cv.width = cv.height = 520; globe.appendChild(cv);
  const c = cv.getContext("2d"), COL = ["255,224,140", "255,255,255", "255,170,200", "170,220,255"]; let ps = [];
  function spawn(n, burst) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * 110;
      ps.push({ x: 130 + Math.cos(a) * r, y: 130 + Math.sin(a) * r, vx: (Math.random() - .5) * (burst ? 5 : .6), vy: (Math.random() - .8) * (burst ? 5 : .6),
        l: 1, d: .008 + Math.random() * .012, s: 1 + Math.random() * 2.4, c: COL[(Math.random() * 4) | 0] });
    }
    if (ps.length > 260) ps.splice(0, ps.length - 260);
  }
  let was = false;
  (function loop() {
    const on = scene.classList.contains("active");
    if (on) {
      if (!was) spawn(60, true);
      if (Math.random() < .08) spawn(1, false);
      c.setTransform(2, 0, 0, 2, 0, 0); c.clearRect(0, 0, 260, 260); c.globalCompositeOperation = "lighter";
      ps = ps.filter(p => p.l > 0);
      ps.forEach(p => {
        p.x += p.vx; p.y += p.vy; p.vy += .02; p.vx *= .98; p.l -= p.d;
        c.fillStyle = `rgba(${p.c},${Math.max(0, p.l) * (.5 + .5 * Math.sin(p.l * 30 + p.x))})`;
        c.beginPath(); c.arc(p.x, p.y, p.s, 0, 6.3); c.fill();
      });
    }
    was = on; requestAnimationFrame(loop);
  })();

  /* tap / drag / shake the phone */
  const wob = () => { gw.classList.remove("wob"); void gw.offsetWidth; gw.classList.add("wob"); };
  const shakeIt = () => { try { shk = 14; } catch (e) {} wob(); spawn(40, true); };
  let down = false, lastShake = 0;
  gw.addEventListener("pointerdown", () => { down = true; spawn(30, true); });
  addEventListener("pointerup", () => down = false);
  gw.addEventListener("pointermove", () => { if (down) spawn(2, true); });
  gw.addEventListener("click", shakeIt);
  addEventListener("devicemotion", e => {
    const a = e.accelerationIncludingGravity; if (!a || !scene.classList.contains("active")) return;
    if (Math.abs(Math.hypot(a.x || 0, a.y || 0, a.z || 0) - 9.8) > 14 && performance.now() - lastShake > 600) { lastShake = performance.now(); shakeIt(); }
  });
})();

/* ===== SMOOTHNESS: adaptive quality for the 3D tree ===== */
(() => {
  try {
    const low = innerWidth < 700 || (navigator.hardwareConcurrency || 4) <= 4;
    /* cap pixel ratio (retina screens render up to 4x the pixels for little visual gain) */
    const cap = low ? 1.25 : 1.5;
    removeEventListener("resize", resize);
    resize = function () {
      DPR = Math.min(devicePixelRatio || 1, cap);
      W = cv.width = innerWidth * DPR; H = cv.height = innerHeight * DPR;
      SC = Math.min(H * .42, W * .5); OX = W / 2; OY = H * .74; buildBG();
    };
    addEventListener("resize", resize); resize();
    /* start lighter, then let the frame-time governor trim further if the device struggles */
    needles.length = low ? 4200 : 7500;
    disc.length = low ? 1500 : 2200;
    lights.length = low ? 70 : 100;
    let n = 0, sum = 0, cuts = 0, good = 0, prev = performance.now();
    (function gov(now) {
      const dt = now - prev; prev = now;
      if (document.querySelector("#scene-tree.active") && dt < 200) {
        sum += dt; n++;
        if (n === 45) {
          const avg = sum / n; n = 0; sum = 0;
          if (avg > 22 && cuts < 3) {
            cuts++; good = 0;
            needles.length = Math.max(2500, needles.length * .7 | 0);
            disc.length = Math.max(800, disc.length * .7 | 0);
            lights.length = Math.max(40, lights.length * .7 | 0);
            NEAR.length = Math.max(8, NEAR.length * .6 | 0);
            BOK.length = Math.max(6, BOK.length * .6 | 0);
          } else if (++good >= 3) return;   // stable: stop monitoring
        }
      }
      requestAnimationFrame(gov);
    })(prev);
  } catch (e) { console.warn("perf tweak skipped", e); }
})();

  /* music on/off button */
  const m = document.getElementById("background-music");
  if (m) {
    const b = document.createElement("button"); b.id = "music-btn"; b.setAttribute("aria-label", "Toggle music");
    const sync = () => b.textContent = m.paused ? "🔇" : "🎵";
    b.onclick = e => { e.stopPropagation(); m.paused ? m.play() : m.pause(); };
    m.addEventListener("play", sync); m.addEventListener("pause", sync); sync();
    document.body.appendChild(b);
  }
})();

(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const ss = t => t * t * (3 - 2 * t);
const root = document.documentElement, loader = $('#loader');
const mobile = innerWidth < 760 || matchMedia('(pointer:coarse)').matches;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- skill chips: show which project used a skill ---------- */
const usedEl = $('#usedin'), usedDefault = usedEl.textContent, skillRows = $$('.skills li');
let satHotChip = -1;
$$('.chips .chip').forEach(c => {
  const on = () => { usedEl.textContent = ''; const b = document.createElement('b'); b.textContent = c.textContent; usedEl.append(b, c.dataset.used ? ' used in ' + c.dataset.used : ' is part of my toolkit, though none of my listed projects use it yet.'); satHotChip = skillRows.indexOf(c.closest('li')); };
  const off = () => { usedEl.textContent = usedDefault; satHotChip = -1; };
  ['mouseenter', 'focus', 'click'].forEach(ev => c.addEventListener(ev, on));
  ['mouseleave', 'blur'].forEach(ev => c.addEventListener(ev, off));
});

/* ---------- contact form: opens the visitor's email app with the message filled in ---------- */
const cform = $('#cform');
if (cform) cform.addEventListener('submit', async e => {
  e.preventDefault();
  const msg = $('#formmsg'), btn = $('.send', cform), f = new FormData(cform);
  msg.textContent = 'Sending...'; btn.disabled = true;
  try {
    const r = await fetch('https://formspree.io/f/mljrdqnk', { method: 'POST', body: f, headers: { Accept: 'application/json' } });
    if (!r.ok) throw new Error('bad response');
    cform.reset(); msg.textContent = 'Thanks! Your message has been sent.';
  } catch (err) {
    const body = f.get('message') + '\n\n- ' + f.get('name') + ' (' + f.get('email') + ')';
    msg.textContent = 'Could not send. Opening your email app instead.';
    location.href = 'mailto:bhushanbaviskar663@gmail.com?subject=' + encodeURIComponent(f.get('subject') || 'Message from your portfolio') + '&body=' + encodeURIComponent(body);
  }
  btn.disabled = false;
});

/* ---------- fallback: no WebGL / libraries blocked ---------- */
const hasGL = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl') || c.getContext('experimental-webgl')); } catch (e) { return false; } })();
if (!hasGL || !window.THREE || !window.gsap) {
  if (!/[?&]stay/.test(location.search)) { location.replace('simple/'); return; }   // devices without 3D go to the simple portfolio
  root.classList.remove('loading'); root.classList.add('no-gl'); loader.remove(); return;
}
root.classList.add('gl');

/* ---------- renderer, scene, camera ---------- */
const canvas = $('#scene');
// MSAA is wasted work on high-density screens, where the pixels are already tiny
const renderer = new THREE.WebGLRenderer({ canvas, antialias: !mobile && devicePixelRatio < 2, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.25 : 1.75));
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x000000);
scene.fog = new THREE.FogExp2(0x000000, 0.004);
const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 600);
function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h; camera.fov = w / h < 1 ? 78 : 55; camera.updateProjectionMatrix();
}
addEventListener('resize', resize); resize();

/* ---------- procedural texture helpers (no image files) ---------- */
const canvasTex = (w, h, draw) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t;
};
const mixCol = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), t).getStyle();
// phones get half-size planet textures: same look, a quarter of the pixel work
const TS = mobile ? .5 : 1;
const bands = (c1, c2, c3, seed) => canvasTex(512 * TS, 256 * TS, (x, w, h) => {
  const sc = w / 512;
  for (let y = 0; y < h; y++) {
    const yy = y / sc;
    const n = Math.sin(yy * .07 + seed) + .6 * Math.sin(yy * .23 + seed * 2) + .35 * Math.sin(yy * .61 + seed * 3);
    const t = clamp((n + 1.95) / 3.9, 0, 1);
    x.fillStyle = t < .5 ? mixCol(c1, c2, t * 2) : mixCol(c2, c3, (t - .5) * 2);
    x.fillRect(0, y, w, 1);
  }
  for (let i = 0; i < 40; i++) {
    x.fillStyle = 'rgba(255,255,255,' + Math.random() * .07 + ')';
    x.beginPath(); x.ellipse(Math.random() * w, Math.random() * h, (20 + Math.random() * 50) * sc, (2 + Math.random() * 4) * sc, 0, 0, 7); x.fill();
  }
});
const blobs = (base, cols) => canvasTex(512 * TS, 256 * TS, (x, w, h) => {
  const sc = w / 512;
  x.fillStyle = base; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 170; i++) {
    const px = Math.random() * w, py = Math.random() * h, r = (12 + Math.random() * 40) * sc;
    const g = x.createRadialGradient(px, py, 0, px, py, r);
    g.addColorStop(0, cols[i % cols.length]); g.addColorStop(1, 'rgba(0,0,0,0)');
    x.globalAlpha = .28; x.fillStyle = g; x.fillRect(px - r, py - r, r * 2, r * 2);
  }
});
const ringTex = canvasTex(512, 512, x => {
  for (let r = 166; r <= 256; r++) {
    const a = (.25 + .55 * Math.abs(Math.sin(r * .45) * Math.sin(r * .13 + 1))) * (r > 240 ? (256 - r) / 16 : 1);
    x.strokeStyle = 'rgba(214,178,255,' + a + ')'; x.lineWidth = 1.6;
    x.beginPath(); x.arc(256, 256, r, 0, 7); x.stroke();
  }
});
const dotTex = canvasTex(64, 64, x => {
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, '#fff'); g.addColorStop(.25, 'rgba(255,255,255,.6)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 64, 64);
});
const atmo = (r, c) => new THREE.Mesh(new THREE.SphereGeometry(r * 1.18, 48, 24), new THREE.ShaderMaterial({
  uniforms: { c: { value: new THREE.Color(c) }, k: { value: 1 } },
  vertexShader: 'varying vec3 n;varying vec3 v;void main(){n=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*vec4(position,1.);v=normalize(-m.xyz);gl_Position=projectionMatrix*m;}',
  fragmentShader: 'uniform vec3 c;uniform float k;varying vec3 n;varying vec3 v;void main(){float f=pow(1.-abs(dot(n,v)),2.5);gl_FragColor=vec4(c,f*1.2*k);}',
  transparent: true, blending: THREE.AdditiveBlending, side: THREE.BackSide, depthWrite: false
}));

/* ---------- state ---------- */
const planets = [], glowMats = [], hits = [], satHits = [], satMesh = [];
let man, ringT, galaxy, galGroup, rim, K = [];
const Y = new THREE.Vector3(0, 1, 0);
const state = { intro: reduce ? 0 : 1 };

/* ---------- build stages ---------- */
function buildLights() {
  scene.add(new THREE.AmbientLight(0x4a56c8, .9));
  const key = new THREE.DirectionalLight(0xffffff, 1.1); key.position.set(6, 6, 14); scene.add(key);
  rim = new THREE.PointLight(0x4da6ff, 2.4, 40); rim.position.set(1.5, 2.2, -3.2); scene.add(rim);
  const back = new THREE.PointLight(0x8a5cff, 1.8, 30); back.position.set(-3, 3, 2.5); scene.add(back);
}

function buildGalaxy() {
  // spiral galaxy tilted so the man stands above it
  const N = mobile ? 5000 : 14000, R = 75, B = 4;
  const pos = new Float32Array(N * 3), colr = new Float32Array(N * 3);
  const core = new THREE.Color(0xff6fe0), mid = new THREE.Color(0x8a5cff), edge = new THREE.Color(0x2fa8ff), c = new THREE.Color();
  const rnd = k => Math.pow(Math.random(), 2.5) * (Math.random() < .5 ? -1 : 1) * k;
  for (let i = 0; i < N; i++) {
    const r = Math.pow(Math.random(), 1.5) * R, a = (i % B) / B * Math.PI * 2 + r * .055, s = 2 + r * .12, k = i * 3;
    pos[k] = Math.cos(a) * r + rnd(s);
    pos[k + 1] = rnd(1 + r * .03);
    pos[k + 2] = Math.sin(a) * r + rnd(s);
    c.copy(core).lerp(mid, Math.min(1, r / R * 1.8)).lerp(edge, Math.random() * .45);
    colr[k] = c.r; colr[k + 1] = c.g; colr[k + 2] = c.b;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.BufferAttribute(colr, 3));
  galaxy = new THREE.Points(g, new THREE.PointsMaterial({ size: .42, map: dotTex, vertexColors: true, transparent: true, opacity: .9, depthWrite: false, blending: THREE.AdditiveBlending }));
  galGroup = new THREE.Group(); galGroup.position.set(0, 4, -42); galGroup.rotation.x = .95; galGroup.add(galaxy); scene.add(galGroup);

  // soft nebula glows for depth
  [[-22, 8, -50, 0x6a3bff, 70], [28, 14, -60, 0x1c7bff, 80], [0, -6, -55, 0xff3fd0, 55], [-38, -4, -34, 0x3a5cff, 55]].forEach(([x, y, z, col, sz]) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTex, color: col, transparent: true, opacity: .2, blending: THREE.AdditiveBlending, depthWrite: false }));
    s.position.set(x, y, z); s.scale.setScalar(sz); scene.add(s);
  });
}

function buildStars() {
  // distant stars
  const M = mobile ? 1800 : 4000, sp = new Float32Array(M * 3), v = new THREE.Vector3();
  for (let i = 0; i < M; i++) {
    v.randomDirection ? v.randomDirection() : v.set(Math.random() - .5, Math.random() - .5, Math.random() - .5).normalize();
    v.multiplyScalar(130 + Math.random() * 90);
    const k = i * 3; sp[k] = v.x; sp[k + 1] = v.y; sp[k + 2] = v.z;
  }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  scene.add(new THREE.Points(sg, new THREE.PointsMaterial({ size: .9, map: dotTex, color: 0xbcd0ff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })));
}

function smoothNormals(g) {
  const p = g.attributes.position, n = new Float32Array(p.count * 3), acc = new Map();
  const key = i => Math.round(p.getX(i) * 1e3) + ',' + Math.round(p.getY(i) * 1e3) + ',' + Math.round(p.getZ(i) * 1e3);
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), f = new THREE.Vector3();
  for (let i = 0; i < p.count; i += 3) {
    a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); c.fromBufferAttribute(p, i + 2);
    f.subVectors(c, b).cross(a.clone().sub(b));
    for (let k = 0; k < 3; k++) { const s = key(i + k); (acc.get(s) || acc.set(s, new THREE.Vector3()).get(s)).add(f); }
  }
  for (let i = 0; i < p.count; i++) { const v = acc.get(key(i)).clone().normalize(); n[i * 3] = v.x; n[i * 3 + 1] = v.y; n[i * 3 + 2] = v.z; }
  g.setAttribute('normal', new THREE.BufferAttribute(n, 3)); return g;
}

function buildMan() {
  man = new THREE.Group(); man.position.y = .06;
  const rig = man.userData.rig = {};
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z), Z = V3(0, 0, 1);

  /* reflections: a tiny painted galaxy used as the environment map for the suit and visor */
  let env = null;
  try {
    const envTex = canvasTex(512, 256, (x, w, h) => {
      const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0d0d3a'); g.addColorStop(.5, '#2a1470'); g.addColorStop(1, '#05050f');
      x.fillStyle = g; x.fillRect(0, 0, w, h);
      [[.25, .45, 150, '#b06bff'], [.7, .4, 170, '#2fa8ff'], [.5, .3, 120, '#ff5cf0'], [.9, .55, 100, '#6ff0ff']].forEach(([u, v, r, col]) => {
        const rg = x.createRadialGradient(u * w, v * h, 0, u * w, v * h, r); rg.addColorStop(0, col); rg.addColorStop(1, 'rgba(0,0,0,0)');
        x.globalAlpha = .85; x.fillStyle = rg; x.fillRect(0, 0, w, h);
      });
      x.globalAlpha = 1; x.fillStyle = '#fff';
      for (let i = 0; i < 160; i++) x.fillRect(Math.random() * w, Math.random() * h, 1.6, 1.6);
    });
    envTex.mapping = THREE.EquirectangularReflectionMapping;
    const pm = new THREE.PMREMGenerator(renderer); env = pm.fromEquirectangular(envTex).texture; pm.dispose();
  } catch (e) { env = null; }

  const fabric = canvasTex(256, 256, (x, w, h) => {
    x.fillStyle = '#808080'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 3000; i++) { const v = Math.random() * 255 | 0; x.fillStyle = 'rgba(' + v + ',' + v + ',' + v + ',.3)'; x.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
    x.fillStyle = '#2a2a2a'; x.fillRect(0, h / 2 - 1, w, 2); x.fillRect(w / 2 - 1, 0, 2, h);
  });
  fabric.wrapS = fabric.wrapT = THREE.RepeatWrapping; fabric.repeat.set(3, 3);

  const std = o => new THREE.MeshStandardMaterial(Object.assign({ envMap: env, envMapIntensity: .9 }, o));
  const suit = std({ color: 0xe4e9ff, roughness: .5, metalness: .1, bumpMap: fabric, bumpScale: .4, emissive: 0x161f55, emissiveIntensity: .3 });
  const glove = std({ color: 0x2c3150, roughness: .55, metalness: .25, bumpMap: fabric, bumpScale: .3 });
  const rubber = std({ color: 0x14172a, roughness: .85, metalness: .05 });
  const metal = std({ color: 0xaab2d4, roughness: .3, metalness: .85, envMapIntensity: 1.3 });
  const visorM = std({ color: 0x2a3fb0, roughness: .04, metalness: 1, envMapIntensity: 1.9, emissive: 0x0a1a66, emissiveIntensity: .5 });
  const trim = new THREE.MeshBasicMaterial({ color: 0x4da6ff }); glowMats.push(trim);

  /* helpers */
  const capsule = (L, r1, r2) => {
    const p = [];
    for (let i = 0; i <= 8; i++) { const a = i / 8 * Math.PI / 2; p.push(new THREE.Vector2(Math.sin(a) * r1, -L / 2 - Math.cos(a) * r1)); }
    for (let i = 0; i <= 8; i++) { const a = (1 - i / 8) * Math.PI / 2; p.push(new THREE.Vector2(Math.sin(a) * r2, L / 2 + Math.cos(a) * r2)); }
    return new THREE.LatheGeometry(p, 28);
  };
  const add = (parent, geo, mat, pos, sc) => { const m = new THREE.Mesh(geo, mat); if (pos) m.position.copy(pos); if (sc) m.scale.set(...sc); parent.add(m); return m; };
  const limb = (parent, a, b, r1, r2, mat) => {
    const d = b.clone().sub(a), m = add(parent, capsule(d.length(), r1, r2), mat, a.clone().add(b).multiplyScalar(.5));
    m.quaternion.setFromUnitVectors(Y, d.normalize()); return m;
  };
  const ring = (parent, pos, dir, r, t, mat) => {
    const m = add(parent, new THREE.TorusGeometry(r, t, 10, 36), mat, pos); m.quaternion.setFromUnitVectors(Z, dir.clone().normalize()); return m;
  };
  const ball = (parent, pos, r, mat, sc) => add(parent, new THREE.SphereGeometry(r, 24, 16), mat, pos, sc);
  const pivotGroup = (at) => { const p = new THREE.Group(), inner = new THREE.Group(); p.position.copy(at); inner.position.copy(at).multiplyScalar(-1); p.add(inner); man.add(p); return [p, inner]; };

  /* torso: one smooth lathed body instead of a cylinder */
  const profile = new THREE.SplineCurve([[0, .66], [.15, .67], [.205, .75], [.215, .92], [.25, 1.1], [.285, 1.25], [.27, 1.36], [.19, 1.43], [.12, 1.46], [0, 1.47]].map(a => new THREE.Vector2(...a)))
    .getPoints(64).map(q => new THREE.Vector2(Math.max(0, q.x), q.y));
  const torso = add(man, new THREE.LatheGeometry(profile, 40), suit, null, [1, 1, .82]); rig.torso = torso;
  const belt = ring(man, V3(0, .77, 0), V3(0, 1, 0), .218, .02, rubber); belt.scale.set(1, .82, 1);
  add(man, new THREE.BoxGeometry(.07, .05, .03), metal, V3(0, .77, -.19));
  ring(man, V3(0, 1.46, 0), V3(0, 1, 0), .15, .03, rubber);

  /* chest control panel, patch and hoses */
  const panel = add(man, new THREE.BoxGeometry(.2, .12, .035), glove, V3(0, 1.17, -.225)); panel.rotation.x = -.08;
  add(man, new THREE.PlaneGeometry(.11, .04), trim, V3(0, 1.21, -.246)).rotation.y = Math.PI;
  [[-.06, 0xff6b6b], [0, 0x6ff0ff], [.06, 0x7dff9a]].forEach(([x, col], i) => {
    const b = ball(man, V3(x, 1.14, -.247), .014, new THREE.MeshBasicMaterial({ color: col })); if (i === 1) man.userData.blink = b;
  });
  const patch = new THREE.Mesh(new THREE.PlaneGeometry(.1, .1), new THREE.MeshBasicMaterial({
    transparent: true, map: canvasTex(128, 128, (x, w, h) => {
      x.fillStyle = '#10163f'; x.beginPath(); x.arc(64, 64, 58, 0, 7); x.fill();
      x.strokeStyle = '#6ff0ff'; x.lineWidth = 5; x.beginPath(); x.arc(64, 64, 52, 0, 7); x.stroke();
      x.fillStyle = '#fff'; x.font = '700 46px Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('BB', 64, 68);
    })
  }));
  patch.position.set(.145, 1.31, -.2); patch.rotation.y = Math.PI - .5; man.add(patch);
  [-1, 1].forEach(s => {
    const curve = new THREE.CatmullRomCurve3([V3(s * .15, 1.3, .2), V3(s * .27, 1.44, .08), V3(s * .21, 1.42, -.12), V3(s * .1, 1.24, -.22)]);
    add(man, new THREE.TubeGeometry(curve, 24, .013, 8), rubber);
  });

  /* backpack life-support unit */
  add(man, new THREE.BoxGeometry(.36, .44, .15), suit, V3(0, 1.12, .27));
  add(man, new THREE.BoxGeometry(.24, .05, .01), rubber, V3(0, 1.27, .35));
  add(man, new THREE.BoxGeometry(.2, .018, .01), trim, V3(0, 1.0, .35));
  [-1, 1].forEach(s => {
    limb(man, V3(s * .115, 1.0, .35), V3(s * .115, 1.26, .35), .07, .07, metal);
    ring(man, V3(s * .115, 1.13, .35), V3(0, 1, 0), .072, .012, trim);
  });
  add(man, new THREE.CylinderGeometry(.008, .008, .34, 8), metal, V3(.13, 1.52, .3));
  man.userData.tip = ball(man, V3(.13, 1.7, .3), .02, trim);

  /* head: pivots at the neck so it can follow the cursor */
  const [head, hIn] = pivotGroup(V3(0, 1.46, 0)); rig.head = head;
  add(hIn, new THREE.SphereGeometry(.235, 40, 28), suit, V3(0, 1.67, 0));
  ring(hIn, V3(0, 1.5, 0), V3(0, 1, 0), .172, .018, metal);
  add(hIn, new THREE.SphereGeometry(.2415, 40, 24, Math.PI * 1.5 - 1.0, 2.0, 1.05, 1.0), visorM, V3(0, 1.67, 0));
  [-1, 1].forEach(s => { const e = add(hIn, new THREE.CylinderGeometry(.045, .045, .07, 16), metal, V3(s * .235, 1.67, 0)); e.rotation.z = Math.PI / 2; });
  add(hIn, new THREE.BoxGeometry(.11, .03, .05), metal, V3(0, 1.9, -.07));
  add(hIn, new THREE.BoxGeometry(.07, .014, .01), new THREE.MeshBasicMaterial({ color: 0xffffff }), V3(0, 1.9, -.097));

  /* arms: shoulder pivots so they sway; right arm points at the planets */
  const arm = (s, sh, el, wr, point) => {
    const [pv, g] = pivotGroup(sh);
    ball(g, sh, .105, suit); limb(g, sh, el, .085, .07, suit); ball(g, el, .076, rubber); limb(g, el, wr, .07, .06, suit);
    ring(g, sh.clone().lerp(el, .45), el.clone().sub(sh), .088, .012, trim);
    const dir = wr.clone().sub(el).normalize();
    ring(g, wr, dir, .062, .016, metal);
    const hand = ball(g, wr.clone().addScaledVector(dir, .075), .068, glove, [1, 1, 1.15]); hand.quaternion.setFromUnitVectors(Z, dir);
    const side = dir.clone().cross(Z).normalize().multiplyScalar(s);
    ball(g, wr.clone().addScaledVector(dir, .06).addScaledVector(side, .065), .032, glove);
    if (point) limb(g, wr.clone().addScaledVector(dir, .1), wr.clone().addScaledVector(dir, .19), .022, .016, glove);
    return pv;
  };
  rig.armR = arm(1, V3(.31, 1.34, 0), V3(.46, 1.52, -.3), V3(.53, 1.8, -.62), true);
  rig.armL = arm(-1, V3(-.31, 1.34, 0), V3(-.37, 1.07, -.05), V3(-.34, .82, -.14), false);

  /* legs and boots */
  const leg = (s, hip, kn, an) => {
    const [pv, g] = pivotGroup(hip);
    limb(g, hip, kn, .115, .095, suit); ball(g, kn, .1, rubber); limb(g, kn, an, .09, .072, suit);
    ball(g, kn.clone().add(V3(0, 0, -.075)), .062, glove, [1.1, 1, .6]);
    ring(g, hip.clone().lerp(kn, .5), kn.clone().sub(hip), .108, .012, trim);
    ring(g, an.clone().add(V3(0, .02, 0)), V3(0, 1, 0), .08, .016, metal);
    ball(g, V3(an.x, .06, an.z - .06), .1, glove, [1, .62, 1.7]);
    ball(g, V3(an.x, .025, an.z - .06), .104, rubber, [1, .3, 1.75]);
    return pv;
  };
  rig.legL = leg(-1, V3(-.11, .74, 0), V3(-.12, .4, -.07), V3(-.12, .14, .0));
  rig.legR = leg(1, V3(.11, .74, 0), V3(.12, .4, -.02), V3(.12, .14, .02));

  /* floating asteroid: noisy, smooth-shaded, tapering underside, glowing crystals */
  const nz = (x, y, z) => Math.sin(x * 3.1 + 1.3) * Math.sin(y * 2.7 + .4) * Math.sin(z * 3.7 + 2.1) + .5 * Math.sin(x * 7.3 + z * 5.1) * Math.sin(y * 6.1 + 1);
  const rg = new THREE.IcosahedronGeometry(1, 8), rp = rg.attributes.position, rc = new Float32Array(rp.count * 3), col = new THREE.Color();
  for (let i = 0; i < rp.count; i++) {
    const x = rp.getX(i), y = rp.getY(i), z = rp.getZ(i), n = nz(x, y, z), d = 1 + .1 * n;
    const R = 1.35, px = x * R * d, pz = z * R * d, hd = Math.hypot(px, pz) / R;
    let py = y * R * d;
    py = py > 0 ? py * (.13 + .03 * n) : py * 1.5 * Math.max(.15, 1.05 - hd * .9) * (1 + .2 * n);
    rp.setXYZ(i, px, py, pz);
    col.setHSL(.7 + .03 * n, .45, .2 + .07 * n + (py > 0 ? .05 : 0)); rc.set([col.r, col.g, col.b], i * 3);
  }
  rg.setAttribute('color', new THREE.BufferAttribute(rc, 3)); smoothNormals(rg);
  const rock = new THREE.Mesh(rg, std({ vertexColors: true, roughness: .95, metalness: 0, envMapIntensity: .4, emissive: 0x1a0a55, emissiveIntensity: .35 }));
  rock.position.y = -.2; man.add(rock);
  [[.95, .5, .3, .22], [-.8, -.7, -.25, .18], [.2, -1.05, .2, .26], [-.55, .95, -.18, .16]].forEach(([x, z, tl, h]) => {
    const cr = add(man, new THREE.ConeGeometry(.05, h * 1.4, 6), trim, V3(x, -.06 + h * .5, z)); cr.rotation.z = tl; cr.rotation.x = tl * .6;
  });
  const peb = new THREE.Group(); man.userData.peb = peb;
  [[1.9, .35, .13, 0], [2.2, -.1, .09, 2], [1.7, .6, .1, 4], [2.5, .25, .15, 5.2]].forEach(([r, y, s, ph]) => {
    const m = add(peb, new THREE.IcosahedronGeometry(s, 1), std({ color: 0x3a2f8a, roughness: .9, flatShading: true, emissive: 0x1a0a55, emissiveIntensity: .35 }), V3(Math.cos(ph) * r, y, Math.sin(ph) * r));
    m.userData.ph = ph; m.userData.r = r; m.userData.y = y;
  });
  man.add(peb);
  ringT = new THREE.Mesh(new THREE.TorusGeometry(1.5, .02, 8, 96), new THREE.MeshBasicMaterial({ color: 0x4da6ff }));
  ringT.rotation.x = Math.PI / 2; ringT.position.y = -.05; man.add(ringT); glowMats.push(ringT.material);

  /* soft front fill so the suit reads when the camera swings round */
  const fill = new THREE.PointLight(0xdfe6ff, .7, 7); fill.position.set(.5, 1.9, -2.2); man.add(fill);

  const hit = new THREE.Mesh(new THREE.SphereGeometry(1.3, 8, 8), new THREE.MeshBasicMaterial({ visible: false }));
  hit.position.y = 1; hit.userData.sec = 1; man.add(hit); hits.push(hit);
  scene.add(man);
}

/* idle life: breathing, limb sway, blinking lights, head follows the cursor */
function animateMan(t, dt) {
  const g = man.userData.rig, w = reduce ? 0 : 1, sgn = Math.sign(camera.position.z) || 1;
  g.torso.scale.y = 1 + Math.sin(t * 1.6) * .008 * w;
  g.head.rotation.y += (-smx * 1.3 * sgn * w - g.head.rotation.y) * .08;
  g.head.rotation.x += (-smy * .6 * w - g.head.rotation.x) * .08;
  g.armL.rotation.x = Math.sin(t * .9) * .06 * w; g.armL.rotation.z = Math.sin(t * .7) * .03 * w;
  g.armR.rotation.z = Math.sin(t * .8 + 1) * .025 * w;
  g.legL.rotation.x = Math.sin(t * .8 + 1) * .05 * w; g.legR.rotation.x = Math.sin(t * .8 + 2.4) * .05 * w;
  man.userData.blink.scale.setScalar(.6 + (Math.sin(t * 4) > 0 ? .6 : 0));
  man.userData.tip.scale.setScalar(.6 + (Math.sin(t * 2.2) > .6 ? 1 : 0));
  man.userData.peb.children.forEach(m => {
    const a = m.userData.ph + t * .12 * w; m.position.set(Math.cos(a) * m.userData.r, m.userData.y + Math.sin(t + m.userData.ph) * .08 * w, Math.sin(a) * m.userData.r);
    m.rotation.x += dt * .4 * w; m.rotation.y += dt * .3 * w;
  });
}

function addPlanet(sec, pos, r, dir, build) {
  const g = new THREE.Group(), spin = new THREE.Group();
  g.position.set(...pos); g.add(spin); build(g, spin, r);
  const hit = new THREE.Mesh(new THREE.SphereGeometry(r * 1.5, 8, 8), new THREE.MeshBasicMaterial({ visible: false }));
  hit.userData.sec = sec; g.add(hit); hits.push(hit); scene.add(g);
  planets.push({ g, spin, r, sec, dir, s: 1 });
}

function buildPlanets() {
  const seg = mobile ? 32 : 64;
  // Projects: banded gas giant with rings
  addPlanet(2, [-8, 3, -16], 3, 1, (g, spin, r) => {
    spin.add(new THREE.Mesh(new THREE.SphereGeometry(r, seg, seg / 2), new THREE.MeshStandardMaterial({ map: bands('#2a1466', '#b06bff', '#ff6bd6', 1.7), roughness: .85 })));
    spin.add(atmo(r, 0xb06bff));
    const ring = new THREE.Mesh(new THREE.RingGeometry(r * 1.5, r * 2.3, 96), new THREE.MeshBasicMaterial({ map: ringTex, side: THREE.DoubleSide, transparent: true, opacity: .85, depthWrite: false }));
    ring.rotation.set(Math.PI / 2.3, .3, 0); g.add(ring);
    const mo = new THREE.Group(), m = new THREE.Mesh(new THREE.SphereGeometry(r * .16, 16, 12), new THREE.MeshStandardMaterial({ color: 0xd9b8ff, roughness: .9 }));
    m.position.x = r * 2.9; mo.add(m); mo.rotation.z = -.35; g.add(mo); (g.userData.orbits = g.userData.orbits || []).push({ o: mo, s: .22, b: .5 });
  });
  // Skills: warm amber world circled by small skill satellites
  addPlanet(3, [14, 6, -30], 2.6, 1, (g, spin, r) => {
    spin.add(new THREE.Mesh(new THREE.SphereGeometry(r, seg, seg / 2), new THREE.MeshStandardMaterial({ map: bands('#5a2400', '#ff9a3d', '#ffe3a8', 5.3), roughness: .8 })));
    spin.add(atmo(r, 0xffa94d));
    [[1.9, .4, .5, .6, 0x6ff0ff], [2.3, -.5, 1.1, -.45, 0xb06bff], [2.7, .9, -.4, .35, 0xff5cf0], [3.1, -.2, .2, -.3, 0x7dff9a], [3.5, .3, -.9, .25, 0x4da6ff], [3.9, -.8, .7, -.2, 0xffe36b]].forEach(([k, rx, rz, sp, col], idx) => {
      const o = new THREE.Group(), s = new THREE.Mesh(new THREE.SphereGeometry(r * .11, 14, 10), new THREE.MeshBasicMaterial({ color: col }));
      s.position.x = r * k; o.add(s);
      const tr = new THREE.Mesh(new THREE.TorusGeometry(r * k, .008, 6, 96), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .25 }));
      tr.rotation.x = Math.PI / 2; o.add(tr);
      o.rotation.set(rx, 0, rz); const wrap = new THREE.Group(); wrap.add(o); g.add(wrap);
      // spin only the satellite, keep the orbit trace still
      const sat = new THREE.Group(); sat.add(s); o.add(sat);
      const sh = new THREE.Mesh(new THREE.SphereGeometry(r * .3, 8, 8), new THREE.MeshBasicMaterial({ visible: false }));
      sh.position.x = r * k; sh.userData.skill = idx; sat.add(sh); satHits.push(sh); satMesh[idx] = s;
      g.userData.sats = g.userData.sats || []; g.userData.sats.push({ sat, sp, ph: Math.random() * 6 });
    });
  });
  // Education: blue ocean world with a moon
  addPlanet(4, [7, 1.5, -13], 2.2, -1, (g, spin, r) => {
    spin.add(new THREE.Mesh(new THREE.SphereGeometry(r, seg, seg / 2), new THREE.MeshStandardMaterial({ map: blobs('#0a2a7a', ['#2f8bff', '#7df9ff', '#5a4dff']), roughness: .7 })));
    spin.add(new THREE.Mesh(new THREE.SphereGeometry(r * 1.015, 24, 16), new THREE.MeshBasicMaterial({ color: 0x6fb7ff, wireframe: true, transparent: true, opacity: .12 })));
    spin.add(atmo(r, 0x3d9bff));
    const orbit = new THREE.Group(), moon = new THREE.Mesh(new THREE.SphereGeometry(r * .22, 16, 12), new THREE.MeshStandardMaterial({ color: 0x9aa6ff, roughness: .9 }));
    moon.position.x = r * 2; orbit.add(moon); orbit.rotation.z = .3; g.add(orbit); (g.userData.orbits = g.userData.orbits || []).push({ o: orbit, s: .35, b: 1 });
  });
  // Connect: glowing wireframe network planet
  addPlanet(5, [.5, 6.5, -24], 1.8, 1, (g, spin, r) => {
    const geo = new THREE.IcosahedronGeometry(r, 2);
    spin.add(new THREE.Mesh(new THREE.IcosahedronGeometry(r * .97, 2), new THREE.MeshBasicMaterial({ color: 0x000000 })));
    spin.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xff5cf0, wireframe: true, transparent: true, opacity: .75 })));
    spin.add(new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffffff, size: .2, map: dotTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })));
    spin.add(atmo(r, 0xff4fd8));
    [[.5, .2], [-.6, 1.1]].forEach(([rx, rz]) => {
      const t = new THREE.Mesh(new THREE.TorusGeometry(r * 1.7, .012, 6, 96), new THREE.MeshBasicMaterial({ color: 0x66e0ff }));
      t.rotation.set(Math.PI / 2 + rx, 0, rz); g.add(t);
    });
  });
}

/* ---------- decorative planets: no links, they just drift and revolve in the galaxy ---------- */
const decor = [], stars = [];
function buildDecor() {
  const seg = mobile ? 24 : 40, pivot = new THREE.Vector3(0, 3, -55);
  const defs = [
    // radius, orbit size, tilt, speed, start angle, surface, glow, ring
    [2.2, 36, .25, .050, 0.0, () => blobs('#5a1a0a', ['#ff6a2a', '#a02a10', '#ffb070']), 0xff7a3a, 0],
    [1.6, 44, -.35, .036, 1.8, () => blobs('#1a3a5a', ['#bfefff', '#6fb7ff', '#ffffff']), 0x9fe6ff, 0],
    [2.6, 52, .5, .028, 3.4, () => blobs('#06402f', ['#2fff9a', '#0a8f6a', '#8affd0']), 0x3dffa8, 0],
    [3.0, 62, -.15, .020, 5.0, () => bands('#0b3a4a', '#2fd0c0', '#e8ffd0', 4.1), 0x4de8d4, 1],
    [1.1, 34, .7, .070, 2.5, () => blobs('#2a2a33', ['#8a8a99', '#555566', '#c4c4d0']), 0x9aa6ff, 0],
    [3.4, 72, .3, .015, .8, () => bands('#4a0a3a', '#ff4fd8', '#ffd0f0', 9), 0xff5cf0, 0],
    [1.9, 56, -.6, .024, 4.2, () => blobs('#3a2a0a', ['#ffd36b', '#b8862a', '#fff0b0']), 0xffd36b, 0]
  ];
  defs.forEach(([r, a, tilt, sp, ph, tex, glow, ring]) => {
    const orbit = new THREE.Group(); orbit.position.copy(pivot); orbit.rotation.set(tilt, 0, tilt * .5); scene.add(orbit);
    const body = new THREE.Group(), spin = new THREE.Group(); body.add(spin); orbit.add(body);
    spin.add(new THREE.Mesh(new THREE.SphereGeometry(r, seg, seg / 2), new THREE.MeshStandardMaterial({ map: tex(), roughness: .85 })));
    const am = atmo(r, glow); am.material.uniforms.k.value = .7; spin.add(am);
    if (ring) {
      const rg = new THREE.Mesh(new THREE.RingGeometry(r * 1.5, r * 2.3, 64), new THREE.MeshBasicMaterial({ map: ringTex, side: THREE.DoubleSide, transparent: true, opacity: .7, depthWrite: false }));
      rg.rotation.set(Math.PI / 2.4, .2, 0); body.add(rg);
    }
    decor.push({ body, spin, a, sp, ph, r, u: am.material.uniforms.k, g: 0, ps: .1 + Math.random() * .25 });
  });
  // shooting stars (skipped for reduced motion)
  if (!reduce) for (let i = 0; i < 3; i++) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(6), 3));
    geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array([1, 1, 1, 0, 0, 0]), 3));
    const line = new THREE.Line(geo, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
    line.frustumCulled = false; scene.add(line);
    stars.push({ line, geo, life: 0, max: 1, head: new THREE.Vector3(), dir: new THREE.Vector3(), wait: 1 + Math.random() * 4 });
  }
}

/* ---------- camera path: hero -> about (zoom into man) -> planets ---------- */
function setupPath() {
  const pl = s => planets.find(p => p.sec === s);
  const aim = (s, c, side) => {
    const { g, r } = pl(s), q = g.position;
    return { p: [q.x + c[0], q.y + c[1], q.z + c[2]], t: mobile ? [q.x, q.y - r * 1.15, q.z] : [q.x + side * r * 1.25, q.y, q.z] };
  };
  K = [
    { p: [.5, 2.2, 4.6], t: [0, mobile ? .3 : 2.2, -12] },
    { p: mobile ? [.5, 1.9, -2.7] : [1, 1.75, -2.3], t: mobile ? [0, 1.1, 0] : [-.75, 1.65, 0], via: [5.5, 2.6, -.4] },
    aim(2, [3.5, 1.5, 11.5], 1), aim(3, [-3.5, 1.5, 11.5], -1), aim(4, [3, 1, 9], 1), aim(5, [2.4, 1.3, 8.5], -1)
  ];
}
const P = new THREE.Vector3(), T = new THREE.Vector3(), PB = new THREE.Vector3(), TB = new THREE.Vector3(), VIA = new THREE.Vector3();
function pose(s) {
  const i = Math.min(Math.floor(s), K.length - 2), e = ss(clamp((s - i - .18) / .64, 0, 1)), a = K[i], b = K[i + 1];
  P.set(...a.p); T.set(...a.t); PB.set(...b.p); TB.set(...b.t);
  if (b.via) VIA.set(...b.via); else VIA.copy(P).lerp(PB, .5);
  P.multiplyScalar((1 - e) * (1 - e)).addScaledVector(VIA, 2 * (1 - e) * e).addScaledVector(PB, e * e);
  T.lerp(TB, e);
}

/* ---------- labels, dots, picking ---------- */
/* ---------- scroll timeline (units = viewport heights) ----------
   hero 0 -> man 1 -> each planet gets a block: fly there, its name appears, dive in, content appears */
const START = 1.5, LEN = 2.4, TRAV = .7, TOTAL = START + 4 * LEN;
const blockStart = s => START + (s - 2) * LEN;
const secY = i => i <= 1 ? i : blockStart(i) + 2.25;
const secs = $$('#story > section');
function stateAt(y) {
  const S = { cur: clamp(y, 0, 1), dive: 0, sec: -1, op: [0, 0, 0, 0, 0, 0], title: [0, 0, 0, 0, 0, 0] };
  S.op[0] = 1 - ss(clamp(y / .45, 0, 1));
  S.op[1] = ss(clamp((y - .45) / .4, 0, 1)) * (1 - ss(clamp((y - START) / .3, 0, 1)));
  for (let s = 2; s <= 5; s++) {
    const u = y - blockStart(s);
    if (u > 0) S.cur = s - 1 + clamp(u / TRAV, 0, 1);
    let d = ss(clamp((u - 1.3) / .6, 0, 1));
    if (s < 5) d *= 1 - ss(clamp((u - LEN) / .35, 0, 1));
    if (d > S.dive) { S.dive = d; S.sec = s; }
    S.title[s] = ss(clamp((u - .45) / .3, 0, 1)) * (1 - ss(clamp((u - 1.35) / .3, 0, 1)));
    S.op[s] = ss(clamp((u - 1.9) / .3, 0, 1)) * (s < 5 ? 1 - ss(clamp((u - LEN) / .2, 0, 1)) : 1);
  }
  return S;
}
/* Only touch the DOM when a value actually changed: style writes force the browser to recalculate styles every frame otherwise */
const lay = secs.map(el => ({ el, panel: $('.panel', el), o: '', t: '', p: '', vis: '', pv: '', pe: '' }));
function applyLayers(S) {
  lay.forEach((L, i) => {
    let o = 1, p = 0, t = 0, on;
    if (i === 0) { o = S.op[0]; on = o; }
    else if (i === 1) { o = S.op[1]; p = 1; on = o; }
    else { p = S.op[i]; t = S.title[i]; on = Math.max(p, t); }
    const os = o.toFixed(3), ts = t.toFixed(3), ps = p.toFixed(3), vis = on > .01 ? 'visible' : 'hidden';
    if (os !== L.o) { L.o = os; L.el.style.setProperty('--o', os); }
    if (ts !== L.t) { L.t = ts; L.el.style.setProperty('--t', ts); }
    if (ps !== L.p) { L.p = ps; L.el.style.setProperty('--p', ps); }
    if (vis !== L.vis) { L.vis = vis; L.el.style.visibility = vis; }
    if (L.panel) {
      const pv = p * o > .03 ? 'visible' : 'hidden', pe = p * o > .5 ? 'auto' : 'none';
      if (pv !== L.pv) { L.pv = pv; L.panel.style.visibility = pv; }
      if (pe !== L.pe) { L.pe = pe; L.panel.style.pointerEvents = pe; }
    }
  });
}
const setStory = () => root.style.setProperty('--story-h', (TOTAL + 1) * innerHeight + 'px');
setStory(); addEventListener('resize', setStory);
const goTo = i => {
  if (simple) return scrollTo({ top: secs[i].offsetTop, behavior: reduce ? 'auto' : 'smooth' });
  scrollTo({ top: secY(i) * innerHeight, behavior: reduce ? 'auto' : 'smooth' });
};
addEventListener('keydown', e => {
  if (simple || (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
  const y = scrollY / innerHeight; let near = 0;
  for (let i = 0; i < 6; i++) if (Math.abs(secY(i) - y) < Math.abs(secY(near) - y)) near = i;
  const nxt = clamp(near + (e.key === 'ArrowRight' ? 1 : -1), 0, 5);
  if (Math.abs(secY(near) - y) > .3 && ((e.key === 'ArrowRight') === (secY(near) > y))) goTo(near); else goTo(nxt);
});
const tags = $$('.tag').map(el => ({ el, sec: +el.dataset.sec, pl: undefined, shown: false }));
const dots = $$('.dots button'), hint = $('.hint'), V = new THREE.Vector3();
$$('[data-sec]').forEach(b => b.addEventListener('click', () => goTo(+b.dataset.sec)));

const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
let hover = -1, down = null, mx = 0, my = 0, smx = 0, smy = 0;
const pick = e => {
  ptr.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  ray.setFromCamera(ptr, camera);
  const h = ray.intersectObjects(hits, false)[0]; return h ? h.object.userData.sec : -1;
};
const tip = $('#skilltip');
let satHot3D = -1, tipTimer = 0, mpx = -1e4, mpy = -1e4;
const pickSat = e => {
  ptr.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  ray.setFromCamera(ptr, camera);
  const h = ray.intersectObjects(satHits, false)[0]; return h ? h.object.userData.skill : -1;
};
const showTip = (i, x, y, sticky) => {
  const row = skillRows[i]; if (!row) return;
  tip.textContent = '';
  const b = document.createElement('b'); b.textContent = $('span', row).textContent; tip.append(b);
  const used = $$('.chip', row).filter(c => c.dataset.used);
  if (used.length) used.forEach(c => { const s = document.createElement('span'); s.textContent = c.textContent + ' \u2192 ' + c.dataset.used; tip.append(s); });
  else { const s = document.createElement('span'); s.textContent = 'These apply to every project and team I work in.'; tip.append(s); }
  tip.style.transform = 'translate3d(' + clamp(x + 14, 8, innerWidth - 280) + 'px,' + clamp(y + 14, 8, innerHeight - 120) + 'px,0)';
  tip.classList.add('on'); clearTimeout(tipTimer);
  if (sticky) tipTimer = setTimeout(hideTip, 4000);
};
function hideTip() { tip.classList.remove('on'); }
addEventListener('keydown', e => { if (e.key === 'Escape') hideTip(); });
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mpx = e.clientX; mpy = e.clientY; } });
root.addEventListener('mouseleave', () => { mpx = mpy = -1e4; });

canvas.addEventListener('pointermove', e => {
  mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5;
  if (e.pointerType !== 'mouse') return;
  hover = pick(e); satHot3D = pickSat(e);
  canvas.style.cursor = hover >= 0 || satHot3D >= 0 ? 'pointer' : 'default';
  if (satHot3D >= 0) showTip(satHot3D, e.clientX, e.clientY); else hideTip();
  tags.forEach(t => t.el.classList.toggle('hot', t.sec === hover));
});
canvas.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
canvas.addEventListener('pointerup', e => {
  if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 8) return;
  const sk = pickSat(e); if (sk >= 0) { showTip(sk, e.clientX, e.clientY, true); return; }
  const s = pick(e); if (s >= 0) goTo(s);
});

/* ---------- main loop ---------- */
const ACC = ['#4da6ff', '#6ff0ff', '#b06bff', '#ffa94d', '#3d8bff', '#ff5cf0'].map(c => new THREE.Color(c));
const veil = $('#veil'), tint = new THREE.Color(), white = new THREE.Color(1, 1, 1), clock = new THREE.Clock();
let lowered = false, fpsT = 0, fpsN = 0;
let cur = 0, ys = 0, prevY = 0, dv = 0, boost = 0, lastDot = -1, simple = false;
let lastVeil = '', lastHint = '', lastAccent = '';
const DV = new THREE.Vector3(), motion = reduce ? 0 : 1;

function frame() {
  requestAnimationFrame(frame);
  if (simple) { clock.getDelta(); return; }
  const raw = clock.getDelta(), dt = Math.min(raw, .05), t = clock.elapsedTime;
  if (!lowered && t > 4 && raw < .5 && ++fpsN === 90) {   // slow device? drop the resolution once to keep it smooth
    if (fpsT / 90 > 1 / 40) { lowered = true; renderer.setPixelRatio(1); resize(); }
    fpsT = fpsN = 0;
  }
  if (!lowered && t > 4 && raw < .5) fpsT += raw;
  ys += (scrollY / innerHeight - ys) * Math.min(1, dt * (reduce ? 20 : 3.5));
  const S = stateAt(ys); cur = S.cur; dv = S.dive; applyLayers(S);
  boost += (Math.min(Math.abs(ys - prevY) / Math.max(dt, 1e-3), 3) - boost) * Math.min(1, dt * 4); prevY = ys;
  const vo = (dv * .86).toFixed(3);
  if (vo !== lastVeil) { lastVeil = vo; veil.style.opacity = vo; }

  // camera: zoom path + intro dolly + gentle pointer parallax
  pose(cur);
  if (dv > .001) {   // dive: slide the camera right down onto the planet's surface
    const pl = planets.find(p => p.sec === S.sec);
    if (pl) { const c = pl.g.position, k = ss(dv); V.copy(P).sub(c).normalize().multiplyScalar(pl.r * 1.12).add(c); P.lerp(V, k); T.lerp(c, k); }
  }
  smx += (mx - smx) * .05; smy += (my - smy) * .05;
  P.addScaledVector(V.set(0, 5, 28), state.intro);
  if (!reduce) { P.x += smx * .6; P.y += -smy * .3 + Math.sin(t * .5) * .04; }
  camera.position.copy(P); camera.lookAt(T);

  // colour shift per section
  const i = Math.min(Math.floor(cur), K.length - 2);
  tint.copy(ACC[i]).lerp(ACC[i + 1], ss(clamp((cur - i - .18) / .64, 0, 1)));
  glowMats.forEach(m => m.color.copy(tint)); rim.color.copy(tint);
  galaxy.material.color.copy(white).lerp(tint, .55);
  const hex = '#' + tint.getHexString();
  if (hex !== lastAccent) { lastAccent = hex; root.style.setProperty('--accent', hex); }   // restyles the whole page, so only when it changes

  // motion that speeds up while scrolling
  const sp = .08 + boost * .6;
  galaxy.rotation.y += dt * (.012 + boost * .05);
  man.position.y = .06 + Math.sin(t * .8) * .04; ringT.rotation.z += dt * (.3 + boost * 2);
  animateMan(t, dt);
  const hot = satHot3D >= 0 ? satHot3D : satHotChip;
  satMesh.forEach((m, k) => m.scale.setScalar(m.scale.x + ((hot === k ? 2.2 : 1) - m.scale.x) * .15));
  planets.forEach(p => {
    (p.g.userData.sats || []).forEach(k => { k.sat.rotation.y += dt * k.sp * (1 + boost); });
    p.spin.rotation.y += dt * sp * p.dir;
    (p.g.userData.orbits || []).forEach(k => { k.o.rotation.y += dt * (k.s + boost * (k.b || 0)); });
    p.s += ((hover === p.sec ? 1.07 : 1) - p.s) * .12; p.g.scale.setScalar(p.s);
  });

  const mouseOn = mpx > -1e3;   // touch screens have no hover, so skip the projection maths entirely
  decor.forEach(d => {
    const th = d.ph + t * d.sp * motion;
    d.body.position.set(Math.cos(th) * d.a, Math.sin(t * d.ps * motion + d.ph) * 1.5, Math.sin(th) * d.a * .45);
    // glow up when the mouse is near
    let near = false;
    if (mouseOn) {
      d.body.getWorldPosition(DV);
      const dist = camera.position.distanceTo(DV), sr = d.r * (innerHeight / 2) / Math.tan(camera.fov * Math.PI / 360) / dist;
      DV.project(camera);
      near = DV.z < 1 && Math.hypot((DV.x * .5 + .5) * innerWidth - mpx, (-DV.y * .5 + .5) * innerHeight - mpy) < Math.max(50, sr * 1.7);
    }
    d.g += ((near ? 1 : 0) - d.g) * Math.min(1, dt * 6);
    d.u.value = .7 + d.g * 1.8; d.body.scale.setScalar(1 + d.g * .12);
    d.spin.rotation.y += dt * (.12 + d.g * .9) * (motion || .2);
  });
  stars.forEach(s => {
    if (s.life <= 0) {
      s.wait -= dt; if (s.wait > 0) return;
      s.head.set((Math.random() * 2 - 1) * 70, 4 + Math.random() * 26, -75 + Math.random() * 30);
      s.dir.set((Math.random() < .5 ? -1 : 1) * (.8 + Math.random() * .4), -(.2 + Math.random() * .3), 0).normalize().multiplyScalar(60 + Math.random() * 30);
      s.life = s.max = .9 + Math.random() * .6;
    }
    s.head.addScaledVector(s.dir, dt); s.life -= dt;
    const p = s.geo.attributes.position.array;
    p[0] = s.head.x; p[1] = s.head.y; p[2] = s.head.z;
    p[3] = s.head.x - s.dir.x * .14; p[4] = s.head.y - s.dir.y * .14; p[5] = s.head.z;
    s.geo.attributes.position.needsUpdate = true;
    s.line.material.opacity = s.life > 0 ? Math.sin(Math.PI * (1 - s.life / s.max)) : 0;
    if (s.life <= 0) s.wait = 2 + Math.random() * 6;
  });

  // labels follow their 3D anchors and fade away as you zoom in
  const vis = clamp(1 - cur * 1.3, 0, 1) * (1 - state.intro);
  tags.forEach(tg => {
    if (vis <= .02) {   // hidden: write once, then leave the DOM alone
      if (tg.shown) { tg.shown = false; tg.el.style.opacity = 0; tg.el.style.visibility = 'hidden'; tg.el.style.pointerEvents = 'none'; }
      return;
    }
    if (tg.pl === undefined) tg.pl = planets.find(p => p.sec === tg.sec) || null;
    if (tg.pl) V.copy(tg.pl.g.position).y += tg.pl.r * 1.45; else V.set(0, 2.45, 0);
    V.project(camera);
    if (V.z >= 1) {
      if (tg.shown) { tg.shown = false; tg.el.style.opacity = 0; tg.el.style.visibility = 'hidden'; tg.el.style.pointerEvents = 'none'; }
      return;
    }
    tg.shown = true;
    tg.el.style.opacity = vis; tg.el.style.visibility = 'visible'; tg.el.style.pointerEvents = vis > .4 ? 'auto' : 'none';
    tg.el.style.transform = 'translate3d(' + (V.x * .5 + .5) * innerWidth + 'px,' + (-V.y * .5 + .5) * innerHeight + 'px,0) translate(-50%,-100%)';
  });
  const ho = (clamp(1 - cur * 3, 0, 1) * (1 - state.intro)).toFixed(3);
  if (ho !== lastHint) { lastHint = ho; hint.style.opacity = ho; }
  const d = Math.round(cur); if (d !== lastDot) { dots.forEach((b, k) => { b.classList.toggle('on', k === d); if (k === d) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); }); lastDot = d; }

  renderer.render(scene, camera);
}

/* ---------- boot with loading screen ---------- */
const bar = $('#bar'), pct = $('#pct');
const stage = (n, fn) => new Promise(res => requestAnimationFrame(() => { fn(); bar.style.width = n + '%'; pct.textContent = n + '%'; res(); }));
(async () => {
  // small stages = no single long task blocks the page for long
  await stage(10, buildLights);
  await stage(25, buildGalaxy);
  await stage(40, buildStars);
  await stage(70, buildMan);
  await stage(88, buildPlanets);
  await stage(95, buildDecor);
  await stage(100, setupPath);
  await Promise.race([document.fonts ? document.fonts.ready : 0, new Promise(r => setTimeout(r, 1500))]);

  root.classList.remove('loading');
  ys = prevY = scrollY / innerHeight;
  frame();

  gsap.to(loader, { opacity: 0, duration: .9, onComplete: () => loader.remove() });
  if (!reduce) {
    gsap.to(state, { intro: 0, duration: 3.6, ease: 'power3.out' });
    gsap.from('.hero h1 span', { yPercent: 115, duration: 1.2, ease: 'power4.out', delay: .6 });
    gsap.from('.hero p', { opacity: 0, duration: 1.2, delay: 1.6 });
  }
})();
})();
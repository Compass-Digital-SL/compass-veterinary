// Pawheight, a Compass Digital concept page. No build step: three.js comes from assets/vendor.

// Contacts: Compass Digital's own details (landing-registry.md). Empty strings show "to be added".
const CONFIG = {
  whatsapp: '94763651998',
  whatsappDisplay: '+94 76 365 1998',
  email: 'info@compassdigital.space',
  phone: '+94 76 365 1998',
  address: 'Colombo, Sri Lanka',
};

const root = document.documentElement;
root.classList.add('js');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/* ---------- Contacts ---------- */
function fillContacts() {
  document.querySelectorAll('[data-fill]').forEach((el) => {
    const v = CONFIG[el.dataset.fill];
    el.textContent = v || 'to be added';
  });
  document.querySelectorAll('[data-contact="whatsapp"]').forEach((a) => {
    if (CONFIG.whatsapp) a.href = `https://wa.me/${CONFIG.whatsapp}`; else a.removeAttribute('href');
  });
  document.querySelectorAll('[data-contact="email"]').forEach((a) => {
    if (CONFIG.email) a.href = `mailto:${CONFIG.email}`; else a.removeAttribute('href');
  });
  const form = document.getElementById('passport');
  if (form && CONFIG.email) form.action = `mailto:${CONFIG.email}`;
}

/* ---------- Menu tag ---------- */
function setupMenu() {
  const btn = document.querySelector('.menu-btn');
  const menu = document.getElementById('menu');
  if (!btn || !menu) return;
  const set = (open) => {
    btn.setAttribute('aria-expanded', String(open));
    menu.hidden = !open;
    btn.textContent = open ? 'Close' : 'Menu';
  };
  btn.addEventListener('click', () => set(menu.hidden));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) set(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !menu.hidden) { set(false); btn.focus(); }
  });
  document.addEventListener('pointerdown', (e) => {
    if (!menu.hidden && !menu.contains(e.target) && e.target !== btn) set(false);
  });
}

/* ---------- Care list: photo follows the pointer ---------- */
function setupCare() {
  const list = document.querySelector('.care-list');
  if (!list || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const imgs = list.querySelectorAll('img');
  list.addEventListener('pointermove', (e) => {
    const x = Math.min(e.clientX + 28, innerWidth - 320);
    const y = clamp(e.clientY - 120, 12, innerHeight - 240);
    imgs.forEach((img) => { img.style.setProperty('--px', `${x}px`); img.style.setProperty('--py', `${y}px`); });
  });
  list.querySelectorAll('.care-row').forEach((row) => {
    row.addEventListener('focus', () => {
      const r = row.getBoundingClientRect();
      const img = row.querySelector('img');
      img.style.setProperty('--px', `${Math.min(r.right - 330, innerWidth - 320)}px`);
      img.style.setProperty('--py', `${clamp(r.top - 60, 12, innerHeight - 240)}px`);
      row.classList.add('on');
    });
    row.addEventListener('blur', () => row.classList.remove('on'));
  });
}

/* ---------- Patients strip: frames turn in 3D as they slide ---------- */
function setupWall() {
  const wall = document.getElementById('wall');
  if (!wall) return;
  const frames = [...wall.querySelectorAll('.frame')];
  const update = () => {
    if (reduceMotion) return;
    const mid = wall.getBoundingClientRect().left + wall.clientWidth / 2;
    frames.forEach((f) => {
      const r = f.getBoundingClientRect();
      const d = clamp((r.left + r.width / 2 - mid) / (wall.clientWidth / 2), -1, 1);
      f.style.setProperty('--ry', `${(-d * 32).toFixed(2)}deg`);
      f.style.setProperty('--tz', `${(-Math.abs(d) * 140).toFixed(1)}px`);
    });
  };
  let raf = 0;
  wall.addEventListener('scroll', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(update); }, { passive: true });
  addEventListener('resize', update);
  document.querySelectorAll('[data-wall]').forEach((b) => b.addEventListener('click', () => {
    const step = frames[0].getBoundingClientRect().width + 20;
    wall.scrollBy({ left: Number(b.dataset.wall) * step, behavior: reduceMotion ? 'auto' : 'smooth' });
  }));
  update();
}

/* ---------- Pet passport booking request ---------- */
function setupPassport() {
  const form = document.getElementById('passport');
  if (!form) return;
  const leaves = [...form.querySelectorAll('.leaf')];
  let now = 0;

  const day = form.elements.day;
  const t = new Date();
  day.min = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;

  const fit = () => {
    form.style.minHeight = '';
    const h = Math.max(...leaves.map((l) => l.scrollHeight));
    form.style.minHeight = `${h + 12}px`;
  };

  const show = (n, focus = true) => {
    now = n;
    leaves.forEach((l, i) => {
      l.classList.toggle('is-past', i < n);
      l.classList.toggle('is-now', i === n);
      l.classList.toggle('is-next', i > n);
      l.inert = i !== n;
    });
    if (focus) {
      const target = leaves[n].querySelector('input, textarea, a, button');
      setTimeout(() => target && target.focus({ preventScroll: true }), reduceMotion ? 0 : 420);
    }
  };

  const validate = (leaf) => {
    const err = leaf.querySelector('.err');
    const bad = [];
    const radiosDone = new Set();
    leaf.querySelectorAll('input, textarea').forEach((el) => {
      if (el.type === 'radio') {
        if (!el.required || radiosDone.has(el.name)) return;
        radiosDone.add(el.name);
        if (!form.querySelector(`input[name="${el.name}"]:checked`)) bad.push([el, 'Pick one option.']);
        return;
      }
      const v = el.value.trim();
      if (el.required && !v) bad.push([el, 'Please fill in the dashed line.']);
      else if (el.type === 'tel' && v && v.replace(/\D/g, '').length < 9) bad.push([el, 'That number looks short. Add the full number.']);
      else if (el.type === 'email' && v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) bad.push([el, 'That email looks unfinished.']);
      else if (el.type === 'date' && v && el.min && v < el.min) bad.push([el, 'Pick today or a later day.']);
    });
    leaf.querySelectorAll('[aria-invalid]').forEach((el) => el.removeAttribute('aria-invalid'));
    if (bad.length) {
      bad.forEach(([el]) => el.setAttribute('aria-invalid', 'true'));
      if (err) err.textContent = bad[0][1];
      bad[0][0].focus();
      return false;
    }
    if (err) err.textContent = '';
    return true;
  };

  const v = (name) => (form.elements[name] && form.elements[name].value ? form.elements[name].value.trim() : '');
  const radio = (name) => { const c = form.querySelector(`input[name="${name}"]:checked`); return c ? c.value : ''; };

  const build = () => {
    const d = v('day') ? new Date(`${v('day')}T12:00:00`) : null;
    const dayText = d ? new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }).format(d) : '';
    const rows = [
      ['Pet', `${v('pet')} (${radio('species')}${v('age') ? `, ${v('age')}` : ''})`],
      ['Human', v('owner')],
      ['Phone', v('phone')],
      ['Email', v('email')],
      ['Reason', radio('reason')],
      ['Notes', v('notes')],
      ['Preferred', `${dayText}, ${radio('time').toLowerCase()}`],
    ].filter((r) => r[1]);
    const dl = document.getElementById('summary');
    dl.replaceChildren();
    rows.forEach(([k, val]) => {
      const dt = document.createElement('dt'); dt.textContent = k;
      const dd = document.createElement('dd'); dd.textContent = val;
      dl.append(dt, dd);
    });
    const text = ['Hello Compass Digital, this is a visit request from the Pawheight concept page.', ...rows.map(([k, val]) => `${k}: ${val}`)].join('\n');
    const wa = document.getElementById('send-wa');
    const mail = document.getElementById('send-mail');
    if (CONFIG.whatsapp) wa.href = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(text)}`; else wa.removeAttribute('href');
    if (CONFIG.email) mail.href = `mailto:${CONFIG.email}?subject=${encodeURIComponent(`Visit request for ${v('pet')}`)}&body=${encodeURIComponent(text)}`; else mail.removeAttribute('href');
  };

  form.addEventListener('click', (e) => {
    const b = e.target.closest('[data-go]');
    if (!b) return;
    const to = Number(b.dataset.go);
    if (to > now && now >= 1 && !validate(leaves[now])) return;
    show(to);
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!validate(leaves[now])) return;
    build();
    show(5);
  });

  show(0, false);
  fit();
  addEventListener('resize', fit);
  document.fonts && document.fonts.ready.then(fit);
}

fillContacts();
setupMenu();
setupCare();
setupWall();
setupPassport();

/* ---------- The 3D visit ---------- */

const IMG = (id, w = 1500, h = 1000) => `https://images.unsplash.com/${id}?w=${w}&h=${h}&q=78&auto=format&fit=crop`;

const CHAPTERS = [
  { tag: 'The car', photo: 'photo-1559190394-df5a28aab5c5', wall: '#F2BC34', mood: 'nervous' },
  { tag: 'Waiting room', photo: 'photo-1644675272883-0c4d582528d8', wall: '#FFEFB8', mood: 'sniffy' },
  { tag: 'The table', photo: 'photo-1770836037289-e00e5f351d11', wall: '#2F45D8', mood: 'unsure' },
  { tag: 'Ears, eyes, teeth', photo: 'photo-1770836037816-4445dbd449fd', wall: '#F2BC34', mood: 'curious' },
  { tag: 'The tiny pinch', photo: 'photo-1770836037275-38b44e4b101f', wall: '#FFEFB8', mood: 'brave' },
  { tag: 'Home', photo: 'photo-1621371236495-1520d8dc72a5', wall: '#2F45D8', mood: 'proud' },
];

// How Biscuit carries himself in each mood. ear 0 = up, 1 = flat back.
const MOODS = {
  waggy:   { ear: 0.0, tail: 0.9, wag: 10, amp: 0.55, crouch: 0.0, head: 0.0, tilt: 0.15, sit: 1, tongue: 1 },
  nervous: { ear: 1.0, tail: -0.7, wag: 2, amp: 0.12, crouch: 0.7, head: 0.2, tilt: 0.0, sit: 0, tongue: 0 },
  sniffy:  { ear: 0.3, tail: 0.4, wag: 6, amp: 0.35, crouch: 0.1, head: 0.6, tilt: 0.0, sit: 0, tongue: 0 },
  unsure:  { ear: 0.6, tail: 0.0, wag: 3, amp: 0.2, crouch: 0.35, head: 0.05, tilt: 0.0, sit: 1, tongue: 0 },
  curious: { ear: 0.0, tail: 0.55, wag: 5, amp: 0.3, crouch: 0.0, head: -0.1, tilt: 0.4, sit: 1, tongue: 0 },
  brave:   { ear: 0.2, tail: 0.7, wag: 8, amp: 0.4, crouch: 0.0, head: -0.05, tilt: 0.1, sit: 1, tongue: 0 },
  proud:   { ear: 0.0, tail: 1.0, wag: 13, amp: 0.6, crouch: 0.0, head: -0.15, tilt: 0.0, sit: 0, tongue: 1 },
};

const ROOM = 10;            // distance between doorways
const DOOR_W = 4.8;         // doorway (and photo) size, 3:2
const DOOR_H = 3.2;
const DOOR_Y = 1.75;        // doorway centre height
const PAW_EYE = 0.62;       // camera height: Biscuit's eye line
const doorZ = (i) => 2 - i * ROOM; // i = 1..6; doorZ(0) = 2 is the hero spot

function canRun3D() {
  if (reduceMotion) return false;
  const small = Math.min(innerWidth, innerHeight) < 500;
  if (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4 && small) return false;
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch { return false; }
}

const smooth = (x) => { const t = clamp(x); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;

function makeTagTexture(THREE, n, label) {
  const c = document.createElement('canvas');
  c.width = 768; c.height = 256;
  const g = c.getContext('2d');
  const r = 70;
  g.fillStyle = '#FFF6D6';
  g.strokeStyle = '#1B1B1B';
  g.lineWidth = 12;
  g.beginPath();
  g.roundRect(8, 8, 752, 240, [r, r, r, 18]);
  g.fill(); g.stroke();
  g.beginPath(); g.arc(80, 128, 26, 0, Math.PI * 2); g.fillStyle = '#FFD35C'; g.fill(); g.stroke();
  g.fillStyle = '#2F45D8';
  g.font = '400 64px "Bagel Fat One", sans-serif';
  g.textBaseline = 'middle';
  g.fillText(String(n), 140, 132);
  g.fillStyle = '#1B1B1B';
  let size = 76;
  g.font = `400 ${size}px "Bagel Fat One", sans-serif`;
  while (g.measureText(label).width > 520 && size > 40) { size -= 4; g.font = `400 ${size}px "Bagel Fat One", sans-serif`; }
  g.fillText(label, 210, 134);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function makePawTrail(THREE) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#F4C340';
  g.fillRect(0, 0, 256, 512);
  g.fillStyle = 'rgba(160, 110, 0, 0.28)';
  const paw = (x, y, s, rot) => {
    g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
    g.beginPath(); g.ellipse(0, 10, 16, 13, 0, 0, Math.PI * 2); g.fill();
    [[-17, -6], [-7, -17], [7, -17], [17, -6]].forEach(([px, py]) => { g.beginPath(); g.ellipse(px, py, 6, 7.5, 0, 0, Math.PI * 2); g.fill(); });
    g.restore();
  };
  paw(96, 110, 1, -0.12); paw(160, 230, 1, 0.12); paw(96, 360, 1, -0.12); paw(160, 480, 1, 0.12);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function buildDog(THREE) {
  const fur = new THREE.MeshPhysicalMaterial({ color: '#C98A4B', roughness: 0.82, sheen: 1, sheenRoughness: 0.55, sheenColor: new THREE.Color('#FFE2B4') });
  const cream = new THREE.MeshPhysicalMaterial({ color: '#FFF1DC', roughness: 0.85, sheen: 1, sheenRoughness: 0.6, sheenColor: new THREE.Color('#FFFFFF') });
  const earMat = new THREE.MeshPhysicalMaterial({ color: '#7E4C22', roughness: 0.8, sheen: 1, sheenRoughness: 0.5, sheenColor: new THREE.Color('#E6B37A') });
  const gloss = new THREE.MeshPhysicalMaterial({ color: '#141414', roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.1 });
  const pink = new THREE.MeshPhysicalMaterial({ color: '#E8768A', roughness: 0.45, clearcoat: 0.6 });
  const collarMat = new THREE.MeshPhysicalMaterial({ color: '#2F45D8', roughness: 0.4, clearcoat: 0.5 });
  const brass = new THREE.MeshStandardMaterial({ color: '#E5B23B', metalness: 0.9, roughness: 0.28 });
  const plasterMat = new THREE.MeshStandardMaterial({ color: '#FFF6D6', roughness: 0.9 });
  const mesh = (geo, mat, parent, pos = [0, 0, 0], rot = [0, 0, 0], scl = [1, 1, 1]) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(...pos); m.rotation.set(...rot); m.scale.set(...scl);
    m.castShadow = true;
    parent.add(m);
    return m;
  };
  const sphere = new THREE.SphereGeometry(1, 40, 28);

  const dog = new THREE.Group();
  const body = new THREE.Group();
  body.position.y = 0.42;
  dog.add(body);
  mesh(new THREE.CapsuleGeometry(0.17, 0.4, 10, 24), fur, body, [0, 0, -0.02], [Math.PI / 2, 0, 0], [1, 1, 1.06]);
  mesh(sphere, cream, body, [0, -0.03, 0.19], [0, 0, 0], [0.16, 0.17, 0.14]);
  mesh(sphere, fur, body, [0, 0.02, -0.22], [0, 0, 0], [0.175, 0.17, 0.16]);
  const neck = mesh(new THREE.CapsuleGeometry(0.095, 0.14, 8, 18), fur, body, [0, 0.12, 0.24], [-0.7, 0, 0]);
  neck.castShadow = true;
  const collar = mesh(new THREE.TorusGeometry(0.1, 0.022, 12, 40), collarMat, body, [0, 0.11, 0.25], [Math.PI / 2 - 0.7, 0, 0]);
  const tag = mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.008, 28), brass, body, [0, 0.0, 0.33], [Math.PI / 2 - 0.25, 0, 0]);
  const plaster = mesh(new THREE.BoxGeometry(0.012, 0.07, 0.11), plasterMat, body, [0.172, 0.06, 0.1], [0, 0, 0.05]);
  plaster.visible = false;

  const head = new THREE.Group();
  head.position.set(0, 0.2, 0.33);
  body.add(head);
  mesh(sphere, fur, head, [0, 0.03, 0.02], [0, 0, 0], [0.155, 0.142, 0.16]);
  mesh(new THREE.CapsuleGeometry(0.072, 0.09, 8, 18), cream, head, [0, -0.035, 0.16], [Math.PI / 2, 0, 0], [1.05, 1, 0.92]);
  mesh(sphere, gloss, head, [0, -0.005, 0.25], [0, 0, 0], [0.036, 0.028, 0.026]);
  const tongue = mesh(sphere, pink, head, [0, -0.105, 0.19], [0.5, 0, 0], [0.038, 0.012, 0.06]);
  [-1, 1].forEach((sx) => {
    mesh(sphere, gloss, head, [0.068 * sx, 0.06, 0.135], [0, 0, 0], [0.027, 0.03, 0.022]);
    mesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshBasicMaterial({ color: '#FFFFFF' }), head, [0.075 * sx, 0.072, 0.152], [0, 0, 0], [0.007, 0.007, 0.004]).castShadow = false;
  });
  const ears = [-1, 1].map((sx) => {
    const p = new THREE.Group();
    p.position.set(0.11 * sx, 0.13, 0.0);
    head.add(p);
    mesh(sphere, earMat, p, [0.02 * sx, -0.09, 0], [0, 0, 0.15 * sx], [0.05, 0.13, 0.085]);
    p.userData.side = sx;
    return p;
  });

  const tail = new THREE.Group();
  tail.position.set(0, 0.06, -0.36);
  body.add(tail);
  mesh(new THREE.CapsuleGeometry(0.03, 0.24, 6, 12), fur, tail, [0, 0.14, 0]);
  mesh(sphere, cream, tail, [0, 0.29, 0], [0, 0, 0], [0.032, 0.04, 0.032]);

  const legs = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([sx, sz]) => {
    const p = new THREE.Group();
    p.position.set(0.095 * sx, -0.04, 0.2 * sz);
    body.add(p);
    mesh(new THREE.CapsuleGeometry(0.052, 0.24, 6, 14), fur, p, [0, -0.17, 0]);
    mesh(sphere, cream, p, [0, -0.35, 0.025], [0, 0, 0], [0.062, 0.04, 0.08]);
    p.userData.front = sz > 0;
    p.userData.side = sx;
    return p;
  });

  dog.traverse((o) => { if (o.isMesh) o.receiveShadow = false; });
  return { dog, body, head, ears, tail, legs, tongue, plaster, tag, collar };
}

function buildBowl(THREE, mat) {
  const pts = [[0, 0], [0.2, 0], [0.24, 0.02], [0.27, 0.11], [0.25, 0.12], [0.2, 0.04], [0, 0.04]].map(([x, y]) => new THREE.Vector2(x, y));
  const g = new THREE.Group();
  const bowl = new THREE.Mesh(new THREE.LatheGeometry(pts, 48), mat);
  bowl.castShadow = true;
  const water = new THREE.Mesh(new THREE.CircleGeometry(0.23, 40), new THREE.MeshPhysicalMaterial({ color: '#9FD3F2', roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.85 }));
  water.rotation.x = -Math.PI / 2; water.position.y = 0.085;
  g.add(bowl, water);
  return g;
}

function buildBone(THREE, mat) {
  const g = new THREE.Group();
  const s = new THREE.SphereGeometry(0.05, 20, 14);
  const shaft = new THREE.Mesh(new THREE.CapsuleGeometry(0.035, 0.2, 6, 14), mat);
  shaft.rotation.z = Math.PI / 2;
  g.add(shaft);
  [[-0.14, 0.035], [-0.14, -0.035], [0.14, 0.035], [0.14, -0.035]].forEach(([x, z]) => { const m = new THREE.Mesh(s, mat); m.position.set(x, 0, z); g.add(m); });
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return g;
}

async function startScene() {
  const THREE = await import('three');
  const canvas = document.getElementById('scene');
  const stage = canvas.parentElement;
  const isPhone = matchMedia('(max-width: 767px)').matches;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !isPhone, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, isPhone ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  const GROUND = new THREE.Color('#FFD35C');
  scene.background = GROUND;
  scene.fog = new THREE.Fog(GROUND, 10, 28);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new THREE.RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;

  const camera = new THREE.PerspectiveCamera(isPhone ? 58 : 48, 1, 0.05, 80);

  scene.add(new THREE.HemisphereLight('#FFF7DD', '#C9952A', 1.25));
  const sun = new THREE.DirectionalLight('#FFF2D0', 2.4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 0.5, far: 20 });
  sun.shadow.bias = -0.0004;
  sun.shadow.radius = 4;
  scene.add(sun, sun.target);

  // Floor and the paw-print trail Biscuit follows
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 120), new THREE.MeshStandardMaterial({ color: '#F6C846', roughness: 1 }));
  floor.rotation.x = -Math.PI / 2; floor.position.z = -50; floor.receiveShadow = true;
  scene.add(floor);
  const trailTex = makePawTrail(THREE);
  trailTex.repeat.set(1, 64);
  const trail = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 100), new THREE.MeshStandardMaterial({ map: trailTex, roughness: 1 }));
  trail.rotation.x = -Math.PI / 2; trail.position.set(0, 0.002, -45); trail.receiveShadow = true;
  scene.add(trail);

  // Walls with doorways; each doorway holds that chapter's photograph
  const loader = new THREE.TextureLoader();
  loader.setCrossOrigin('anonymous');
  const ink = new THREE.MeshStandardMaterial({ color: '#1B1B1B', roughness: 0.6 });
  const tags = [];
  const photos = [];
  const strings = new THREE.MeshStandardMaterial({ color: '#1B1B1B', roughness: 0.8 });
  const holePath = (w, h, y) => {
    const p = new THREE.Path();
    p.moveTo(-w / 2, y - h / 2); p.lineTo(-w / 2, y + h / 2); p.lineTo(w / 2, y + h / 2); p.lineTo(w / 2, y - h / 2); p.lineTo(-w / 2, y - h / 2);
    return p;
  };
  CHAPTERS.forEach((ch, idx) => {
    const i = idx + 1;
    const z = doorZ(i);
    const wallShape = new THREE.Shape();
    wallShape.moveTo(-20, 0); wallShape.lineTo(20, 0); wallShape.lineTo(20, 9); wallShape.lineTo(-20, 9); wallShape.lineTo(-20, 0);
    wallShape.holes.push(holePath(DOOR_W, DOOR_H, DOOR_Y));
    const wall = new THREE.Mesh(new THREE.ExtrudeGeometry(wallShape, { depth: 0.3, bevelEnabled: false }), new THREE.MeshStandardMaterial({ color: ch.wall, roughness: 0.92 }));
    wall.position.z = z - 0.3;
    wall.receiveShadow = true;
    scene.add(wall);

    const frameShape = new THREE.Shape();
    const fw = DOOR_W + 0.36, fh = DOOR_H + 0.36;
    frameShape.moveTo(-fw / 2, DOOR_Y - fh / 2); frameShape.lineTo(fw / 2, DOOR_Y - fh / 2); frameShape.lineTo(fw / 2, DOOR_Y + fh / 2); frameShape.lineTo(-fw / 2, DOOR_Y + fh / 2); frameShape.lineTo(-fw / 2, DOOR_Y - fh / 2);
    frameShape.holes.push(holePath(DOOR_W, DOOR_H, DOOR_Y));
    const frame = new THREE.Mesh(new THREE.ExtrudeGeometry(frameShape, { depth: 0.12, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 3 }), ink);
    frame.position.z = z - 0.02;
    frame.castShadow = true;
    scene.add(frame);

    const photoMat = new THREE.MeshBasicMaterial({ color: '#FFE89B', transparent: true, toneMapped: false, fog: false });
    loader.load(IMG(ch.photo), (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
      photoMat.map = tex; photoMat.color.set('#FFFFFF'); photoMat.needsUpdate = true;
    });
    const photo = new THREE.Mesh(new THREE.PlaneGeometry(DOOR_W, DOOR_H), photoMat);
    photo.position.set(0, DOOR_Y, z - 0.12);
    scene.add(photo);
    photos.push(photo);

    // Hanging chapter tag: the navigation inside the scene
    const tagGroup = new THREE.Group();
    tagGroup.position.set(0, DOOR_Y + DOOR_H / 2 + 0.78, z + 0.35);
    const tagMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.95, 0.65), new THREE.MeshStandardMaterial({ map: makeTagTexture(THREE, i, ch.tag), transparent: true, alphaTest: 0.5, roughness: 0.7, side: THREE.DoubleSide }));
    tagMesh.castShadow = true;
    tagMesh.userData.chapter = i;
    tagGroup.add(tagMesh);
    [-0.7, 0.7].forEach((x) => {
      const s = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 6, 6), strings);
      s.position.set(x, 3.3, 0);
      tagGroup.add(s);
    });
    tagGroup.userData.phase = i * 1.3;
    scene.add(tagGroup);
    tags.push(tagGroup);
  });

  // Props: one per room, so each room has something to sniff
  const cobalt = new THREE.MeshPhysicalMaterial({ color: '#2F45D8', roughness: 0.35, clearcoat: 0.6 });
  const steel = new THREE.MeshPhysicalMaterial({ color: '#C9CED6', metalness: 0.75, roughness: 0.25 });
  const treatMat = new THREE.MeshStandardMaterial({ color: '#B8743A', roughness: 0.7 });
  const mat = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.03, 0.8), new THREE.MeshStandardMaterial({ color: '#1B1B1B', roughness: 1 }));
  mat.position.set(0, 0.015, 0.9); mat.receiveShadow = true; scene.add(mat);
  const bowl = buildBowl(THREE, cobalt); bowl.position.set(0.75, 0, doorZ(2) + 5.2); scene.add(bowl);
  const table = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.1, 1.0), steel);
  table.position.set(0, 0.05, doorZ(3) + 3); table.castShadow = table.receiveShadow = true; scene.add(table);
  const TABLE_TOP = 0.1;
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.09, 24, 16), new THREE.MeshBasicMaterial({ color: '#FFFBEA' }));
  lamp.position.set(-0.55, 0.9, doorZ(4) + 3.1); scene.add(lamp);
  const lampLight = new THREE.PointLight('#FFF4D0', 0, 3);
  lamp.add(lampLight);
  const bone = buildBone(THREE, treatMat); bone.position.set(-0.45, 0.05, doorZ(5) + 3.4); bone.rotation.y = 0.6; scene.add(bone);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.11, 32, 20), new THREE.MeshPhysicalMaterial({ color: '#C8E04A', roughness: 0.9, sheen: 1, sheenColor: new THREE.Color('#F4FFB0') }));
  ball.castShadow = true; ball.position.set(0.5, 0.11, doorZ(6) + 3.6); scene.add(ball);

  const D = buildDog(THREE);
  scene.add(D.dog);

  // Scroll mapping: hero is s in [-1, 0], chapter i is s in [i-1, i]
  const segs = [document.getElementById('top'), ...document.querySelectorAll('.chapter')];
  let offsets = [];
  const measure = () => {
    offsets = segs.map((el) => { const r = el.getBoundingClientRect(); return { top: r.top + scrollY, h: el.offsetHeight }; });
  };
  const scrollToS = () => {
    const y = scrollY;
    for (let k = segs.length - 1; k >= 0; k--) {
      const o = offsets[k];
      if (y >= o.top) return Math.min(6, k - 1 + clamp((y - o.top) / o.h));
    }
    return -1;
  };

  const pointer = new THREE.Vector2(0, 0);
  const pointerSmooth = new THREE.Vector2(0, 0);
  addEventListener('pointermove', (e) => { pointer.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); }, { passive: true });

  // Pose state, eased toward the mood of the moment
  const pose = { ...MOODS.waggy };
  const moodWord = document.getElementById('mood-word');
  const menuLinks = [...document.querySelectorAll('.menu ol a')];
  let lastMood = '';

  const dogAt = (s) => {
    if (s < 0) {
      const q = s + 1;
      return { x: 0, z: lerp(1.2, -0.2, smooth((q - 0.55) / 0.45)), face: Math.PI * smooth((q - 0.3) / 0.45), y: 0, walking: q > 0.55 && q < 1 };
    }
    const i = Math.min(6, Math.floor(s) + 1);
    const q = s - (i - 1);
    const zP = doorZ(i - 1);
    const start = i === 1 ? -0.2 : zP - 2.4;
    const end = doorZ(i) + 3;
    const k = smooth(q / 0.66);
    let y = 0;
    if (i === 3) y = TABLE_TOP * smooth((q - 0.5) / 0.12);
    return { x: Math.sin(q * Math.PI) * 0.25 * (i % 2 ? 1 : -1), z: lerp(start, end, k), face: Math.PI, y, walking: q < 0.66 };
  };

  const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const camAt = (s, d) => {
    const behind = v3(d.x + 0.85, d.y + PAW_EYE, d.z + 2.5);
    const behindLook = v3(d.x * 0.5, d.y + 0.45, d.z - 2.5);
    if (s < 0) {
      const q = s + 1;
      const heroPos = isPhone ? v3(0, 0.95, 4.9) : v3(-1.15, 0.78, 4.5);
      const heroLook = isPhone ? v3(0, 1.05, 1.2) : v3(-0.62, 0.5, 1.2);
      const k = smooth((q - 0.35) / 0.65);
      return { pos: heroPos.lerp(behind, k), look: heroLook.lerp(behindLook, k) };
    }
    const i = Math.min(6, Math.floor(s) + 1);
    const q = s - (i - 1);
    const zD = doorZ(i);
    if (i > 1 && q < 0.2) {
      const k = smooth(q / 0.2);
      const out = v3(0, DOOR_Y, doorZ(i - 1) - 0.25);
      return { pos: out.lerp(behind, k), look: v3(0, DOOR_Y - 0.1, out.z - 4).lerp(behindLook, k) };
    }
    if (q > 0.68) {
      const k = (q - 0.68) / 0.32;
      const fill = v3(0, DOOR_Y, zD + (isPhone ? 2.2 : 2.7));
      const through = v3(0, DOOR_Y, zD - 0.25); // meets the next room's starting point
      // The last photo (home) stays framed instead of being walked through
      const pos = k < 0.6 || i === 6 ? behind.lerp(fill, smooth(k / 0.6)) : fill.lerp(through, smooth((k - 0.6) / 0.4));
      return { pos, look: behindLook.lerp(v3(0, DOOR_Y - 0.1, zD - 4.25), smooth(k / 0.5)) };
    }
    return { pos: behind, look: behindLook };
  };

  const resize = () => {
    const w = stage.clientWidth, h = stage.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    measure();
  };
  new ResizeObserver(resize).observe(stage);
  addEventListener('load', measure);
  if (document.fonts) document.fonts.ready.then(measure);
  resize();

  // Clicking a hanging tag jumps to its chapter
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const tagMeshes = tags.map((t) => t.children[0]);
  const pick = (e) => {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(tagMeshes, false)[0];
    return hit ? hit.object.userData.chapter : 0;
  };
  canvas.addEventListener('pointermove', (e) => canvas.classList.toggle('over-tag', !!pick(e)));
  canvas.addEventListener('click', (e) => {
    const n = pick(e);
    if (n) document.getElementById(`ch${n}`).scrollIntoView({ behavior: 'smooth' });
  });

  let sNow = scrollToS();
  let running = false;
  let walkPhase = 0;
  let lastZ = 0;
  const timer = new THREE.Timer();
  timer.connect(document);

  const frame = (stamp) => {
    if (!running) return;
    requestAnimationFrame(frame);
    timer.update(stamp);
    const dt = Math.min(timer.getDelta(), 0.05);
    const t = timer.getElapsed();
    const sTarget = scrollToS();
    sNow += (sTarget - sNow) * Math.min(1, dt * 7);
    const s = sNow;

    const ci = s < 0 ? 0 : Math.min(6, Math.floor(s) + 1);
    const q = s < 0 ? s + 1 : s - (ci - 1);
    const moodName = ci === 0 ? 'waggy' : CHAPTERS[ci - 1].mood;
    const m = MOODS[moodName];
    if (moodName !== lastMood) {
      lastMood = moodName;
      moodWord.textContent = moodName;
      moodWord.closest('.mood').classList.toggle('is-off', ci === 0);
      menuLinks.forEach((a, k) => a.setAttribute('aria-current', String(k + 1 === ci)));
    }
    const ease = Math.min(1, dt * 4);
    Object.keys(pose).forEach((key) => { pose[key] += (m[key] - pose[key]) * ease; });

    const d = dogAt(s);
    const speed = Math.abs(d.z - lastZ) / Math.max(dt, 1e-4);
    lastZ = d.z;
    const moving = speed > 0.05;
    walkPhase += Math.min(speed, 3) * dt * 9;

    // Sitting happens at the end of a chapter's walk, and in the hero
    const sitTarget = ci === 0 ? (q < 0.3 ? 1 : 0) : m.sit * smooth((q - 0.62) / 0.12);
    const sit = sitTarget;

    D.dog.position.set(d.x, d.y + (moodName === 'proud' && !moving ? Math.abs(Math.sin(t * 5)) * 0.05 : 0), d.z);
    D.dog.rotation.y = d.face;
    D.body.position.y = 0.42 - pose.crouch * 0.06 - sit * 0.08;
    D.body.rotation.x = -sit * 0.42 + (moving ? Math.sin(walkPhase * 2) * 0.02 : 0);
    D.legs.forEach((leg) => {
      const swing = moving ? Math.sin(walkPhase + (leg.userData.front ? 0 : Math.PI) + (leg.userData.side > 0 ? Math.PI : 0)) * 0.55 : 0;
      leg.rotation.x = swing + (leg.userData.front ? sit * 0.42 : -sit * 1.25);
      leg.position.y = -0.04 + (leg.userData.front ? 0 : sit * 0.06);
    });

    // Head follows the pointer, blended with the mood
    pointerSmooth.lerp(pointer, Math.min(1, dt * 5));
    const facing = Math.cos(d.face);
    const sniff = moodName === 'sniffy' ? Math.sin(t * 14) * 0.03 : 0;
    D.head.rotation.y = clamp(pointerSmooth.x * 0.75 * facing, -0.8, 0.8);
    D.head.rotation.x = pose.head + sit * 0.42 - pointerSmooth.y * 0.3 * Math.abs(facing) + sniff;
    D.head.rotation.z = pose.tilt * Math.sin(t * 0.8) * 0.6 + pose.tilt * 0.3;
    D.ears.forEach((e) => {
      const flop = Math.sin(t * 3 + e.userData.side) * 0.05 * (moving ? 2 : 1);
      e.rotation.z = e.userData.side * (0.25 - pose.ear * 0.55) + flop;
      e.rotation.x = -pose.ear * 0.9;
    });
    D.tail.rotation.x = -0.35 - pose.tail * 0.65;
    D.tail.rotation.z = Math.sin(t * pose.wag) * pose.amp;
    D.tongue.visible = pose.tongue > 0.5;
    D.tongue.scale.z = 0.06 + Math.sin(t * 9) * 0.006;
    D.plaster.visible = ci >= 5 && (ci > 5 || q > 0.55);
    D.tag.rotation.z = Math.sin(t * 4) * 0.2;

    // Props react
    lampLight.intensity = ci === 4 ? 2.2 * smooth((q - 0.4) / 0.2) : 0;
    ball.position.x = 0.5 + Math.sin(t * 1.2) * 0.12;
    ball.rotation.z = -Math.sin(t * 1.2) * 1.1;

    tags.forEach((g) => { g.rotation.z = Math.sin(t * 1.1 + g.userData.phase) * 0.05; g.rotation.y = Math.sin(t * 0.7 + g.userData.phase) * 0.12; });

    const c = camAt(s, d);
    camera.position.copy(c.pos);
    camera.lookAt(c.look);

    // Photo dissolves as the camera passes through its doorway
    photos.forEach((p) => {
      const dist = camera.position.z - p.position.z;
      p.material.opacity = dist < 0 ? 0 : clamp((dist - 0.08) / 0.5);
      p.visible = dist > -0.1 && dist < 30;
    });

    sun.position.set(d.x + 2.5, 5.5, d.z + 3.5);
    sun.target.position.set(d.x, 0, d.z);

    renderer.render(scene, camera);
  };

  const io = new IntersectionObserver(([entry]) => {
    const on = entry.isIntersecting && !document.hidden;
    if (on && !running) { running = true; measure(); requestAnimationFrame(frame); }
    if (!on) running = false;
  });
  io.observe(document.getElementById('story'));
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) running = false;
    else if (!running) { running = true; requestAnimationFrame(frame); }
  });

  // Tag textures need the display font loaded first
  if (document.fonts) document.fonts.load('400 64px "Bagel Fat One"').then(() => {
    tags.forEach((g, k) => {
      const mtl = g.children[0].material;
      mtl.map.dispose();
      mtl.map = makeTagTexture(THREE, k + 1, CHAPTERS[k].tag);
      mtl.needsUpdate = true;
    });
  });
}

// Start the 3D last, after every constant above is declared (see the compass-yacht lesson).
function boot3D() {
  if (!canRun3D()) return;
  root.classList.add('has-3d');
  startScene().catch((err) => {
    console.warn('3D scene could not start, showing the still version.', err);
    root.classList.remove('has-3d');
  });
}
boot3D();

// Coffret DC en 3D : chargé seulement quand on approche de la section (voir index.html).
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const view = document.querySelector('.box3d-view');
const btnDoor = document.getElementById('boxDoor'), btnQ1 = document.getElementById('boxQ1'), btnReset = document.getElementById('boxReset');
const items = [...document.querySelectorAll('.box3d-list details')];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const rad = THREE.MathUtils.degToRad;

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.92;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.42;
const key = new THREE.DirectionalLight(0xfff0dc, 2.6);
key.position.set(3.5, 5, 7);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
Object.assign(key.shadow.camera, { left: -4.5, right: 3.5, top: 3.5, bottom: -3.5, near: 1, far: 18 });
key.shadow.bias = -0.0004;
key.shadow.normalBias = 0.02;
const rim = new THREE.DirectionalLight(0xffd9b0, 0.5);
rim.position.set(6, 3, -4);
scene.add(key, rim);

// même cadrage que l'image de repli : le passage à la 3D ne se voit pas
const camera = new THREE.PerspectiveCamera(30, 1, 0.5, 40);
const HOME = { target: new THREE.Vector3(-0.45, -0.15, 0.8), az: rad(24), el: rad(10), dist: 11.2 };
const CLOSED = { ...HOME, target: new THREE.Vector3(0, -0.15, 0.8) };
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableZoom = controls.enablePan = false;
controls.enableDamping = !calm;
controls.minAzimuthAngle = rad(-75); controls.maxAzimuthAngle = rad(80);
controls.minPolarAngle = rad(45); controls.maxPolarAngle = rad(110);
controls.rotateSpeed = 0.7;
renderer.domElement.style.touchAction = 'pan-y';          // le doigt vertical fait défiler la page

const gltf = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('coffret-dc.glb');
const model = gltf.scene, part = {};
model.traverse(function (o) {
  if (o.isMesh) {
    o.castShadow = o.receiveShadow = true;
    o.material = o.material.clone();
    if (o.material.map) o.material.map.anisotropy = 8;
  }
});
['Porte', 'Q1_poignee', 'F1', 'Q1', 'F2', 'X1', 'Fils'].forEach(function (n) { part[n] = model.getObjectByName(n); });
scene.add(model);
// la compression recentre chaque pièce : on remet les axes de rotation sur les charnières et sur l'axe de -Q1
[['Porte', -1.7, 0, 1.63], ['Q1_poignee', 0, 0.85, 0.9]].forEach(function (a) {
  const g = new THREE.Group(); g.position.set(a[1], a[2], a[3]); model.add(g); g.updateWorldMatrix(true, false);
  g.attach(part[a[0]]); part[a[0]] = g;
});

/* ---- animation à la demande : on ne dessine que si quelque chose bouge ---- */
const tweens = new Map();
let dirty = true, visible = true;
function tween(name, ms, step, done) {
  tweens.set(name, { t0: performance.now(), ms: calm ? 1 : ms, step, done });
}
const ease = function (x) { return 1 - Math.pow(1 - x, 4); };
function place(c) {
  controls.target.copy(c.target);
  camera.position.set(Math.sin(c.az) * Math.cos(c.el), Math.sin(c.el), Math.cos(c.az) * Math.cos(c.el)).multiplyScalar(c.dist).add(c.target);
  camera.lookAt(c.target);
}
function current() {
  const v = camera.position.clone().sub(controls.target), d = v.length();
  return { target: controls.target.clone(), az: Math.atan2(v.x, v.z), el: Math.asin(v.y / d), dist: d };
}
function fly(to, ms, done) {
  const a = current();
  tween('cam', ms || 900, function (k) {
    place({ target: a.target.clone().lerp(to.target, k), az: a.az + (to.az - a.az) * k, el: a.el + (to.el - a.el) * k, dist: a.dist + (to.dist - a.dist) * k });
  }, done);
}
controls.addEventListener('start', function () { tweens.delete('cam'); });

/* ---- porte et poignée ---- */
let open = true, on = true;
part.Porte.rotation.y = rad(-112);
function setDoor(v) {
  open = v; btnDoor.setAttribute('aria-pressed', String(!v));
  const a = part.Porte.rotation.y, b = v ? rad(-112) : 0;
  tween('door', 900, function (k) { part.Porte.rotation.y = a + (b - a) * k; });
}
function setQ1(v) {
  on = v; btnQ1.setAttribute('aria-pressed', String(!v));
  const a = part.Q1_poignee.rotation.z, b = v ? 0 : rad(-90);
  tween('q1', 350, function (k) { part.Q1_poignee.rotation.z = a + (b - a) * k; });
  if (!open) setDoor(true);
}
btnDoor.addEventListener('click', function () { select(null); fly(open ? CLOSED : HOME); setDoor(!open); });
btnQ1.addEventListener('click', function () { setQ1(!on); });
btnReset.addEventListener('click', function () { select(null); fly(open ? HOME : CLOSED); });

/* ---- composants : la liste, les repères et le modèle restent synchronisés ---- */
const FOCUS = {
  X1: [0, -0.75, 0.6, 5.2], F1: [-0.71, 0.86, 0.75, 4.2], Q1: [0, 0.86, 0.75, 4.2], F2: [0.74, 0.86, 0.75, 4.2], PE: [0.1, -0.7, 0.6, 4.4]
};
const TAG = { X1: [-0.98, 0.02, 0.68], F1: [-0.71, 1.66, 0.68], Q1: [0, 1.66, 0.68], F2: [0.74, 1.66, 0.68], PE: [0, -1.16, 0.7] };
let sel = null;
function tint(name, hex) {
  const g = part[name]; if (!g) return;
  g.traverse(function (o) { if (o.isMesh) { o.material.emissive.setHex(hex); o.material.emissiveIntensity = hex ? 0.16 : 0; } });
}
function select(k) {
  if (k === sel) return;
  if (sel) tint(sel, 0);
  sel = k;
  items.forEach(function (d) { d.open = d.dataset.part === k; });
  tags.forEach(function (t) { t.el.classList.toggle('on', t.k === k); });
  if (k) {
    tint(k, 0xffa12e);
    const f = FOCUS[k];
    if (!open) setDoor(true);
    fly({ target: new THREE.Vector3(f[0], f[1], f[2]), az: rad(14), el: rad(8), dist: f[3] });
  }
  dirty = true;
}
const tags = Object.keys(TAG).map(function (k) {
  const el = document.createElement('button');
  el.type = 'button'; el.className = 'box3d-tag'; el.textContent = k === 'PE' ? k : '-' + k; el.tabIndex = -1; el.setAttribute('aria-hidden', 'true');
  el.addEventListener('click', function () { if (sel === k) { select(null); fly(HOME); } else select(k); });
  view.appendChild(el);
  return { k, el, p: new THREE.Vector3(TAG[k][0], TAG[k][1], TAG[k][2]) };
});
items.forEach(function (d) {
  d.addEventListener('toggle', function () {
    const k = d.dataset.part;
    if (d.open && sel !== k) select(k);
    else if (!d.open && sel === k) { select(null); fly(HOME); }
  });
});

/* ---- clic sur le modèle ---- */
const ray = new THREE.Raycaster(), pt = new THREE.Vector2(); let down = null;
renderer.domElement.addEventListener('pointerdown', function (e) { down = [e.clientX, e.clientY]; });
renderer.domElement.addEventListener('pointerup', function (e) {
  if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return;
  const r = view.getBoundingClientRect();
  pt.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2);
  ray.setFromCamera(pt, camera);
  let o = (ray.intersectObject(model, true)[0] || {}).object;
  while (o && !part[o.name]) o = o.parent;
  if (!o) return;
  if (o.name === 'Q1_poignee') setQ1(!on);
  else if (o.name === 'Porte') btnDoor.click();
  else if (FOCUS[o.name]) select(o.name);
});
renderer.domElement.tabIndex = 0;
renderer.domElement.addEventListener('keydown', function (e) {
  const d = { ArrowLeft: [-0.2, 0], ArrowRight: [0.2, 0], ArrowUp: [0, 0.12], ArrowDown: [0, -0.12] }[e.key];
  if (!d) return;
  e.preventDefault();
  const c = current();
  c.az = THREE.MathUtils.clamp(c.az + d[0], rad(-75), rad(80)); c.el = THREE.MathUtils.clamp(c.el + d[1], rad(-20), rad(45));
  fly(c, 250);
});

/* ---- taille, boucle ---- */
const v3 = new THREE.Vector3();
function resize() {
  const w = view.clientWidth, h = view.clientHeight;
  renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); dirty = true;
}
new ResizeObserver(resize).observe(view);
new IntersectionObserver(function (e) { visible = e[0].isIntersecting; dirty = true; }).observe(view);
controls.addEventListener('change', function () { dirty = true; });
function frame(now) {
  requestAnimationFrame(frame);
  if (!visible) return;
  tweens.forEach(function (t, n) {
    const x = Math.min(1, Math.max(0, (now - t.t0) / t.ms));
    t.step(ease(x)); dirty = true;
    if (x === 1) { tweens.delete(n); if (t.done) t.done(); }
  });
  if (!tweens.has('cam')) controls.update();
  if (!dirty) return;
  dirty = false;
  renderer.render(scene, camera);
  // en gros plan, les étiquettes dessinées sur le modèle suffisent
  // vus de côté, les repères flotteraient sur la tôle : on les masque aussi
  const hide = part.Porte.rotation.y > rad(-80) || Math.abs(controls.getAzimuthalAngle()) > rad(46), w = view.clientWidth, h = view.clientHeight;
  tags.forEach(function (t) {
    v3.copy(t.p).project(camera);
    const x = (v3.x + 1) / 2 * w, y = (1 - v3.y) / 2 * h;
    t.el.style.transform = 'translate(-50%,-50%) translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
    t.el.hidden = hide || sel || x < 20 || x > w - 20 || y < 12 || y > h - 12;
  });
}
place(HOME); controls.update();
view.prepend(renderer.domElement);
resize();
requestAnimationFrame(frame);
requestAnimationFrame(function () { view.closest('.box3d').classList.add('ready'); });

// un seul mouvement d'invitation, quand le coffret arrive à l'écran
if (!calm) new IntersectionObserver(function (e, io) {
  if (!e[0].isIntersecting) return;
  io.disconnect();
  if (sel) return;
  fly({ ...HOME, az: rad(-14) }, 1400, function () { fly(HOME, 1400); });
}, { threshold: 0.6 }).observe(view);

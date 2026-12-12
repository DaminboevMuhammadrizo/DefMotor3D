/* =====================================================================
   DEFT MOTO — 3D dvigatel (Three.js)
   Kinematografik studiya: iliq kontur nuri, kontakt soya, chang zarralari.
   Har qanday .glb model avtomatik o'lchamga keltiriladi va markazlashtiriladi.
   ===================================================================== */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const V = THREE.Vector3;
const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
const MOBILE = () => innerWidth < 820;
const ease = (t) => 1 - Math.pow(1 - t, 3);
const damp = (a, b, l, dt) => a + (b - a) * (1 - Math.exp(-l * dt));

/* ---------------- Model yuklash (kesh bilan) ---------------- */
const loader = new GLTFLoader();
const draco = new DRACOLoader();
draco.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.6/');
loader.setDRACOLoader(draco);
const cache = new Map();

export function preload(url) {
  if (!url) return Promise.reject(new Error('no url'));
  if (!cache.has(url)) {
    const listeners = new Set();
    const p = new Promise((res, rej) => loader.load(url, (g) => res(g.scene), (e) => listeners.forEach((f) => f(e)), rej));
    p.listeners = listeners;
    p.catch(() => cache.delete(url));
    cache.set(url, p);
  }
  return cache.get(url);
}
function loadClone(url, onProgress) {
  const p = preload(url);
  if (onProgress && p.listeners) p.listeners.add(onProgress);
  return p.then((s) => { p.listeners?.delete(onProgress); return s.clone(true); });
}

/* ---------------- Umumiy teksturalar ---------------- */
let shadowTex, dustTex;
function radialTexture(stops, size = 256) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  stops.forEach(([o, col]) => g.addColorStop(o, col));
  x.fillStyle = g; x.fillRect(0, 0, size, size);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/* ---------------- Sahna ---------------- */
/**
 * createStage(canvas, opts)
 *  opts.controls  — foydalanuvchi aylantira oladimi (mahsulot sahifasi)
 *  opts.autoRotate
 *  opts.dust      — havodagi zarralar
 *  opts.onProgress(0..1), opts.onLoad(), opts.onError(err), opts.onInteract()
 */
export function createStage(canvas, opts = {}) {
  const o = { controls: true, autoRotate: true, dust: true, ...opts };
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, MOBILE() ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.04).texture;
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(30, 1, 0.05, 100);
  camera.position.set(0, 1.2, 6);

  // Kinematografik yorug'lik: iliq kalit + amber kontur + sovuq to'ldiruvchi
  const key = new THREE.DirectionalLight(0xfff1dc, 2.1); key.position.set(3, 5, 4);
  const rim = new THREE.SpotLight(0xffa83a, 60, 18, 0.6, 0.8, 1.6); rim.position.set(-3.5, 3, -3.5);
  const rim2 = new THREE.SpotLight(0xffc66b, 28, 18, 0.6, 0.9, 1.6); rim2.position.set(3.8, 1.5, -3);
  const fill = new THREE.DirectionalLight(0x9fb4ff, 0.35); fill.position.set(-4, 1, 3);
  scene.add(new THREE.HemisphereLight(0xfff4e6, 0x20160f, 0.35), key, rim, rim2, fill);

  // Kontakt soya
  shadowTex ||= radialTexture([[0, 'rgba(0,0,0,0.55)'], [0.45, 'rgba(0,0,0,0.22)'], [1, 'rgba(0,0,0,0)']]);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2;
  shadow.renderOrder = -1;
  scene.add(shadow);

  // Amber "sahna nuri" — model orqasidagi yumshoq yorug' doira
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({
    map: radialTexture([[0, 'rgba(255,184,77,0.55)'], [0.4, 'rgba(232,150,46,0.16)'], [1, 'rgba(232,150,46,0)']]),
    transparent: true, depthWrite: false, opacity: 0.0,
  }));
  halo.renderOrder = -2;
  scene.add(halo);

  // Chang zarralari (juda nozik)
  let dust = null;
  if (o.dust && !REDUCE) {
    dustTex ||= radialTexture([[0, 'rgba(255,220,160,1)'], [1, 'rgba(255,220,160,0)']], 64);
    const N = MOBILE() ? 90 : 160;
    const pos = new Float32Array(N * 3), speed = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 7;
      pos[i * 3 + 1] = Math.random() * 3.6 - 0.4;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 6;
      speed[i] = 0.03 + Math.random() * 0.08;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    dust = new THREE.Points(g, new THREE.PointsMaterial({ map: dustTex, size: 0.035, transparent: true, opacity: 0.55, depthWrite: false, color: 0xffd28a }));
    dust.userData.speed = speed;
    scene.add(dust);
  }

  // Model ushlagichi
  const holder = new THREE.Group();
  scene.add(holder);
  let current = null;      // { pivot, size, radius }
  let swapToken = 0;

  // Kamera holati (sferik koordinatalar), damping bilan
  const view = { az: 0.5, pol: 1.25, dist: 5, ty: 0.8, offX: 0, offY: 0 };
  const target = { ...view };
  let introT = 0;

  // Boshqaruv (sichqoncha / barmoq)
  let controls = null;
  if (o.controls) {
    controls = new OrbitControls(camera, canvas);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.enablePan = false;
    controls.rotateSpeed = 0.7;
    controls.zoomSpeed = 0.8;
    controls.minPolarAngle = 0.25;
    controls.maxPolarAngle = Math.PI / 2 + 0.05;
    controls.autoRotate = o.autoRotate && !REDUCE;
    controls.autoRotateSpeed = 0.9;
    canvas.style.touchAction = 'pan-y'; // telefonda sahifa vertikal scroll bo'laversin
    let idleT;
    controls.addEventListener('start', () => {
      controls.autoRotate = false;
      clearTimeout(idleT);
      o.onInteract?.();
    });
    controls.addEventListener('end', () => {
      clearTimeout(idleT);
      if (o.autoRotate && !REDUCE) idleT = setTimeout(() => (controls.autoRotate = true), 4000);
    });
  }

  function frameModel(size) {
    const r = Math.max(size.x, size.y, size.z) * 0.6;
    const fov = THREE.MathUtils.degToRad(camera.fov);
    const fit = r / Math.sin(fov / 2);
    const aspectFix = camera.aspect < 1 ? 1 / Math.max(camera.aspect, 0.55) : 1;
    return fit * 1.05 * aspectFix;
  }

  /** Model qo'yish — eski model yumshoq yo'qoladi, yangisi aylanib paydo bo'ladi */
  async function setModel(url) {
    const token = ++swapToken;
    o.onProgress?.(0);
    let obj;
    try {
      obj = await loadClone(url, (e) => { if (e.total) o.onProgress?.(e.loaded / e.total); });
    } catch (err) {
      if (token === swapToken) o.onError?.(err);
      return;
    }
    if (token !== swapToken || disposed) return;
    o.onProgress?.(1);

    // o'lcham va markaz
    obj.traverse((m) => { if (m.isMesh) { m.castShadow = false; m.frustumCulled = true; } });
    const box = new THREE.Box3().setFromObject(obj);
    const s = box.getSize(new V());
    const k = 1.7 / Math.max(s.x, s.y, s.z);
    obj.scale.multiplyScalar(k);
    box.setFromObject(obj);
    const c = box.getCenter(new V());
    obj.position.sub(new V(c.x, box.min.y, c.z));
    const size = box.getSize(new V());
    const pivot = new THREE.Group();
    pivot.add(obj);
    pivot.userData.born = performance.now();
    pivot.scale.setScalar(0.001);
    holder.add(pivot);

    const old = current;
    if (old) {
      old.pivot.userData.dying = performance.now();
    }
    current = { pivot, size };
    introT = 0;
    shadow.scale.set(Math.max(size.x, size.z) * 1.9, Math.max(size.x, size.z) * 1.9, 1);
    halo.scale.setScalar(Math.max(size.x, size.y) * 2.6);
    halo.position.set(0, size.y * 0.55, -0.9);
    target.ty = size.y * 0.48;
    target.dist = frameModel(size) * (target.distMul || 1);
    if (controls) {
      controls.minDistance = target.dist * 0.45;
      controls.maxDistance = target.dist * 1.8;
    }
    o.onLoad?.();
  }

  /** Scroll bilan boshqariladigan kamera (bosh sahifa) */
  function setView(v) {
    Object.assign(target, v);
    if (v.distMul && current) target.dist = frameModel(current.size) * v.distMul;
  }

  // O'lcham
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    if (current) target.dist = frameModel(current.size) * (target.distMul || 1);
  }
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);

  // Faqat ko'rinib turganda chizamiz (batareya va tezlik uchun)
  let visible = true;
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0 });
  io.observe(canvas);

  let raf = 0, last = performance.now(), t = 0, disposed = false, firstPlaced = false;
  function tick(now) {
    raf = requestAnimationFrame(tick);
    if (!visible || document.hidden) { last = now; return; }
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now; t += dt;

    // model paydo bo'lishi / yo'qolishi
    for (const p of [...holder.children]) {
      const ud = p.userData;
      if (ud.dying) {
        const k = Math.min(1, (now - ud.dying) / 450);
        p.scale.setScalar(Math.max(0.001, 1 - ease(k)));
        p.position.y = -0.3 * ease(k);
        p.rotation.y += dt * 3;
        if (k >= 1) { holder.remove(p); disposeObj(p); }
      } else {
        const k = REDUCE ? 1 : Math.min(1, (now - ud.born - 120) / 900);
        const e = ease(Math.max(0, k));
        p.scale.setScalar(Math.max(0.001, 0.86 + 0.14 * e) * (k <= 0 ? 0.001 : 1));
        p.rotation.y = (1 - e) * -1.4;
        p.position.y = (1 - e) * 0.25;
      }
    }

    // halo va soya pulsi
    halo.material.opacity = damp(halo.material.opacity, current ? 0.55 + Math.sin(t * 0.8) * 0.06 : 0, 3, dt);
    shadow.material.opacity = current ? 1 : 0;

    // chang
    if (dust) {
      const a = dust.geometry.attributes.position, sp = dust.userData.speed;
      for (let i = 0; i < sp.length; i++) {
        let y = a.getY(i) + sp[i] * dt;
        if (y > 3.2) y = -0.4;
        a.setY(i, y);
        a.setX(i, a.getX(i) + Math.sin(t * 0.3 + i) * 0.0015);
      }
      a.needsUpdate = true;
      dust.rotation.y += dt * 0.02;
    }

    if (controls) {
      // intro: kamera uzoqdan yaqinlashadi
      if (current && !firstPlaced) {
        firstPlaced = true;
        controls.target.set(0, target.ty, 0);
        const d = target.dist * 1.6;
        camera.position.set(Math.sin(0.6) * d, target.ty + d * 0.28, Math.cos(0.6) * d);
        introT = 0;
      }
      if (current && introT < 1) {
        introT = Math.min(1, introT + dt / 1.4);
        const want = target.dist;
        const dir = camera.position.clone().sub(controls.target).normalize();
        const cur = camera.position.distanceTo(controls.target);
        camera.position.copy(controls.target).addScaledVector(dir, damp(cur, want, 3.2, dt));
      }
      controls.target.y = damp(controls.target.y, target.ty, 4, dt);
      controls.update();
    } else {
      // scroll-boshqaruv
      for (const k of ['az', 'pol', 'dist', 'ty', 'offX', 'offY']) view[k] = damp(view[k], target[k], REDUCE ? 50 : 3.2, dt);
      const idle = REDUCE ? 0 : t * 0.08;
      const az = view.az + idle;
      camera.position.set(
        Math.sin(az) * Math.sin(view.pol) * view.dist,
        view.ty + Math.cos(view.pol) * view.dist,
        Math.cos(az) * Math.sin(view.pol) * view.dist,
      );
      camera.lookAt(0, view.ty, 0);
      // kadrni chapga/o'ngga surish (matn uchun joy)
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (w && h) camera.setViewOffset(w, h, -view.offX * w, -view.offY * h, w, h);
    }

    renderer.render(scene, camera);
  }
  raf = requestAnimationFrame(tick);
  resize();

  // Klonlar geometriya va materialni keshdagi asl model bilan bo'lishadi — o'chirmaymiz
  function disposeObj() {}

  function dispose() {
    disposed = true;
    cancelAnimationFrame(raf);
    ro.disconnect(); io.disconnect();
    controls?.dispose();
    scene.environment?.dispose();
    renderer.dispose();
    renderer.forceContextLoss?.();
  }

  return { setModel, setView, dispose, resize, get controls() { return controls; } };
}

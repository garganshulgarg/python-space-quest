// One canvas for the whole app: sky, camera, animation loop, sparkles and speech bubble.
import { THREE, dispose } from './kit.js';

export function createStage() {
  const element = document.createElement('div');
  element.className = 'stage';
  const bubble = document.createElement('div');
  bubble.className = 'bubble';
  bubble.hidden = true;

  let renderer = null;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  } catch {
    element.classList.add('no-3d');
    element.textContent = 'This device cannot draw 3D, but the code still runs!';
  }
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  const tweens = new Set();
  const sparks = new Set();
  let view = null;
  let yaw = 0;
  let talking = 0;

  scene.add(new THREE.HemisphereLight('#dbeafe', '#312e81', 1.6));
  const sun = new THREE.DirectionalLight('#ffffff', 2);
  sun.position.set(4, 8, 5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6 });
  scene.add(sun);

  const starPoints = new Float32Array(1500);
  for (let i = 0; i < starPoints.length; i += 3) {
    const v = new THREE.Vector3().randomDirection().multiplyScalar(30 + Math.random() * 20);
    starPoints.set([v.x, v.y, v.z], i);
  }
  const starGeometry = new THREE.BufferGeometry();
  starGeometry.setAttribute('position', new THREE.BufferAttribute(starPoints, 3));
  const sky = new THREE.Points(starGeometry, new THREE.PointsMaterial({ color: '#e0e7ff', size: 0.18 }));
  scene.add(sky);

  function frameCamera() {
    if (!view) return;
    const half = THREE.MathUtils.degToRad(camera.fov / 2);
    const distance = (view.radius * 1.08) / Math.tan(half) / Math.min(1.25, camera.aspect);
    camera.position.set(Math.sin(yaw) * distance * 0.62, distance * 0.7, Math.cos(yaw) * distance * 0.62);
    camera.lookAt(0, view.lookAt ?? 0, 0);
  }

  function resize() {
    const { clientWidth: w, clientHeight: h } = element;
    if (!renderer || !w || !h) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    frameCamera();
  }

  function frame(now) {
    const time = now / 1000;
    for (const t of tweens) {
      const k = Math.min(1, (now - t.start) / t.ms);
      t.step(k * k * (3 - 2 * k));
      if (k === 1) { tweens.delete(t); t.done(); }
    }
    for (const s of sparks) {
      const age = (now - s.born) / 1200;
      const p = s.points.geometry.attributes.position;
      for (let i = 0; i < s.speed.length; i++) {
        s.speed[i].y -= 0.003;
        p.setXYZ(i, p.getX(i) + s.speed[i].x, p.getY(i) + s.speed[i].y, p.getZ(i) + s.speed[i].z);
      }
      p.needsUpdate = true;
      s.points.material.opacity = 1 - age;
      if (age >= 1) { scene.remove(s.points); dispose(s.points); sparks.delete(s); }
    }
    sky.rotation.y = time * 0.008;
    view?.tick(time);
    if (!bubble.hidden && view) {
      const head = view.headPosition().project(camera);
      const x = THREE.MathUtils.clamp((head.x + 1) / 2, 0.22, 0.78);
      const y = THREE.MathUtils.clamp((1 - head.y) / 2, 0.24, 0.9);
      bubble.style.left = `${x * 100}%`;
      bubble.style.top = `${y * 100}%`;
      if (now > talking) bubble.hidden = true;
    }
    renderer?.render(scene, camera);
  }

  if (renderer) {
    renderer.shadowMap.enabled = true;
    element.append(renderer.domElement);
    new ResizeObserver(resize).observe(element);
    let dragX = null;
    element.addEventListener('pointerdown', (e) => { dragX = e.clientX; });
    window.addEventListener('pointerup', () => { dragX = null; });
    element.addEventListener('pointermove', (e) => {
      if (dragX === null) return;
      yaw = THREE.MathUtils.clamp(yaw - (e.clientX - dragX) * 0.008, -1.4, 1.4);
      dragX = e.clientX;
      frameCamera();
    });
  }
  element.append(bubble);

  // Timed with animation frames when visible; a plain timer keeps things moving otherwise.
  function loop(now) {
    frame(now);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  return {
    element,
    show(next) {
      if (view) { scene.remove(view.group); dispose(view.group); }
      tweens.forEach((t) => t.done());
      tweens.clear();
      view = next;
      yaw = 0;
      bubble.hidden = true;
      scene.add(view.group);
      requestAnimationFrame(resize);
    },
    tween(ms, step) {
      if (!renderer || ms <= 0) { step(1); return Promise.resolve(); }
      return new Promise((done) => tweens.add({ ms, step, done, start: performance.now() }));
    },
    say(text, ms = 2600) {
      bubble.textContent = text;
      bubble.hidden = false;
      talking = performance.now() + ms;
    },
    hush() { bubble.hidden = true; },
    burst(position, color, count = 80) {
      const points = new Float32Array(count * 3);
      const speed = [];
      for (let i = 0; i < count; i++) {
        points.set([position.x, position.y, position.z], i * 3);
        speed.push(new THREE.Vector3().randomDirection().multiplyScalar(0.02 + Math.random() * 0.05).setY(0.02 + Math.random() * 0.08));
      }
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.BufferAttribute(points, 3));
      const dots = new THREE.Points(geometry, new THREE.PointsMaterial({ color, size: 0.11, transparent: true }));
      scene.add(dots);
      sparks.add({ points: dots, speed, born: performance.now() });
    },
    celebrate() {
      ['#f472b6', '#fde047', '#4ade80', '#60a5fa'].forEach((c, i) => this.burst(new THREE.Vector3((i - 1.5) * 0.9, 0.8, 0), c, 60));
    },
  };
}

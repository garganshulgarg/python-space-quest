// Small building blocks shared by the 3D views.
import * as THREE from '../../vendor/three.js';

export { THREE };

export const material = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.15, ...extra });

export function mesh(geometry, mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geometry, mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

export const box = (w, h, d, r = 0.08) => new THREE.RoundedBoxGeometry(w, h, d, 3, r);

// Text painted onto a canvas, for labels in the 3D world.
export function label(text, { width = 1, color = '#ffffff', background = null } = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const g = canvas.getContext('2d');
  if (background) {
    g.fillStyle = background;
    g.roundRect(8, 8, 496, 112, 28);
    g.fill();
  }
  g.fillStyle = color;
  g.font = 'bold 68px system-ui, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(text, 256, 68, 480);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(width, width / 4), new THREE.MeshBasicMaterial({ map: texture, transparent: true }));
  plane.rotation.x = -Math.PI / 2;
  return plane;
}

// Frees graphics memory when a view is thrown away.
export function dispose(object) {
  object.traverse((o) => {
    o.geometry?.dispose();
    for (const m of [o.material].flat()) {
      m?.map?.dispose();
      m?.dispose();
    }
  });
}

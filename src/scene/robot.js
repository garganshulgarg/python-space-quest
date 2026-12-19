// Bit, the robot. Built from simple shapes, faces +z when its rotation is zero.
import { THREE, box, material, mesh } from './kit.js';

export const COSTUMES = [
  { name: 'Sky', color: '#38bdf8', stars: 0 },
  { name: 'Lime', color: '#84cc16', stars: 8 },
  { name: 'Ruby', color: '#f43f5e', stars: 18 },
  { name: 'Violet', color: '#a855f7', stars: 30 },
  { name: 'Gold', color: '#fbbf24', stars: 45 },
];

export function createRobot(color) {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  const shell = material('#f1f5f9', { roughness: 0.3 });
  const paint = material(color, { roughness: 0.35, metalness: 0.3 });
  const dark = material('#0f172a', { roughness: 0.2 });
  const glow = material('#67e8f9', { emissive: '#22d3ee', emissiveIntensity: 1.6 });

  body.add(mesh(box(0.42, 0.3, 0.34, 0.1), paint, 0, 0.3, 0));
  body.add(mesh(box(0.56, 0.4, 0.44, 0.14), shell, 0, 0.67, 0));
  body.add(mesh(box(0.42, 0.24, 0.06, 0.03), dark, 0, 0.67, 0.21));
  const eyes = [-0.1, 0.1].map((x) => mesh(new THREE.SphereGeometry(0.05, 16, 12), glow, x, 0.68, 0.25));
  body.add(...eyes);
  body.add(mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.16), dark, 0, 0.93, 0));
  const bulb = mesh(new THREE.SphereGeometry(0.055, 16, 12), material(color, { emissive: color, emissiveIntensity: 1.4 }), 0, 1.04, 0);
  body.add(bulb);
  const arms = [-1, 1].map((side) => {
    const arm = new THREE.Group();
    arm.position.set(side * 0.27, 0.4, 0);
    arm.add(mesh(new THREE.CapsuleGeometry(0.055, 0.14, 4, 10), shell, side * 0.02, -0.08, 0));
    body.add(arm);
    return arm;
  });
  for (const x of [-0.13, 0.13]) body.add(mesh(box(0.16, 0.12, 0.24, 0.05), dark, x, 0.08, 0.02));
  const badge = mesh(new THREE.CircleGeometry(0.055, 20), glow, 0, 0.31, 0.172);
  body.add(badge);

  let blink = 0;
  return {
    root,
    body,
    arms,
    paint(next) {
      paint.color.set(next);
      bulb.material.color.set(next);
      bulb.material.emissive.set(next);
    },
    idle(time) {
      body.position.y = Math.sin(time * 2.4) * 0.025;
      blink = time % 3.4 < 0.12 ? 0.15 : 1;
      for (const eye of eyes) eye.scale.y = blink;
      bulb.material.emissiveIntensity = 1 + Math.sin(time * 5) * 0.5;
    },
  };
}

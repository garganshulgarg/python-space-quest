// A 3D ESP32-S3 board with a green light on pin 4 and a red light on pin 6.
import { THREE, box, label, material, mesh } from './kit.js';
import { createRobot } from './robot.js';

const LIGHTS = [
  { pin: 4, color: '#22c55e', x: -0.9 },
  { pin: 6, color: '#ef4444', x: 0.9 },
];

export function createBoard(stage, costume) {
  const group = new THREE.Group();
  group.add(mesh(box(3.6, 0.14, 2.3, 0.06), material('#14532d'), 0, 0, 0));
  group.add(mesh(box(1.15, 0.16, 1.05, 0.03), material('#cbd5e1', { metalness: 0.8, roughness: 0.3 }), 0, 0.14, -0.45));
  const name = label('ESP32-S3', { width: 1, color: '#0f172a' });
  name.position.set(0, 0.225, -0.45);
  group.add(name);
  group.add(mesh(box(0.5, 0.2, 0.4, 0.05), material('#94a3b8', { metalness: 0.9 }), 0, 0.15, 1.05));
  const gold = material('#fbbf24', { metalness: 0.9, roughness: 0.25 });
  for (let i = 0; i < 16; i++) {
    for (const z of [-1.05, 0.82]) group.add(mesh(new THREE.BoxGeometry(0.07, 0.2, 0.07), gold, -1.6 + i * 0.213, 0.14, z));
  }

  const lights = new Map(LIGHTS.map(({ pin, color, x }) => {
    const glass = material(color, { emissive: color, emissiveIntensity: 0.05, transparent: true, opacity: 0.9 });
    group.add(mesh(new THREE.CylinderGeometry(0.26, 0.3, 0.14, 24), material('#e2e8f0'), x, 0.14, 0.05));
    group.add(mesh(new THREE.SphereGeometry(0.22, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2), glass, x, 0.21, 0.05));
    const lamp = new THREE.PointLight(color, 0, 4);
    lamp.position.set(x, 0.8, 0.05);
    group.add(lamp);
    const tag = label(`PIN ${pin}`, { width: 0.9, background: 'rgba(2,6,23,.8)' });
    tag.position.set(x, 0.09, 0.52);
    group.add(tag);
    return [pin, { glass, lamp }];
  }));

  const robot = createRobot(costume);
  robot.root.position.set(-2.25, -0.05, -0.4);
  robot.root.rotation.y = 0.5;
  group.add(robot.root);

  const set = (pin, on) => {
    const light = lights.get(pin);
    light.glass.emissiveIntensity = on ? 2.2 : 0.05;
    light.lamp.intensity = on ? 5 : 0;
  };

  return {
    group,
    radius: 3,
    tick: (time) => robot.idle(time),
    reset: () => lights.forEach((_, pin) => set(pin, false)),
    async led(event, ms) {
      set(event.pin, event.on);
      await stage.tween(ms * 0.5, () => {});
    },
    jump: async () => {},
    headPosition: () => robot.root.localToWorld(new THREE.Vector3(0, 1.25, 0)),
  };
}

// The home screen: Bit waving on a little planet, with the lesson planets circling.
import { THREE, material, mesh } from './kit.js';
import { createRobot } from './robot.js';

export function createPlanets(costume, colors) {
  const group = new THREE.Group();
  const world = mesh(new THREE.IcosahedronGeometry(1.25, 3), material('#4f46e5', { flatShading: true }), 0, -1.25, 0);
  group.add(world);
  const robot = createRobot(costume);
  robot.root.scale.setScalar(1.35);
  group.add(robot.root);
  const orbit = colors.map((color, i) => {
    const planet = mesh(new THREE.SphereGeometry(0.16 + (i % 3) * 0.05, 24, 16), material(color, { emissive: color, emissiveIntensity: 0.35 }));
    if (i % 2) {
      const ring = mesh(new THREE.TorusGeometry(0.34, 0.025, 8, 48), material('#e2e8f0'));
      ring.rotation.x = 1.2;
      planet.add(ring);
    }
    group.add(planet);
    return planet;
  });

  return {
    group,
    radius: 2.5,
    lookAt: 0.1,
    tick(time) {
      robot.idle(time);
      robot.arms[1].rotation.z = 2.3 + Math.sin(time * 6) * 0.4;
      world.rotation.y = time * 0.12;
      orbit.forEach((p, i) => {
        const a = time * 0.25 + (i / orbit.length) * Math.PI * 2;
        p.position.set(Math.cos(a) * 2.3, Math.sin(a * 2 + i) * 0.35, Math.sin(a) * 2.3);
      });
    },
    reset() {},
    headPosition: () => robot.root.localToWorld(new THREE.Vector3(0, 1.25, 0)),
  };
}

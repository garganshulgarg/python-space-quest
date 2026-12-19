// The floating island a mission happens on, and Bit's moves across it.
import { THREE, box, material, mesh } from './kit.js';
import { createWorld, tileAt } from '../engine/grid.js';
import { createRobot } from './robot.js';

const TOPS = { r: '#ef4444', b: '#3b82f6' };
const HEADING = [Math.PI, Math.PI / 2, 0, -Math.PI / 2]; // north, east, south, west

export function createIsland(stage, rows, costume) {
  const group = new THREE.Group();
  const world = createWorld(rows);
  const at = (x, y) => new THREE.Vector3(x - (world.width - 1) / 2, 0, y - (world.height - 1) / 2);
  const gems = new Map();
  const spinners = [];

  rows.forEach((row, y) => [...row].forEach((ch, x) => {
    if (ch === ' ') return;
    const p = at(x, y);
    const top = TOPS[ch] ?? ((x + y) % 2 ? '#4ade80' : '#22c55e');
    const glow = TOPS[ch] ? { emissive: top, emissiveIntensity: 0.45 } : {};
    group.add(mesh(box(0.97, 0.18, 0.97, 0.05), material(top, glow), p.x, -0.09, p.z));
    const rock = mesh(new THREE.ConeGeometry(0.62, 0.7 + ((x * 7 + y * 3) % 5) * 0.12, 4), material('#7c5a46'), p.x, -0.6, p.z);
    rock.rotation.set(Math.PI, Math.PI / 4, 0);
    group.add(rock);
    if (ch === '#') {
      const boulder = mesh(new THREE.DodecahedronGeometry(0.38), material('#94a3b8', { flatShading: true }), p.x, 0.3, p.z);
      boulder.rotation.set(x, y, 0.4);
      group.add(boulder);
    }
    if (ch === '*') {
      const gem = mesh(new THREE.OctahedronGeometry(0.2), material('#f0abfc', { emissive: '#d946ef', emissiveIntensity: 0.9 }), p.x, 0.45, p.z);
      gems.set(`${x},${y}`, gem);
      spinners.push(gem);
      group.add(gem);
    }
    if (ch === 'F') {
      group.add(mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.1), material('#e2e8f0'), p.x + 0.3, 0.55, p.z - 0.3));
      group.add(mesh(box(0.42, 0.26, 0.03, 0.01), material('#facc15', { emissive: '#f59e0b', emissiveIntensity: 0.6 }), p.x + 0.08, 0.96, p.z - 0.3));
    }
  }));

  const robot = createRobot(costume);
  group.add(robot.root);
  const place = () => {
    robot.root.position.copy(at(world.bot.x, world.bot.y));
    robot.root.rotation.y = HEADING[world.bot.dir];
  };
  const start = { ...world.bot };
  let heading = start.dir;
  place();

  return {
    group,
    robot,
    radius: Math.max(world.width, world.height) / 2 + 0.85,
    tick(time) {
      robot.idle(time);
      spinners.forEach((s, i) => {
        s.rotation.y = time * 1.6 + i;
        s.position.y = 0.45 + Math.sin(time * 2 + i) * 0.06;
      });
    },
    reset() {
      Object.assign(world.bot, start);
      heading = start.dir;
      gems.forEach((g) => { g.visible = true; g.scale.setScalar(1); });
      robot.root.scale.setScalar(1);
      robot.root.rotation.set(0, 0, 0);
      robot.arms.forEach((a) => a.rotation.set(0, 0, 0));
      robot.paint(costume);
      place();
    },
    async move(event, ms) {
      const from = robot.root.position.clone();
      const to = at(event.x, event.y);
      await stage.tween(ms, (k) => {
        robot.root.position.lerpVectors(from, to, k);
        robot.root.position.y = Math.sin(k * Math.PI) * 0.22;
      });
      world.bot.x = event.x;
      world.bot.y = event.y;
      const gem = gems.get(`${event.x},${event.y}`);
      if (event.gem && gem) {
        stage.burst(gem.getWorldPosition(new THREE.Vector3()), '#f0abfc', 40);
        stage.tween(250, (k) => gem.scale.setScalar(1 - k)).then(() => { gem.visible = false; });
      }
    },
    async turn(event, ms) {
      const from = robot.root.rotation.y;
      const change = (event.dir - heading + 4) % 4 === 1 ? -Math.PI / 2 : Math.PI / 2;
      heading = event.dir;
      world.bot.dir = event.dir;
      await stage.tween(ms * 0.7, (k) => { robot.root.rotation.y = from + change * k; });
      robot.root.rotation.y = HEADING[event.dir];
    },
    async bonk(event, ms) {
      const from = robot.root.position.clone();
      const toward = at(event.x, event.y).sub(from).multiplyScalar(0.35);
      await stage.tween(ms, (k) => {
        robot.root.position.copy(from).addScaledVector(toward, Math.sin(k * Math.PI));
        robot.root.rotation.z = Math.sin(k * Math.PI * 6) * 0.18 * (1 - k);
      });
      stage.burst(robot.root.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, 0.9, 0)), '#fde047', 14);
    },
    async jump(ms) {
      const base = robot.root.position.y;
      await stage.tween(ms * 1.4, (k) => { robot.root.position.y = base + Math.sin(k * Math.PI) * 0.8; });
    },
    async dance(ms) {
      const facing = robot.root.rotation.y;
      await stage.tween(ms * 4, (k) => {
        robot.root.rotation.y = facing + k * Math.PI * 4;
        robot.arms[0].rotation.z = -Math.abs(Math.sin(k * Math.PI * 6)) * 2.2;
        robot.arms[1].rotation.z = Math.abs(Math.cos(k * Math.PI * 6)) * 2.2;
      });
      robot.arms.forEach((a) => a.rotation.set(0, 0, 0));
      robot.root.rotation.y = facing;
    },
    paint: (color) => robot.paint(color),
    headPosition: () => robot.root.localToWorld(new THREE.Vector3(0, 1.25, 0)),
  };
}

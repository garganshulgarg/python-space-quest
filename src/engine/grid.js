// The robot's world: a small grid of floating tiles. Pure logic, no graphics.
// Legend: > < ^ v start   . floor   # rock   * gem   F flag   r/b coloured tile   space = sky

export const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]]; // north, east, south, west
const START = { '^': 0, '>': 1, v: 2, '<': 3 };
const COLORS = { r: 'red', b: 'blue' };

export function createWorld(rows = ['v']) {
  const world = { rows, width: Math.max(...rows.map((r) => r.length)), height: rows.length, bot: { x: 0, y: 0, dir: 2 }, gems: new Set(), flag: null };
  rows.forEach((row, y) => [...row].forEach((ch, x) => {
    if (ch in START) world.bot = { x, y, dir: START[ch] };
    if (ch === '*') world.gems.add(`${x},${y}`);
    if (ch === 'F') world.flag = `${x},${y}`;
  }));
  return world;
}

export const tileAt = (world, x, y) => world.rows[y]?.[x] ?? ' ';

function ahead(world) {
  const [dx, dy] = DIRS[world.bot.dir];
  const x = world.bot.x + dx;
  const y = world.bot.y + dy;
  return { x, y, tile: tileAt(world, x, y) };
}

export function stepForward(world) {
  const next = ahead(world);
  if (next.tile === '#') return { bonk: 'wall', ...next };
  if (next.tile === ' ') return { bonk: 'edge', ...next };
  world.bot.x = next.x;
  world.bot.y = next.y;
  return { x: next.x, y: next.y, gem: world.gems.delete(`${next.x},${next.y}`) };
}

export function turn(world, side) {
  world.bot.dir = (world.bot.dir + (side === 'left' ? 3 : 1)) % 4;
  return world.bot.dir;
}

export function sense(world, what) {
  const here = `${world.bot.x},${world.bot.y}`;
  if (what === 'wall_ahead') return ['#', ' '].includes(ahead(world).tile);
  if (what === 'floor_color') return COLORS[tileAt(world, world.bot.x, world.bot.y)] ?? 'grey';
  if (what === 'at_flag') return world.flag === here;
  if (what === 'gems_left') return world.gems.size;
  return false;
}

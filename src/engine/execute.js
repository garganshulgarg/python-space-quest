// Runs one program in one world and records everything that happened as a list of events.
// The same function runs inside the browser worker and inside the Node tests.
import { createWorld, sense, stepForward, turn } from './grid.js';
import { MACHINE_PY, QUEST_PY, TIME_PY } from './pyfiles.js';

export const MAX_EVENTS = 700;
export const BOARD_PINS = { green: 4, red: 6 };
const LED_PINS = Object.values(BOARD_PINS);

export function parseError(text) {
  const last = text.trim().split('\n').pop();
  const found = last.match(/^(\w+):?\s*(.*)$/);
  const lineMatch = text.match(/File "main\.py", line (\d+)/);
  return { type: found?.[1] ?? 'Error', message: found?.[2] ?? last, line: lineMatch ? Number(lineMatch[1]) : null };
}

const parseVars = (packed) => (packed ? packed.split('\x1e').map((pair) => pair.split('\x1f')) : []);

// MicroPython reports extra line visits around "for" loops: a jump to a later line that
// does nothing, and the same line twice. Drop them so the highlight follows the real order.
export function tidy(events) {
  const same = (a, b) => JSON.stringify(a.vars) === JSON.stringify(b.vars);
  const kept = [];
  for (let i = events.length - 1; i >= 0; i--) {
    const event = events[i];
    const next = kept[0];
    if (event.t === 'line' && next?.t === 'line' && same(event, next) && next.line <= event.line) {
      if (next.line === event.line) kept[0] = event;
      continue;
    }
    kept.unshift(event);
  }
  return kept;
}

function createHost(world, answers) {
  const log = { events: [], output: [], inputs: [], vars: [], pins: {}, line: null };
  let used = 0;
  const push = (event) => {
    log.events.push({ ...event, line: log.line });
    return log.events.length >= MAX_EVENTS ? 'too-long' : '';
  };
  const host = {
    line(number, packed) {
      log.line = number;
      return push({ t: 'line', vars: parseVars(packed) });
    },
    done(packed) {
      log.vars = parseVars(packed);
      log.events.push({ t: 'done', vars: log.vars, line: null });
    },
    say(text) {
      log.output.push(text);
      return push({ t: 'say', text });
    },
    move() {
      const result = stepForward(world);
      if (result.bonk) {
        push({ t: 'bonk', kind: result.bonk, x: result.x, y: result.y });
        return result.bonk;
      }
      return push({ t: 'move', x: result.x, y: result.y, gem: result.gem });
    },
    turn: (side) => push({ t: 'turn', side, dir: turn(world, side) }),
    sense: (what) => sense(world, what),
    fx: (name, arg) => push({ t: name, arg }),
    answer(prompt) {
      if (used >= answers.length) {
        log.needPrompt = prompt;
        return false;
      }
      const answer = String(answers[used++]);
      log.inputs.push(answer);
      return answer;
    },
    pin(number, mode) {
      if (mode === 3 && !LED_PINS.includes(number)) return `There is no light on pin ${number}. Try pin ${LED_PINS.join(' or ')}.`;
      return '';
    },
    write(number, value) {
      if (!LED_PINS.includes(number)) return `There is no light on pin ${number}.`;
      log.pins[number] = value;
      push({ t: 'led', pin: number, on: value });
      return '';
    },
    read: (number) => log.pins[number] ?? 0,
    sleep: (seconds) => { push({ t: 'sleep', seconds }); },
  };
  return { host, log };
}

export async function execute(loadMicroPython, wasmUrl, { map, code, answers = [] }) {
  const world = createWorld(map);
  const { host, log } = createHost(world, answers);
  const options = { linebuffer: true, stdout: () => {}, stderr: () => {} };
  if (wasmUrl) options.url = wasmUrl;
  const mp = await loadMicroPython(options);
  mp.registerJsModule('_host', host);
  mp.FS.writeFile('/quest.py', QUEST_PY);
  mp.FS.writeFile('/machine.py', MACHINE_PY);
  mp.FS.writeFile('/time.py', TIME_PY);
  mp.runPython("import sys\nsys.path.insert(0, '/')\nimport quest");

  let stop = '';
  let error = null;
  try {
    stop = mp.globals.get('quest').run(code);
  } catch (e) {
    error = parseError(e.message);
  }
  return {
    ...log,
    events: tidy(log.events),
    stop,
    error,
    gemsLeft: world.gems.size,
    atFlag: sense(world, 'at_flag'),
  };
}

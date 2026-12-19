// Talks to the Python worker. Restarts it if a program takes too long.
const RUN_LIMIT_MS = 6000;

let worker = null;
let ready = null;
let nextId = 1;

function start() {
  worker = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' });
  ready = new Promise((resolve, reject) => {
    worker.addEventListener('message', ({ data }) => {
      if (data.type === 'ready') resolve();
      if (data.type === 'broken') reject(new Error(data.message));
    });
    worker.addEventListener('error', (e) => reject(new Error(e.message || 'Python could not start')));
  });
}

function stop() {
  worker?.terminate();
  worker = null;
}

export function warmUp() {
  if (!worker) start();
  ready.catch(stop);
}

export async function runPython({ maps, code, answers }) {
  if (!worker) start();
  try {
    await ready;
  } catch (e) {
    stop();
    return { crash: e.message };
  }
  const id = nextId++;
  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      stop();
      resolve({ timeout: true });
    }, RUN_LIMIT_MS);
    const listen = ({ data }) => {
      if (data.id !== id) return;
      clearTimeout(timer);
      worker.removeEventListener('message', listen);
      if (data.type === 'crash') {
        stop();
        resolve({ crash: data.message });
      } else resolve({ results: data.results });
    };
    worker.addEventListener('message', listen);
    worker.postMessage({ id, maps, code, answers });
  });
}

// Python runs here, off the main thread, so a never-ending loop can't freeze the screen.
import { loadMicroPython } from '../../vendor/micropython.mjs';
import { execute } from './execute.js';

const wasmUrl = new URL('../../vendor/micropython.wasm', import.meta.url).href;

const ready = loadMicroPython({ url: wasmUrl }).then(() => postMessage({ type: 'ready' }));
ready.catch((e) => postMessage({ type: 'broken', message: String(e) }));

onmessage = async ({ data }) => {
  try {
    await ready;
    const results = [];
    for (const map of data.maps) {
      results.push(await execute(loadMicroPython, wasmUrl, { map, code: data.code, answers: data.answers }));
    }
    postMessage({ type: 'result', id: data.id, results });
  } catch (e) {
    postMessage({ type: 'crash', id: data.id, message: String(e?.message ?? e) });
  }
};

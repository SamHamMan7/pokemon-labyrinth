// Runs the search beside the game, so the picture never stutters while the MIND thinks.
import { pair } from './engine.js'; let E = null;
onmessage = e => { const m = e.data; if (m.wasm) { try { E = pair(m.wasm); E(false); postMessage({ ready: 1 }); } catch (x) { postMessage({ bad: String(x) }); } return; } const out = []; try { for (const j of m.jobs) out.push(E(m.flip).search(j.s, j.ms, j.n)); postMessage({ id: m.id, out }); } catch (x) { postMessage({ id: m.id, bad: String(x) }); } };

// The bundler (Rolldown) starts a thread for every core while it builds. A game this small
// needs a few; this keeps the first start of "npm run play" from taking the whole computer.
// Set POKEMON_THREADS to change it.
import os from 'node:os';

export const BUILD_THREADS = Number(process.env.POKEMON_THREADS) || Math.max(2, Math.floor(os.cpus().length / 5));

export function limitThreads() {
  process.env.RAYON_NUM_THREADS ??= String(BUILD_THREADS);
  process.env.TOKIO_WORKER_THREADS ??= String(BUILD_THREADS);
  process.env.UV_THREADPOOL_SIZE ??= '4';
}

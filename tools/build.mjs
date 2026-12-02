// "npm run build": the same as "vite build", on a limited number of threads.
import { limitThreads } from './limits.mjs';

limitThreads(); // before the bundler is loaded
const { build } = await import('vite');
await build();

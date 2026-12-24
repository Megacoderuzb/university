// Windows va Linux'da bir xil ishlaydi: TypeScript kuzatuvchi va API birga yuradi.
import { spawn, spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';

const tsc = createRequire(import.meta.url).resolve('typescript/bin/tsc');
const node = (args) => [process.execPath, args, { stdio: 'inherit', cwd: import.meta.dirname }];
const first = spawnSync(...node([tsc, '-p', 'tsconfig.json']));
if (first.status) process.exit(first.status);
const children = [
  spawn(...node([tsc, '-p', 'tsconfig.json', '-w', '--preserveWatchOutput'])),
  spawn(...node(['--env-file-if-exists=.env', '--watch', 'dist/src/main.js'])),
];
const stop = () => { for (const c of children) c.kill(); process.exit(); };
for (const s of ['SIGINT', 'SIGTERM']) process.on(s, stop);

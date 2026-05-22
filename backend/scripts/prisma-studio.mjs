import 'dotenv/config';
import { spawn } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  console.error('DATABASE_URL is required to start Prisma Studio.');
  process.exit(1);
}

const studioUrl = new URL(databaseUrl);
studioUrl.searchParams.delete('schema');

const currentDir = dirname(fileURLToPath(import.meta.url));
const prismaCli = resolve(currentDir, '../node_modules/prisma/build/index.js');
const child = spawn(process.execPath, [prismaCli, 'studio', '--url', studioUrl.toString(), ...process.argv.slice(2)], {
  stdio: 'inherit'
});

child.on('exit', (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
    return;
  }

  process.exit(code ?? 0);
});

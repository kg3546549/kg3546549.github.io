import { existsSync, mkdirSync, mkdtempSync, renameSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { build } from 'vite';
import { checkDesign } from './check-unslop.mjs';

const output = resolve('dist-public');
const staging = resolve('.verification');
mkdirSync(staging, { recursive: true });
const run = mkdtempSync(join(staging, 'build-'));
const candidate = join(run, 'candidate');
const previous = join(run, 'previous');

try {
  await build({ mode: 'published', build: { outDir: candidate } });
  await checkDesign(candidate);
  if (existsSync(output)) renameSync(output, previous);
  try {
    renameSync(candidate, output);
  } catch (err) {
    if (existsSync(previous)) renameSync(previous, output);
    throw err;
  }
} finally {
  // Preserve the previous release if even the rollback failed.
  if (!existsSync(previous) || existsSync(output)) rmSync(run, { recursive: true, force: true });
}

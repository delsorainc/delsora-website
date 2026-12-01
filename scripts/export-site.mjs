import { mkdir, copyFile, rm, lstat, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { siteFiles } from './site-files.mjs';
const project = path.resolve(fileURLToPath(new URL('../', import.meta.url)));
const output = path.resolve(project, '.local', 'site');
const basePath = (process.env.DELSORA_BASE_PATH || '').replace(/\/$/, '');
if (basePath && !/^\/[A-Za-z0-9_-]+(?:\/[A-Za-z0-9_-]+)*$/.test(basePath)) throw new Error('Invalid deployment base path.');
// Fixed, checked target; no user-supplied output path or recursive project copy.
if (output !== path.join(project, '.local', 'site') || !output.startsWith(project + path.sep)) throw new Error('Unsafe output path.');
for (const name of ['.local', '.local/site']) {
  try { if ((await lstat(path.join(project, name))).isSymbolicLink()) throw new Error(`Refusing symlink: ${name}`); }
  catch (error) { if (error.code !== 'ENOENT') throw error; }
}
await rm(output, { recursive: true, force: true });
for (const file of siteFiles) {
  const source = path.join(project, file), target = path.join(output, file);
  if (!(await lstat(source)).isFile()) throw new Error(`Expected regular file: ${file}`);
  await mkdir(path.dirname(target), { recursive: true });
  await copyFile(source, target);
  // Error pages may be shown at any depth; use the hosting provider's base path.
  // Domain-root deployments retain the source HTML unchanged.
  if (file === '404.html' && basePath) {
    const html = await readFile(target, 'utf8');
    await writeFile(target, html.replace(/\b(href|src)="\/(?!\/)/g, `$1="${basePath}/`));
  }
}
console.log(`Prepared ${siteFiles.length} public files in ${output}. Nothing uploaded or published.`);

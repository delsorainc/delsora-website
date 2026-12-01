import { mkdir, copyFile, rm, lstat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { siteFiles } from './site-files.mjs';
const project = path.resolve(fileURLToPath(new URL('../', import.meta.url)));
const output = path.resolve(project, '.local', 'site');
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
}
console.log(`Prepared ${siteFiles.length} public files in ${output}. Nothing uploaded or published.`);

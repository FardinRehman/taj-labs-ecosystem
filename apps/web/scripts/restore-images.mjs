// Binary images cannot travel through the UTF-8 snapshot push to GitHub, so
// they are stored base64-encoded under apps/web/images-base64/. Restore them
// into public/images before the Vite build (Vercel git deploys included).
import { readdirSync, readFileSync, writeFileSync, mkdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const srcDir = join(root, 'images-base64');
const outDir = join(root, 'public', 'images');
let count = 0;
for (const name of readdirSync(srcDir)) {
  if (!name.endsWith('.b64')) continue;
  const dest = join(outDir, name.slice(0, -4));
  mkdirSync(dirname(dest), { recursive: true });
  writeFileSync(dest, Buffer.from(readFileSync(join(srcDir, name), 'utf8'), 'base64'));
  count += 1;
}
console.log(`Restored ${count} web images`);

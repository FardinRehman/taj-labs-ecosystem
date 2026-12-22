// Copies the canonical shared content seed into each app so mobile, web and
// admin all start from exactly the same content model. Admin edits are stored
// locally (localStorage) and can be exported/imported as this same JSON shape;
// once Appwrite public values are configured, the Appwrite layer becomes the
// live source of truth instead.
import { copyFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const source = join(root, 'packages/shared/content.json');
const targets = [
  join(root, 'apps/web/src/data/content.json'),
  join(root, 'apps/mobile/src/data/content.json'),
];
for (const target of targets) {
  mkdirSync(dirname(target), { recursive: true });
  copyFileSync(source, target);
  console.log('seed ->', target);
}

import { cpSync, mkdirSync } from 'node:fs';
import { dirname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = resolve(root, 'dist');

mkdirSync(resolve(dist, 'styles'), { recursive: true });
mkdirSync(resolve(dist, 'vendor', '@lit'), { recursive: true });

cpSync(resolve(root, 'index.html'), resolve(dist, 'index.html'));
cpSync(resolve(root, 'public', 'favicon.svg'), resolve(dist, 'favicon.svg'));
cpSync(
  resolve(root, 'src', 'styles', 'global.css'),
  resolve(dist, 'styles', 'global.css'),
);

const vendorPackages = [
  'lit',
  'lit-element',
  'lit-html',
  '@lit/reactive-element',
];

for (const pkg of vendorPackages) {
  const pkgSrc = resolve(root, 'node_modules', pkg);
  cpSync(pkgSrc, resolve(dist, 'vendor', pkg), {
    recursive: true,
    filter: (src) => {
      const rel = relative(pkgSrc, src);
      if (!rel) return true;
      if (rel === 'development' || rel.startsWith('development/')) return false;
      if (rel === 'node' || rel.startsWith('node/')) return false;
      if (rel.endsWith('.d.ts') || rel.endsWith('.d.ts.map')) return false;
      return true;
    },
  });
}

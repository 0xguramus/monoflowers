// Builds dist/: static files from public/ plus the bundled worker (dist/_worker.js).
import { build, transform } from 'esbuild';
import { cpSync, rmSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';

rmSync('dist', { recursive: true, force: true });
mkdirSync('dist', { recursive: true });
cpSync('public', 'dist', { recursive: true });
await build({
  entryPoints: ['src/worker.js'],
  bundle: true,
  format: 'esm',
  platform: 'neutral',
  target: 'es2022',
  minify: true,
  outfile: 'dist/_worker.js',
  legalComments: 'none',
});
// minify client assets in dist (sources in public/ stay readable)
for (const f of readdirSync('dist/assets')) {
  const p = 'dist/assets/' + f;
  const loader = f.endsWith('.css') ? 'css' : f.endsWith('.js') ? 'js' : null;
  if (!loader) continue;
  const { code } = await transform(readFileSync(p, 'utf8'), { loader, minify: true, format: loader === 'js' ? undefined : undefined, target: 'es2020', legalComments: 'none' });
  writeFileSync(p, code);
}
console.log('built dist/');

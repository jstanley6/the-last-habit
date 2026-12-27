import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

export function checkPaths(config, tsconfig, sources, tracked) {
  const files = new Set(tracked);
  const aliases = tsconfig.compilerOptions?.paths?.['@/*'];
  assert.deepEqual(aliases, ['./src/*'], 'Source alias must point to src/');
  const e = config.expo;
  const assets = [e.icon, e.android.adaptiveIcon.foregroundImage,
    e.android.adaptiveIcon.backgroundImage, e.android.adaptiveIcon.monochromeImage,
    e.web.favicon, e.plugins.find(p => Array.isArray(p) && p[0] === 'expo-splash-screen')[1].image];
  for (const file of assets) {
    assert.equal(typeof file, 'string');
    assert(files.has(file.replace(/^\.\//, '')), 'Missing configured image: ' + file);
  }
  const suffixes = ['', '.ts', '.tsx', '.js', '.jsx', '.json', '.png', '.web.ts',
    '.web.tsx', '.ios.ts', '.ios.tsx', '.android.ts', '.android.tsx',
    '/index.ts', '/index.tsx', '/index.js'];
  let imports = 0;
  for (const [name, source] of Object.entries(sources)) {
    for (const match of source.matchAll(/(?:from\s+|require\(\s*|import\s*\(\s*)['"](@\/[^'"]+)['"]/g)) {
      imports++;
      const base = 'src/' + match[1].slice(2);
      assert(suffixes.some(s => files.has(base + s)), name + ': missing ' + match[1]);
    }
  }
  return { configuredImages: assets.length, aliasReferences: imports };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = fileURLToPath(new URL('..', import.meta.url));
  const tracked = execFileSync('git', ['ls-files', '-z'], { cwd: root, encoding: 'utf8' }).split('\0').filter(Boolean);
  const read = p => readFileSync(path.join(root, p), 'utf8');
  const sources = Object.fromEntries(tracked.filter(p => /^src\/.*\.(tsx?|jsx?|mjs)$/.test(p)).map(p => [p, read(p)]));
  const result = checkPaths(JSON.parse(read('app.json')), JSON.parse(read('tsconfig.json')), sources, tracked);
  console.log('Verified ' + result.configuredImages + ' configured images and ' + result.aliasReferences + ' alias references.');
}

import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';

// Only public app resources belong in the offline cache.
const files = (await readdir('dist', { recursive: true }))
  .map(file => file.replaceAll('\\', '/'))
  .filter(file => /^(index\.html|manifest\.webmanifest|electrocore(-\d+)?\.(png|svg)|fonts\/.+\.woff2|assets\/.+\.(css|js)|assets\/aistudio\/mechanix-logo-(light|dark)\.png)$/.test(file))
  .sort();
if (
  !files.includes('index.html') ||
  !files.some(file => file.endsWith('.js')) ||
  !files.includes('assets/aistudio/mechanix-logo-light.png') ||
  !files.includes('assets/aistudio/mechanix-logo-dark.png')
) {
  throw new Error('Missing production app shell or splash logo assets');
}

const worker = await readFile('src/pwa/worker.js', 'utf8');
const revision = createHash('sha256').update(worker);
for (const file of files) revision.update(file).update(await readFile('dist/' + file));
const version = revision.digest('hex').slice(0, 20);
// Cloudflare redirects /index.html. Navigation requires a non-redirected response.
const urls = files.map(file => file === 'index.html' ? '/' : '/' + file);
await writeFile('dist/sw.js',
  `const VERSION = '${version}';\nconst ASSETS = ${JSON.stringify(urls)};\n${worker}`);
console.log(`Offline cache ${version}: ${files.length} files`);

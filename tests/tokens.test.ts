import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';

const read = (file: string) => readFileSync(file, 'utf8');
const board = read('src/styles/tokens.css');
const sources = readdirSync('src', { recursive: true, encoding: 'utf8' })
  .filter(file => /\.(css|tsx?)$/.test(file))
  .map(file => ['src/' + file, read('src/' + file)] as const);

test('UI color literals stay in the token board', () => {
  for (const [file, source] of sources) {
    if (source === board) continue;
    const code = source.replace(/\/\*[\s\S]*?\*\//g, '');
    assert.doesNotMatch(code, /(?<!&)#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})\b|\brgba?\(\s*\d/i, file);
  }
});

test('local token references have a declaration or a fallback', () => {
  const names = new Set(sources.flatMap(([, source]) =>
    Array.from(source.matchAll(/(--[\w-]+)\s*:/g), match => match[1])));
  for (const [file, source] of sources) {
    for (const [, name] of source.matchAll(/(?:var\(|getPropertyValue\(['"])(--[\w-]+)['"]?\)/g)) {
      if (/^--(?:radix|tw)-/.test(name)) continue;
      assert.ok(names.has(name), file + ' references ' + name);
    }
  }
});

test('pre-CSS browser and installation colors use the same theme pair', () => {
  const html = read('index.html');
  const manifest = JSON.parse(read('src/pwa/manifest.webmanifest'));
  assert.equal(manifest.theme_color, '__CANVAS_LIGHT__');
  assert.equal(manifest.background_color, '__CANVAS_DARK__');
  for (const mode of ['light', 'dark']) {
    assert.ok(html.includes('__CANVAS_' + mode.toUpperCase() + '__'));
    assert.match(board, new RegExp('--canvas-' + mode + ':\\s*#[0-9a-f]{6};', 'i'));
  }
});

test('workspace size roles use the shared scale and preserve touch space', () => {
  for (const [role, minimum] of Object.entries({
    'field-height': 48, 'page-header-min': 56, 'row-min': 48,
    'detail-row-min': 64, 'badge-min': 24, 'tile-icon-box': 40,
  })) {
    const match = board.match(new RegExp('--' + role + ': var\\(--measure-(\\d+)px\\)'));
    assert.ok(match && Number(match[1]) >= minimum, role);
  }
});

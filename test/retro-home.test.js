import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const root = new URL('../', import.meta.url);
const tools = ['https://heatloss.justzayn.com/', '/pipe/', '/cylinder/', '/qr-generator/'];
test('homepage restores the original desktop with all current app shortcuts', async () => {
  const html = await readFile(new URL('index.html', root), 'utf8');
  assert.match(html, /<main class="desktop">/);
  assert.match(html, /id="msWin"/);
  assert.match(html, /id="tools"/);
  for (const href of tools) {
    assert.ok(html.includes(`href="${href}"`), href);
    assert.match(html.split('<!-- Main "My Links" window -->')[0], new RegExp(`href="${href.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`));
  }
  assert.match(html, /href="https:\/\/uk.linkedin.com\/in\/richard-chamberlain-577043230"/);
  assert.match(html, /rel="canonical" href="https:\/\/justzayn.com\/"/);
});
test('root, desktop and simple links expose the same working apps', async () => {
  for (const path of ['index.html', 'desktop/index.html', 'links/index.html']) {
    const html = await readFile(new URL(path, root), 'utf8');
    for (const href of tools) assert.ok(html.includes(`href="${href}"`), `${path}: ${href}`);
  }
});

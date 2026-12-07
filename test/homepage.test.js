import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
const root = new URL('../', import.meta.url);
const html = await readFile(new URL('index.html', root), 'utf8');
test('retro homepage retains safe structure, local assets and the exact social destinations', async () => {
  assert.equal((html.match(/<main\b/g)||[]).length,1);
  assert.equal((html.match(/<h1\b/g)||[]).length,1);
  const ids=[...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(ids.length,new Set(ids).size);
  assert.doesNotMatch(html, /<style\b|<script>|\sstyle="|\son[a-z]+="|\u2014/i);
  for(const [,ref] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if(/^(https?:|#|data:)/.test(ref)) continue;
    await access(new URL(ref.split('?')[0].replace(/^\//,''),root));
  }
  for(const dest of ['https://uk.linkedin.com/in/richard-chamberlain-577043230','https://discord.com/users/531892280726913034','https://www.tiktok.com/@zayninrevolt','https://www.instagram.com/zayninrevolt','https://www.youtube.com/@zaynonfire','https://www.twitch.tv/zaynonfire','https://open.spotify.com/playlist/32JiIjyJ5ctyqG7LkSZaFA','https://steamcommunity.com/id/ZaynOnFire','https://dokkadoki.co.uk','https://overwatch.blizzard.com/en-us/career/Zayn-21529/']) assert.ok(html.includes(`href="${dest}"`),dest);
});
test('homepage security keeps existing integrations without inline code', () => {
  const csp=html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)[1];
  for(const rule of ["default-src 'self'","base-uri 'self'","object-src 'none'","script-src 'self' https://gc.zgo.at"]) assert.ok(csp.includes(rule));
  assert.doesNotMatch(csp,/unsafe-inline|unsafe-eval/);
});
test('retro social preview uses the original local image and homepage URL', async () => {
  assert.match(html,/rel="canonical" href="https:\/\/justzayn.com\/"/);
  assert.match(html,/property="og:url" content="https:\/\/justzayn.com\/"/);
  assert.match(html,/property="og:image" content="https:\/\/justzayn.com\/img\/og.png"/);
  await access(new URL('img/og.png',root));
});

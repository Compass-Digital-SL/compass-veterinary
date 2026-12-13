import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(join(root, 'index.html'), 'utf8');
const js = readFileSync(join(root, 'script.js'), 'utf8');
const css = readFileSync(join(root, 'style.css'), 'utf8');

test('one h1', () => {
  assert.equal((html.match(/<h1[\s>]/g) || []).length, 1);
});

test('title and description lengths fit search results', () => {
  const title = html.match(/<title>([^<]*)<\/title>/)[1];
  const desc = html.match(/<meta name="description" content="([^"]*)"/)[1];
  assert.ok(title.length >= 30 && title.length <= 60, `title is ${title.length} chars`);
  assert.ok(desc.length >= 120 && desc.length <= 160, `description is ${desc.length} chars`);
});

test('canonical matches og:url', () => {
  const canon = html.match(/<link rel="canonical" href="([^"]+)"/)[1];
  const og = html.match(/<meta property="og:url" content="([^"]+)"/)[1];
  assert.equal(canon, og);
});

test('every image has alt, width and height', () => {
  for (const tag of html.match(/<img\b[^>]*>/g)) {
    assert.match(tag, /\balt="[^"]+"/, tag);
    assert.match(tag, /\bwidth="\d+"/, tag);
    assert.match(tag, /\bheight="\d+"/, tag);
  }
});

test('local asset paths exist', () => {
  const refs = [
    ...html.matchAll(/(?:src|href)="(?!https?:|#|mailto:|tel:|data:)([^"?]+)/g),
    ...css.matchAll(/url\(["']?(?!https?:|data:)([^"')?]+)/g),
  ].map((m) => m[1]);
  const im = JSON.parse(html.match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]);
  refs.push(...Object.values(im.imports));
  for (const ref of refs) {
    const p = ref.startsWith('/') ? ref.slice(1) : ref.replace(/^\.\//, '');
    assert.ok(existsSync(join(root, p)), `missing ${ref}`);
  }
});

test('no placeholder text left', () => {
  for (const src of [html, js, css]) {
    assert.doesNotMatch(src, /\bTODO\b|lorem ipsum|\[X\]|\bFIXME\b/i);
  }
});

test('contact details only live in CONFIG', () => {
  const config = js.match(/const CONFIG = \{[\s\S]*?\};/)[0];
  assert.match(config, /whatsapp: '\d+'/);
  assert.doesNotMatch(html, /compassdigital\.space|94763651998|76 365 1998/);
  const rest = js.replace(config, '');
  assert.doesNotMatch(rest, /compassdigital\.space|94763651998|76 365 1998/);
});

test('JSON-LD parses', () => {
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    assert.doesNotThrow(() => JSON.parse(m[1]));
  }
});

test('3D starts after every top-level const it uses', () => {
  const call = js.lastIndexOf('\nboot3D();');
  assert.ok(call > 0, 'boot3D() call missing');
  for (const m of js.matchAll(/^const (\w+)/gm)) {
    assert.ok(m.index < call, `const ${m[1]} is declared after boot3D()`);
  }
  assert.equal(js.slice(call).trim(), 'boot3D();');
});

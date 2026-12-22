import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';

const root = new URL('../', import.meta.url);
const file = new URL('universe/YOG-Universe.html', root);

test('both launch pages offer the same app for opening and saving', () => {
  for (const path of ['index.html', 'universe/index.html']) {
    const base = new URL(path, root);
    const page = readFileSync(base, 'utf8');
    const actions = [...page.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>/g)]
      .filter(([,href]) => new URL(href, base).href === file.href);
    assert.equal(actions.length, 2, path);
    assert.equal(actions.filter(([tag]) => tag.includes('download="Start YOG Universe.html"')).length, 1);
    assert.equal(actions.filter(([tag]) => !/\sdownload\b/.test(tag)).length, 1);
  }
  const guide = readFileSync(new URL('universe/index.html', root), 'utf8');
  assert.ok(guide.includes('https://github.com/YOGSoftware/YOG-Universe/archive/refs/heads/main.zip'));
});

test('the website and offline app use the same YOG Universe icon', () => {
  const icon = new URL('yog-mark.png', root);
  for (const path of ['index.html', 'universe/index.html', 'explore.html', 'math-labs.html',
    'foundation-demo.html', 'function-demo.html', 'math-history-demo.html']) {
    const base = new URL(path, root);
    const page = readFileSync(base, 'utf8');
    for (const rel of ['icon', 'apple-touch-icon']) {
      const href = page.match(new RegExp(`<link rel="${rel}"[^>]*href="([^"]+)"`))?.[1];
      assert.equal(new URL(href, base).href, icon.href, path + ' ' + rel);
    }
  }
  const head = readFileSync(file, 'utf8').split('</head>', 1)[0];
  const data = 'data:image/png;base64,' + readFileSync(icon, 'base64');
  assert.ok(head.includes(`href="${data}"`), 'embed the current icon in the download');
});

test('the installed app opens YOG Universe with the correct PNG icon sizes', () => {
  const url = new URL('universe/manifest.webmanifest', root);
  const manifest = JSON.parse(readFileSync(url, 'utf8'));
  assert.equal(new URL(manifest.start_url, url).href, file.href);
  assert.equal(manifest.display, 'standalone');
  for (const size of [192, 512]) {
    const icon = manifest.icons.find(entry => entry.sizes === `${size}x${size}`);
    assert.equal(icon.type, 'image/png');
    const png = readFileSync(new URL(icon.src, url));
    assert.equal(png.toString('ascii', 1, 4), 'PNG');
    assert.equal(png.readUInt32BE(16), size);
    assert.equal(png.readUInt32BE(20), size);
  }
});

test('the offline download contains a complete inline program allowed by its content policy', () => {
  const html = readFileSync(file, 'utf8').replaceAll('\r\n', '\n');
  const scripts = [...html.matchAll(/<script type="module">([\s\S]*?)<\/script>/g)];
  assert.equal(scripts.length, 1);
  const code = scripts[0][1];
  const digest = createHash('sha256').update(code).digest('base64');
  const head = html.slice(0, html.indexOf('</head>'));
  assert.ok(head.includes("default-src 'none'"));
  assert.ok(head.includes("script-src 'sha256-" + digest + "'"));
  assert.ok(!head.includes('rel="stylesheet"'));
  const result = spawnSync(process.execPath, ['--check', '--input-type=module'], {input:code});
  assert.equal(result.status, 0, result.stderr?.toString().slice(0, 200));
});

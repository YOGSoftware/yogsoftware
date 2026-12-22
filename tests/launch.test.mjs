import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';

const root = new URL('../', import.meta.url);
const file = new URL('universe/YOG-Universe.html', root);

test('the main download guide offers local launchers and Mac approval help', () => {
  const home = readFileSync(new URL('index.html', root), 'utf8');
  assert.match(home, /href="universe\/"/);
  assert.ok(!home.includes('YOG-Universe.html'));
  const guide = readFileSync(new URL('universe/index.html', root), 'utf8');
  assert.ok(guide.includes('https://github.com/YOGSoftware/YOG-Universe/archive/refs/heads/main.zip'));
  for (const label of ['Start YOG Universe.command', 'Start YOG Universe.cmd', 'python3 start.py',
      'Open Anyway', 'https://support.apple.com/en-us/102445', 'YOG-Universe-Mac.zip.sha256',
      'href="YOG-Universe-Mac.zip"', 'href="YOG-Universe.html"']) {
    assert.ok(guide.includes(label), label);
  }
  assert.ok(!guide.includes('rel="manifest"'));
});

test('the Mac archive matches its published checksum and includes the app, notices and guide', () => {
  const archive = 'universe/YOG-Universe-Mac.zip';
  const bytes = readFileSync(new URL(archive, root));
  const hash = createHash('sha256').update(bytes).digest('hex');
  assert.equal(readFileSync(new URL(archive + '.sha256', root), 'utf8').trim(), hash + '  YOG-Universe-Mac.zip');
  // Entries in the ZIP central directory always contain the uncompressed names.
  for (const path of ['Read Me First.txt', 'LICENSE', 'THIRD-PARTY-NOTICES.md',
      'YOG Universe.app/Contents/MacOS/YOGUniverse', 'Resources/YOG/start.py',
      'timebound-fraunces-license.txt', 'timebound-nunito-license.txt']) {
    assert.ok(bytes.includes(Buffer.from(path)), path);
  }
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

test('the legacy web app opens YOG Universe with the correct PNG icon sizes', () => {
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

test('the legacy HTML contains a complete inline program allowed by its content policy', () => {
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

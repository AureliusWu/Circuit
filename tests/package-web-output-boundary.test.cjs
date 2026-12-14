const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const { test } = require('node:test');

function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), 'circuit-package-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const dist = join(root, 'dist');
  mkdirSync(dist);
  for (const name of ['index.html', 'manifest.webmanifest', 'sw.js', '空白.txt']) {
    writeFileSync(join(dist, name), name.endsWith('.txt') ? '' : name);
  }
  const archive = (output) => spawnSync(process.execPath, [
    join(__dirname, '..', 'scripts', 'package-web.mjs'), dist, output,
  ], { encoding: 'utf8' });
  return { root, dist, archive };
}

test('web packages cannot include their own previous output', (t) => {
  const { dist, archive } = fixture(t);
  const before = readdirSync(dist);
  for (const output of [dist, join(dist, 'exports')]) {
    const result = archive(output);
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /outside the input directory/);
    assert.deepEqual(readdirSync(dist), before);
  }
});

test('a sibling directory with a common prefix remains repeatable', (t) => {
  const { root, archive } = fixture(t);
  const output = join(root, 'dist-artifacts');
  const build = () => {
    const result = archive(output);
    assert.equal(result.status, 0, result.stderr);
    const { archive: filename, files } = JSON.parse(result.stdout);
    assert.equal(files, 5);
    return readFileSync(filename);
  };
  assert.deepEqual(build(), build());
});

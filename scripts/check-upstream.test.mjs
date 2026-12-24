// The guard's own test, offline: a copy of the package checked against its own bytes as "upstream", then with one change at a
// time, each of which the guard must name.
import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { afterEach, beforeEach, describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import { checkPackage, relativeImports, upstreamUrl } from './check-upstream.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const manifest = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));

/** The repository's own files as upstream: `src/core/<file>` and the licences, read from the package's checkout. */
const asUpstream = async (path) => readFileSync(join(root, path.replace(/^src\/core\//, '')));

let dir;
beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'skeletal-core-'));
  for (const file of [...manifest.files, 'package.json']) { cpSync(join(root, file), join(dir, file)); }
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

const check = () => checkPackage(dir, { fetchUpstream: asUpstream, pack: false });

describe('check-upstream', () => {
  it('passes the package as it is', async () => {
    assert.deepEqual(await check(), []);
  });

  it('names a .js file with one byte changed', async () => {
    const file = join(dir, 'atlas.js');
    const bytes = readFileSync(file);
    bytes[bytes.length - 1] ^= 1;
    writeFileSync(file, bytes);
    const problems = await check();
    assert.equal(problems.length, 1);
    assert.match(problems[0], /^atlas\.js differs from upstream src\/core\/atlas\.js/);
  });

  it('names a line-ending change, which is a change too', async () => {
    const file = join(dir, 'math.js');
    writeFileSync(file, readFileSync(file, 'utf8').replace(/\n/g, '\r\n'));
    assert.match((await check())[0], /^math\.js differs/);
  });

  it('names a changed licence', async () => {
    writeFileSync(join(dir, 'LICENSE-MIT'), `${readFileSync(join(dir, 'LICENSE-MIT'), 'utf8')}\nExtra.\n`);
    assert.match((await check())[0], /^LICENSE-MIT differs/);
  });

  it('names a .js file at the root that the package does not list', async () => {
    writeFileSync(join(dir, 'extra.js'), 'export const x = 1;\n');
    assert.deepEqual(await check(), ['extra.js is at the package\'s root but not in package.json\'s files']);
  });

  it('names an import the package does not ship', async () => {
    const reduced = { ...manifest, files: manifest.files.filter((file) => file !== 'math.js') };
    writeFileSync(join(dir, 'package.json'), JSON.stringify(reduced));
    rmSync(join(dir, 'math.js'));
    const problems = await check();
    assert.ok(problems.length > 0);
    assert.ok(problems.every((problem) => / imports \.\/math\.js, which the package does not ship/.test(problem)), problems.join('\n'));
  });

  it('names an import of the typings that the package does not ship', async () => {
    writeFileSync(join(dir, 'extra.d.ts'), "import type { X } from './nothere.js';\nexport type Y = X;\n");
    writeFileSync(join(dir, 'package.json'), JSON.stringify({ ...manifest, files: [...manifest.files, 'extra.d.ts'] }));
    assert.deepEqual(await check(), ['extra.d.ts imports ./nothere.js, which the package does not ship: the import closure is not whole']);
  });

  it('names an upstream file it cannot fetch', async () => {
    const problems = await checkPackage(dir, { fetchUpstream: async () => { throw new Error('offline'); }, pack: false });
    assert.equal(problems.length, manifest.files.filter((file) => file.endsWith('.js')).length + 2);
    assert.ok(problems.every((problem) => /could not be fetched \(offline\)/.test(problem)));
  });
});

describe('relativeImports and upstreamUrl', () => {
  it('reads import, export and dynamic import specifiers', () => {
    assert.deepEqual(relativeImports("import { a } from './a.js';\nexport * from \"./b.js\";\nimport './c.js';\nconst d = import('./d.js');\nimport e from 'pkg';"),
      ['./a.js', './b.js', './c.js', './d.js']);
  });

  it('fetches by the commit, never by a tag', () => {
    assert.equal(upstreamUrl(manifest.upstream, 'src/core/atlas.js'),
      `https://raw.githubusercontent.com/jaisurya-dev-art/rigby2d/${manifest.upstream.commit}/src/core/atlas.js`);
    assert.throws(() => upstreamUrl({ ...manifest.upstream, commit: 'v0.6.2' }, 'x'), /not a full commit id/);
  });
});

/**
 * The package's guard (`npm test`, every push): it can never carry a change of ours to Rigby2D's code.
 *
 *   1. Every .js file the package ships is byte-identical to the same file in Rigby2D's `src/core/` at the commit that
 *      package.json's `upstream` names, fetched by that commit (a tag can move; a commit cannot).
 *   2. LICENSE-MIT and LICENSE-APACHE are byte-identical to the upstream repository's at that commit.
 *   3. The package ships exactly the .js files at its root, and every relative import of a shipped file, typings included, is
 *      shipped (the import closure is whole).
 *   4. Every `exports` target is a shipped file, and every exported .js file has its .d.ts shipped.
 *   5. `npm pack --dry-run` packs exactly `files`, package.json and README.md.
 *
 * Prints one line per problem and exits 1 when there is any. Node 18 or later (global fetch); no dependencies.
 */

import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/** The upstream files the licences must equal, at the repository's root. */
export const LICENCES = ['LICENSE-MIT', 'LICENSE-APACHE'];

/** What a file imports by a relative path: `import … from`, `export … from`, `import '…'` and `import('…')`. */
const RELATIVE_IMPORT = /(?:\bfrom|\bimport)\s*\(?\s*['"](\.{1,2}\/[^'"]+)['"]/g;

/** The relative specifiers `text` imports, in order, without duplicates. */
export function relativeImports(text) {
  return [...new Set([...text.matchAll(RELATIVE_IMPORT)].map((match) => match[1]))];
}

/** A raw URL for `path` in the upstream repository at its commit. */
export function upstreamUrl(upstream, path) {
  const match = /^https:\/\/github\.com\/([^/]+)\/([^/]+?)(?:\.git)?\/?$/.exec(upstream.repository ?? '');
  if (!match) { throw new Error(`package.json's upstream.repository is not a GitHub URL: ${upstream.repository}`); }
  if (!/^[0-9a-f]{40}$/.test(upstream.commit ?? '')) { throw new Error(`package.json's upstream.commit is not a full commit id: ${upstream.commit}`); }
  return `https://raw.githubusercontent.com/${match[1]}/${match[2]}/${upstream.commit}/${path}`;
}

/** Fetches `url`'s bytes, trying three times; throws on anything but 200. */
export async function fetchBytes(url) {
  let failure;
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const response = await fetch(url);
      if (response.ok) { return Buffer.from(await response.arrayBuffer()); }
      failure = new Error(`${url}: HTTP ${response.status}`);
      if (response.status === 404) { break; }
    } catch (error) {
      failure = new Error(`${url}: ${error.message}`);
    }
    await new Promise((done) => setTimeout(done, 1000 * attempt));
  }
  throw failure;
}

/** The files `npm pack` would put in the package, by path, from its dry run. */
export function packedFiles(dir) {
  const output = execFileSync('npm', ['pack', '--dry-run', '--json', '--ignore-scripts'], {
    cwd: dir, encoding: 'utf8', shell: process.platform === 'win32', stdio: ['ignore', 'pipe', 'pipe'],
  });
  const [pack] = JSON.parse(output);
  return pack.files.map((file) => file.path).sort();
}

/**
 * Every problem with the package in `dir`, one sentence each. `fetchUpstream(path)` answers an upstream file's bytes by its
 * path in the repository (`src/core/atlas.js`, `LICENSE-MIT`); `pack` also runs check 5.
 */
export async function checkPackage(dir, { fetchUpstream, pack = true }) {
  const problems = [];
  const manifest = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'));
  const files = manifest.files ?? [];
  const shippedJs = files.filter((file) => file.endsWith('.js')).sort();
  const shipped = new Set(files);
  const upstreamPath = (manifest.upstream?.path ?? '').replace(/\/?$/, '/');

  // 3. Exactly the root's .js files, and the closure.
  const rootJs = readdirSync(dir).filter((file) => file.endsWith('.js')).sort();
  for (const file of rootJs) { if (!shipped.has(file)) { problems.push(`${file} is at the package's root but not in package.json's files`); } }
  for (const file of shippedJs) { if (!rootJs.includes(file)) { problems.push(`${file} is in package.json's files but not at the package's root`); } }
  for (const file of files) { if (!existsSync(join(dir, file))) { problems.push(`${file} is in package.json's files but does not exist`); } }
  const shippedTypings = files.filter((file) => file.endsWith('.d.ts') && existsSync(join(dir, file)));
  for (const file of [...shippedJs.filter((name) => rootJs.includes(name)), ...shippedTypings]) {
    for (const specifier of relativeImports(readFileSync(join(dir, file), 'utf8'))) {
      const target = specifier.replace(/^\.\//, '');
      if (target.includes('/') || !shipped.has(target)) {
        problems.push(`${file} imports ${specifier}, which the package does not ship: the import closure is not whole`);
      }
    }
  }

  // 1 and 2. Byte for byte, by commit.
  const compare = async (local, remote) => {
    let theirs;
    try {
      theirs = await fetchUpstream(remote);
    } catch (error) {
      problems.push(`${local}: the upstream file ${remote} could not be fetched (${error.message})`);
      return;
    }
    const ours = readFileSync(join(dir, local));
    if (!ours.equals(theirs)) {
      problems.push(`${local} differs from upstream ${remote} at ${manifest.upstream?.commit} (${ours.length} bytes here, ${theirs.length} there): the package may carry no change of ours`);
    }
  };
  for (const file of shippedJs.filter((name) => rootJs.includes(name))) { await compare(file, `${upstreamPath}${file}`); }
  for (const licence of LICENCES) {
    if (!shipped.has(licence)) { problems.push(`${licence} is not in package.json's files: the package must carry both upstream licences`); continue; }
    if (existsSync(join(dir, licence))) { await compare(licence, licence); }
  }

  // 4. The exports map.
  for (const [key, target] of Object.entries(manifest.exports ?? {})) {
    if (typeof target !== 'string') { problems.push(`exports['${key}'] is not a plain path`); continue; }
    const file = target.replace(/^\.\//, '');
    if (file !== 'package.json' && !shipped.has(file)) { problems.push(`exports['${key}'] points at ${target}, which the package does not ship`); }
    if (file.endsWith('.js') && !shipped.has(file.replace(/\.js$/, '.d.ts'))) {
      problems.push(`exports['${key}'] has no typings: ${file.replace(/\.js$/, '.d.ts')} is not shipped`);
    }
  }

  // 5. What npm would really publish.
  if (pack) {
    const expected = [...new Set([...files, 'package.json', 'README.md'])].sort();
    const actual = packedFiles(dir);
    for (const file of actual) { if (!expected.includes(file)) { problems.push(`npm pack would publish ${file}, which package.json's files does not list`); } }
    for (const file of expected) { if (!actual.includes(file)) { problems.push(`npm pack would leave out ${file}`); } }
  }
  return problems;
}

async function main() {
  const dir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
  const manifest = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'));
  const problems = await checkPackage(dir, { fetchUpstream: (path) => fetchBytes(upstreamUrl(manifest.upstream ?? {}, path)) });
  const { repository, tag, commit } = manifest.upstream;
  if (problems.length > 0) {
    for (const problem of problems) { console.error(`check-upstream: ${problem}`); }
    process.exit(1);
  }
  const count = (manifest.files ?? []).filter((file) => file.endsWith('.js')).length;
  console.log(`check-upstream: ${count} .js files and ${LICENCES.length} licences byte-identical to ${repository} ${tag} (${commit}); closure whole; pack as listed`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) { await main(); }

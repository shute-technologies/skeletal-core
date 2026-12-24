# shute-technologies.skeletal-core

**Rigby2D's JavaScript core, unmodified.** This package is an unofficial redistribution of the `src/core/` files of
[Rigby2D](https://github.com/jaisurya-dev-art/rigby2d), the open-source 2D skeletal animation project by
[jaisurya-dev-art](https://github.com/jaisurya-dev-art), with TypeScript typings for part of its API. It is published by
Shute Technologies for its Web Engine 2D. It is **not endorsed by, affiliated with or supported by the Rigby2D project**: report
problems with the code to [Rigby2D](https://github.com/jaisurya-dev-art/rigby2d/issues), and problems with this package
(its packaging or its typings) [here](https://github.com/shute-technologies/skeletal-core/issues).

| | |
| --- | --- |
| Upstream | <https://github.com/jaisurya-dev-art/rigby2d>, `src/core/` |
| Tag | `v0.6.2` |
| Commit | [`5ff59363a6d85ee125d3dd7f94b84fcc2280ad45`](https://github.com/jaisurya-dev-art/rigby2d/tree/5ff59363a6d85ee125d3dd7f94b84fcc2280ad45/src/core) |
| Changes | none: every `.js` file is byte-identical to the same file at that commit |
| Licence | MIT OR Apache-2.0, as upstream: [LICENSE-MIT](LICENSE-MIT) and [LICENSE-APACHE](LICENSE-APACHE), upstream's files verbatim |

## Why the name has no "Rigby2D" in it

Rigby2D's code is open source, but its name is not. Its
[TRADEMARKS.md](https://github.com/jaisurya-dev-art/rigby2d/blob/5ff59363a6d85ee125d3dd7f94b84fcc2280ad45/TRADEMARKS.md) says
the licences "do **not** grant any rights to the Rigby2D name", and lists among what needs permission: "Using the names or
logos in your own product names, company names, domain names or app icons", and "Using the names or logos in a way that
suggests endorsement by, or affiliation with, the Rigby2D project". So this package has a neutral name, and names Rigby2D
only to say truthfully what it contains.

## What is in it

The import closure of `atlas.js`, `draw.js`, `interop.js` and `pose.js`, and `state.js` (which needs nothing beyond it):

`animation.js`, `atlas.js`, `clipping.js`, `constraintdata.js`, `constraints.js`, `curve.js`, `draw.js`, `filmfx.js`,
`interop.js`, `math.js`, `model.js`, `pose.js`, `poses.js`, `scene.js`, `sequence.js`, `state.js`.

Not upstream's `index.js`, which also pulls in the binary reader, auto-rigging, lip-sync and more. The files are ES modules and
import each other by relative path, as upstream has them.

The `.d.ts` files beside seven of them (`animation`, `atlas`, `draw`, `interop`, `model`, `pose`, `state`) are **not part of
Rigby2D**: they were written by hand by Shute Technologies, and cover only the members Web Engine 2D uses, not the whole API.
They are offered under the same terms as the package, MIT OR Apache-2.0.

## Use

```js
import { parseAtlas } from 'shute-technologies.skeletal-core/atlas.js';
import { drawSkeletonGeometry, atlasLookup } from 'shute-technologies.skeletal-core/draw.js';
import { readSkeletonJson } from 'shute-technologies.skeletal-core/interop.js';
import { Pose } from 'shute-technologies.skeletal-core/pose.js';
```

The `exports` map names the seven files with typings, and only those can be imported by name. The other nine are internal: the
seven import them by relative path, and a build reaches them only by their file path under `node_modules` (Web Engine 2D's build
lists all sixteen that way, to measure their share of its files). Rigby2D's own documentation is upstream:
[docs/runtimes.md](https://github.com/jaisurya-dev-art/rigby2d/blob/5ff59363a6d85ee125d3dd7f94b84fcc2280ad45/docs/runtimes.md).

## How it is kept unmodified

`npm test` (and CI on every push, `.github/workflows/publish.yml`) runs `scripts/check-upstream.mjs`: it fetches each shipped
`.js` file and both licences from upstream **by the commit** in `package.json`'s `upstream` field and compares them byte for
byte; checks that every relative import of a shipped file is shipped; and that `npm pack` would publish exactly the listed
files. A push to `master` publishes when the version is not on npm yet.

## Updating to a new Rigby2D tag

The package's version is upstream's: 0.6.2 is Rigby2D v0.6.2.

1. In a Rigby2D clone, check out the new tag and list the import closure of the files above (`grep "from './" src/core/*.js`).
2. Copy each file of the closure with `git show <tag>:src/core/<file>.js > <file>.js`, unmodified, and both licences from the
   repository's root; delete any file that left the closure, and update `files`.
3. Set `upstream.tag` and `upstream.commit` (the full commit id the tag points at) and `version` in `package.json`, the table
   above, and the typings if a member they describe changed.
4. `npm test`, then push to `master`: CI publishes the new version.

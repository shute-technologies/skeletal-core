// Written by Shute Technologies (https://github.com/shute-technologies/skeletal-core); not part of Rigby2D and not its authors' work.
// Offered under this package's licence, MIT OR Apache-2.0.
/** Hand-written typings for the part of Rigby2D's `interop.js` (v0.6.2) Web Engine 2D's Spine Renderer uses. See README.md. */

import type { RigbySkeleton } from './model.js';

/** Converts a parsed skeleton JSON file into a Rigby2D skeleton; throws on data it cannot read. */
export function readSkeletonJson(obj: object, name?: string): { skeleton: RigbySkeleton; warnings: string[] };

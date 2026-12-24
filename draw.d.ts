// Written by Shute Technologies (https://github.com/shute-technologies/skeletal-core); not part of Rigby2D and not its authors' work.
// Offered under this package's licence, MIT OR Apache-2.0.
/** Hand-written typings for the part of Rigby2D's `draw.js` (v0.6.2) Web Engine 2D's Spine Renderer uses. See README.md. */

import type { RigbyAtlas, RigbyAtlasPage } from './atlas.js';
import type { RigbyAttachment, RigbySkeleton } from './model.js';
import type { Pose } from './pose.js';

/** An image name's texture entry, or null when the atlas has no such region. */
export type RigbyLookup<T> = (name: string) => { tex: T } | null;

/** Reused arrays and UVs for drawSkeletonGeometry (`geometryCache()`). */
export interface RigbyGeometryCache {
  readonly __rigbyGeometryCache?: never;
}

/**
 * One drawn attachment: flat skeleton-space `positions` (x, y, ...; Y up), flat page `uvs`, `triangles` indexing them, the
 * `light` tint (r, g, b, a) and the slot's `blend` ('normal', 'additive', 'multiply' or 'screen'). With a cache, the
 * arrays are only valid during the call.
 */
export type RigbyEmit<T> = (tex: T, blend: string, positions: ArrayLike<number>, uvs: ArrayLike<number>,
  triangles: ArrayLike<number>, light: ArrayLike<number>, dark: ArrayLike<number> | null) => void;

export interface RigbyDrawOptions {
  /** Multiplies every colour (r, g, b, a). */
  tint?: ArrayLike<number>;
  /** Leaves an attachment out (a clipping attachment left out clips nothing). */
  skip?: ((slot: number, attachment: RigbyAttachment) => boolean) | null;
  /** Called as each draw-order slot's turn comes, before its attachment. */
  between?: ((slot: number) => void) | null;
  cache?: RigbyGeometryCache | null;
}

/** An image-name lookup over an atlas; `textureOf(page)` gives each page's texture, null skipping the page. */
export function atlasLookup<T>(atlas: RigbyAtlas, textureOf: (page: RigbyAtlasPage) => T | null): RigbyLookup<T>;

export function geometryCache(): RigbyGeometryCache;

/** Walks every visible region and mesh of a posed skeleton in draw order and calls `emit` for each. */
export function drawSkeletonGeometry<T>(sk: RigbySkeleton, pose: Pose, lookup: RigbyLookup<T>, emit: RigbyEmit<T>,
  options?: RigbyDrawOptions): void;

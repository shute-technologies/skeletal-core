// Written by Shute Technologies (https://github.com/shute-technologies/skeletal-core); not part of Rigby2D and not its authors' work.
// Offered under this package's licence, MIT OR Apache-2.0.
/** Hand-written typings for the part of Rigby2D's `pose.js` (v0.6.2) Web Engine 2D's Spine Renderer uses. See README.md. */

import type { RigbyAnimation, RigbyAttachment, RigbySkeleton } from './model.js';

/** A bone's local transform. */
export interface RigbyLocal {
  x: number;
  y: number;
  rotation: number;
  scale_x: number;
  scale_y: number;
  shear_x: number;
  shear_y: number;
}

/** A 2D affine transform: x' = a x + c y + tx, y' = b x + d y + ty. */
export interface RigbyAffine {
  a: number;
  b: number;
  c: number;
  d: number;
  tx: number;
  ty: number;
}

/** A skeleton's posed state: the setup pose until an AnimationState applies to it. */
export class Pose {
  constructor(sk: RigbySkeleton);
  /** Each bone's animated local transform, by bone index: what `apply` writes and `updateWorld` reads. */
  local: RigbyLocal[];
  /** Seconds of physics the next `updateWorld` simulates. */
  physicsDelta: number;
  /** Each bone's world transform, by bone index, in skeleton space (Y up). */
  world: RigbyAffine[];
  /** Back to the setup pose (bones, slots, draw order, deform, constraints), without updating the world transforms. */
  reset(sk: RigbySkeleton): void;
  /** Applies `animation` at `time` seconds over the current pose, blended by `alpha` (1 replaces what it keys). */
  apply(sk: RigbySkeleton, animation: RigbyAnimation, time: number, alpha: number): void;
  /** The world transforms from the local ones, then the constraints. */
  updateWorld(sk: RigbySkeleton): void;
  /** Slot indices, back to front. */
  drawOrder: number[];
  /** Each slot's attachment name (null or undefined: none), by slot index. */
  attachment: Array<string | null | undefined>;
  /** Each slot's colour, r g b a from 0 to 1, by slot index. */
  color: number[][];
  /** The attachment a slot shows, through the active skin, or undefined. */
  slotAttachment(sk: RigbySkeleton, slot: number): RigbyAttachment | undefined;
}

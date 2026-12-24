// Written by Shute Technologies (https://github.com/shute-technologies/skeletal-core); not part of Rigby2D and not its authors' work.
// Offered under this package's licence, MIT OR Apache-2.0.
/** Hand-written typings for the part of Rigby2D's `state.js` (v0.6.2) Web Engine 2D's Spine Renderer uses. See README.md. */

import type { RigbySkeleton } from './model.js';
import type { Pose } from './pose.js';

/** A playing or queued animation on a track. */
export interface RigbyTrackEntry {
  readonly track: number;
  readonly name: string;
  readonly looping: boolean;
  /** Seconds since it became current; it keeps growing past loops. Writing it moves the playhead. */
  time: number;
  /** Its weight on the pose, 1 by default. */
  alpha: number;
  /** The entry it is mixing from, or null. */
  readonly previous: RigbyTrackEntry | null;
  /** The entries queued after it. */
  readonly queue: RigbyTrackEntry[];
}

/** An event key as a listener receives it: the key's values, else the event's defaults. */
export interface RigbyEvent {
  name: string;
  time: number;
  int: number;
  float: number;
  string: string | null;
}

export interface RigbyStateListener {
  start?(entry: RigbyTrackEntry): void;
  end?(entry: RigbyTrackEntry): void;
  complete?(entry: RigbyTrackEntry): void;
  event?(entry: RigbyTrackEntry, event: RigbyEvent): void;
}

/** Plays animations on a skeleton: tracks, crossfades, queues and events. */
export class AnimationState {
  constructor();
  /** Track entries by track index; an empty track is a hole. */
  tracks: Array<RigbyTrackEntry | undefined>;
  /** Multiplies every time step. */
  speed: number;
  addListener(listener: RigbyStateListener): () => void;
  setAnimation(sk: RigbySkeleton, track: number, name: string, looping: boolean, mix?: number): RigbyTrackEntry | null;
  /** `delay`: seconds after the previous entry started; null starts it at the previous one's end minus `mix`. */
  addAnimation(sk: RigbySkeleton, track: number, name: string, looping: boolean, mix?: number,
    delay?: number | null): RigbyTrackEntry | null;
  clearTrack(track: number): void;
  update(sk: RigbySkeleton, dt: number): void;
  /** Resets `pose` to the setup pose, applies every track in order and updates the world transforms. */
  apply(sk: RigbySkeleton, pose: Pose): void;
}

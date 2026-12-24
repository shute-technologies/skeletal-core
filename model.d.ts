// Written by Shute Technologies (https://github.com/shute-technologies/skeletal-core); not part of Rigby2D and not its authors' work.
// Offered under this package's licence, MIT OR Apache-2.0.
/**
 * Hand-written typings for the part of Rigby2D's `model.js` (v0.6.2) Web Engine 2D's Spine Renderer uses: types only, the
 * adapter never imports this file at run time. See README.md.
 */

/** A bone of the rig; parents come before their children. */
export interface RigbyBone {
  name: string;
  length: number;
}

/** A slot: `blend` is 'normal', 'additive', 'multiply' or 'screen'. */
export interface RigbySlot {
  name: string;
  blend: string;
}

/** An attachment: `type` is 'region' when absent; the renderer reads only its type. */
export interface RigbyAttachment {
  name: string;
  type?: string;
}

/** A skin other than the default one (whose attachments are the slots'). */
export interface RigbySkin {
  name: string;
}

/** A key of a timeline, at `time` seconds; its value and curve are Rigby2D's. */
export interface RigbyKey {
  time: number;
}

/** A bone's keys, by channel: each a list of keys, or absent. */
export interface RigbyBoneTimeline {
  bone: number;
  rotate?: RigbyKey[];
  translate?: RigbyKey[];
  translateX?: RigbyKey[];
  translateY?: RigbyKey[];
  scale?: RigbyKey[];
  scaleX?: RigbyKey[];
  scaleY?: RigbyKey[];
  shear?: RigbyKey[];
  shearX?: RigbyKey[];
  shearY?: RigbyKey[];
  inherit?: RigbyKey[];
}

/** A slot's keys, by channel: the attachment shown, and its colours. */
export interface RigbySlotTimeline {
  slot: number;
  attachment?: RigbyKey[];
  color?: RigbyKey[];
  rgb?: RigbyKey[];
  alpha?: RigbyKey[];
  rgba2?: RigbyKey[];
  rgb2?: RigbyKey[];
}

/** An event key: the key's own values, when it has them, override the event's. */
export interface RigbyEventKey {
  name: string;
  time: number;
  int?: number;
  float?: number;
  string?: string | null;
}

/** An event the skeleton declares, with its default values. */
export interface RigbyEventData {
  name: string;
  int: number;
  float: number;
  string: string | null;
}

/** An animation, with its length in seconds and its timelines (what `Pose.apply` reads). */
export interface RigbyAnimation {
  name: string;
  duration: number;
  bones: RigbyBoneTimeline[];
  slots: RigbySlotTimeline[];
  /** Mesh deform keys. */
  deform: unknown[];
  /** Draw-order keys. */
  drawOrder: RigbyKey[];
  events: RigbyEventKey[];
  /** IK constraint keys. */
  ik: unknown[];
  /** Other keys (`attachments`: sequence keys; `transform`, `path`, `physics`, `slider`: constraint keys). */
  extra: Record<string, unknown>;
}

/** A complete rig, as `readSkeletonJson` builds it. */
export interface RigbySkeleton {
  bones: RigbyBone[];
  slots: RigbySlot[];
  /** Skins besides the default one, in the file's order. */
  skins: RigbySkin[];
  /** The active skin's name: null shows the default skin only. */
  skin: string | null;
  animations: RigbyAnimation[];
  /** The events it declares. */
  events: RigbyEventData[];
  boneIndex(name: string): number | null;
  animation(name: string): RigbyAnimation | undefined;
  findSkin(name: string): RigbySkin | undefined;
}

// Written by Shute Technologies (https://github.com/shute-technologies/skeletal-core); not part of Rigby2D and not its authors' work.
// Offered under this package's licence, MIT OR Apache-2.0.
/** Hand-written typings for the part of Rigby2D's `atlas.js` (v0.6.2) Web Engine 2D's Spine Renderer uses. See README.md. */

/** A region of a page. */
export interface RigbyAtlasRegion {
  name: string;
}

/** A page of an atlas: `width` and `height` are its `size:` line, 0 when the file has none. */
export interface RigbyAtlasPage {
  name: string;
  width: number;
  height: number;
  regions: RigbyAtlasRegion[];
}

export interface RigbyAtlas {
  pages: RigbyAtlasPage[];
}

/** Parses atlas text (the ".atlas" text format). */
export function parseAtlas(text: string): RigbyAtlas;

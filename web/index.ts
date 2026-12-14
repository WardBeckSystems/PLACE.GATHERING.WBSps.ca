/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * The GATHERING (MIX ▸ GATHERING): the front of the room below the screen, the audience in rows behind, carpet, and
 * the speakers on the front wall and in the back corners. Each position has its own object (WHAT on the POSITION:
 * three podiums and chairs at the start; a pulpit, a table, a drum set, a guitar …). The view is from the back of the
 * room; you can turn around in it.
 *
 *   where a position stands   Across is left … right. At the table it is on the front speakers. More to the back of
 *                             the audience turns it more to the surrounds (the back row half there) and gives more
 *                             of the room.
 *   how tall it stands        How loud (flat = OFF … +10 dB). The lit core in it is its meter.
 *
 * Positions 1-3 start as the presenters, 4-16 as the audience. The TAP mixes (PLACE.STAGE.WBSps.ca/rust/venues,
 * /api/gathering) to wbs-gathering-mix. The rack, the faces and the hand are the venue kit (src/modules/venue). This
 * file is the place.
 *
 * Why: the user asked for it (user, 2026-12-06: "a meeting room and meeting space 3 presenters audience simulation",
 * "gathering can be anything pupit", "three podium", "drum set", "guitar", "WYSIWYG").
 *
 * Why a separate file: each place is its own module repo. Used by: src/app.ts (GatheringView).
 */

import { PlaceView } from '../../../../src/modules/venue/view';
import type { Place, V3, Draw } from '../../../../src/modules/venue/set';
import { textPic } from '../../../../src/modules/venue/glow-pics';
import type { Format } from '../../../../src/modules/venue/client';

/** The half width, depth and height of the room, metres; the depth of the table from the front wall. */
const W = 6, D = 10, H = 3.2, TABLE = 2.0;
/** Where the pan y goes on the floor: 0 behind the table … 1 the back row. */
const Z0 = D - 1.2, Z1 = 1.0;
/** The home rows: pan y and the x of each position. */
const ROWS: [number, number[]][] = [[0.06, [-0.4, 0, 0.4]], [0.42, [-0.8, -0.4, 0, 0.4, 0.8]], [0.64, [-0.6, -0.2, 0.2, 0.6]], [0.86, [-0.6, -0.2, 0.2, 0.6]]];
/** The speakers: the fronts on the front wall, the surrounds in the back corners. */
const SPK: Record<Format, [string, number, number, number, number][]> = {
  '2.0': [['L', -W * 0.75, 2.6, D, 0], ['R', W * 0.75, 2.6, D, 1]],
  '4.0': [['L', -W * 0.75, 2.6, D, 0], ['R', W * 0.75, 2.6, D, 1], ['Ls', -W, 2.6, 0.6, 2], ['Rs', W, 2.6, 0.6, 3]],
  '5.1': [['L', -W * 0.75, 2.6, D, 0], ['R', W * 0.75, 2.6, D, 1], ['C', 0, 2.75, D, 2], ['Ls', -W, 2.6, 0.6, 4], ['Rs', W, 2.6, 0.6, 5]],
};
/** Gives the floor depth of pan y. */
const zOf = (y: number) => Z0 + y * (Z1 - Z0);

/** The GATHERING place. Why: the venue kit draws and pans from it. */
export const GATHERING: Place = {
  key: 'gathering', name: 'GATHERING', camY: 5.2, z0: 6.5, hmax: 2.2, r: 0.3, format0: '2.0',
  fit: [[-W, 0, 0], [W, 0, 0], [-W, H, D], [W, H, D]],
  home: (k) => { for (const [y, xs] of ROWS) { if (k < xs.length) return [xs[k], y]; k -= xs.length; } return [0, 0.5]; },
  clamp: (x, y) => [Math.max(-1, Math.min(1, x)), Math.max(0, Math.min(1, y))],
  toWorld: (x, y) => [x * W * 0.88, zOf(y)],
  fromWorld: (X, Z) => [X / (W * 0.88), (Z - Z0) / (Z1 - Z0)],
  speakers: (f) => SPK[f],
  // Three podiums, the audience on chairs (user: "three podium"). A position can be anything (its WHAT).
  props0: (n) => (n <= 3 ? 'PODIUM' : 'CHAIR'),
  drawFloor: (d: Draw) => {
    const { g, poly, P, c, dpr, font, ppm, eye } = d;
    // The walls around the camera: the front with its screen, the sides.
    if (eye[2] < D) {
      poly([[-W, 0, D], [W, 0, D], [W, H, D], [-W, H, D]], c.drop);
      poly([[-W * 0.45, 1.1, D], [W * 0.45, 1.1, D], [W * 0.45, 2.9, D], [-W * 0.45, 2.9, D]], c.glass, c.board);
    }
    if (eye[0] > -W) poly([[-W, 0, 0], [-W, 0, D], [-W, H, D], [-W, H, 0]], c.edge);
    if (eye[0] < W) poly([[W, 0, 0], [W, 0, D], [W, H, D], [W, H, 0]], c.edge);
    // The carpet, its aisle, the riser of the table.
    poly([[-W, 0, 0], [W, 0, 0], [W, 0, D], [-W, 0, D]], c.floor);
    g.strokeStyle = c.board; g.lineWidth = dpr; g.setLineDash([4 * dpr, 6 * dpr]); g.beginPath();
    { const a = P([0, 0, Z1 - 0.6]), b = P([0, 0, D - TABLE - 0.4]); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); }
    g.stroke(); g.setLineDash([]);
    poly([[-W * 0.7, 0.01, D - TABLE - 0.3], [W * 0.7, 0.01, D - TABLE - 0.3], [W * 0.7, 0.01, D], [-W * 0.7, 0.01, D]], c.board);
    // The object at each position (podiums, a pulpit, a table, a drum set, chairs …) belongs to the position (props.ts).
    if (eye[2] >= D) return;
    const [fx, fy] = P([0, 3.0, D]);
    // A picture (#106): while the camera moves the floor is drawn on the set's canvas, where a text restyles the page.
    textPic(g, 'PRESENTERS', fx, fy, font(0.45 * ppm([0, 3, D] as V3)), c.ink, 'bottom');
  },
};

/** The GATHERING view: the venue kit with this place. Why: src/app.ts builds it. */
export class GatheringView extends PlaceView {
  constructor(el: HTMLElement) {
    super(el, GATHERING, 'M456 GATHERING: a meeting room, 1-3 the presenters, 4-16 the audience; what stands at each is its WHAT. Across is left … right, how far back how much toward the surrounds and the room, how tall how loud. Drag a column to move it, drag its top (or the wheel) for its level; drag the room to turn round in it');
  }
}

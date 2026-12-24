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
 *   how tall it stands        How loud (flat = OFF … +10 decibels). The lit core in it is its meter.
 *
 * Positions 1-3 start as the presenters, 4-16 as the audience. The TAP mixes (PLACE.STAGE.WBSps.ca/rust/venues,
 * /api/gathering) to wbs-gathering-mix. The rack, the faces and the hand are the venue kit (src/modules/venue). This
 * file is the place.
 *
 * Why: the user asked for it (user, 2026-12-06: "a meeting room and meeting space 3 presenters audience simulation",
 * "gathering can be anything pupit", "three podium", "drum set", "guitar", "WYSIWYG").
 *
 * Why a separate file: each place is its own module repository. Used by: src/app.ts (GatheringView).
 */

import { PlaceView } from '../../../../src/modules/venue/view';
import type { Place, V3, Draw } from '../../../../src/modules/venue/set';
import { textPicture } from '../../../../src/modules/venue/glow-pics';
import type { Format } from '../../../../src/modules/venue/client';

/** The half width, depth and height of the room, metres; the depth of the table from the front wall. */
const HALF_WIDTH = 6, DEPTH = 10, HEIGHT = 3.2, TABLE = 2.0;
/** Where the pan depth goes on the floor: 0 behind the table … 1 the back row. */
const BACK_DEPTH = DEPTH - 1.2, FRONT_DEPTH = 1.0;
/** The home rows: pan depth and the pan across of each position. */
const ROWS: [number, number[]][] = [[0.06, [-0.4, 0, 0.4]], [0.42, [-0.8, -0.4, 0, 0.4, 0.8]], [0.64, [-0.6, -0.2, 0.2, 0.6]], [0.86, [-0.6, -0.2, 0.2, 0.6]]];
/** The speakers: the fronts on the front wall, the surrounds in the back corners. */
const SPEAKERS: Record<Format, [string, number, number, number, number][]> = {
  '2.0': [['L', -HALF_WIDTH * 0.75, 2.6, DEPTH, 0], ['R', HALF_WIDTH * 0.75, 2.6, DEPTH, 1]],
  '4.0': [['L', -HALF_WIDTH * 0.75, 2.6, DEPTH, 0], ['R', HALF_WIDTH * 0.75, 2.6, DEPTH, 1], ['Ls', -HALF_WIDTH, 2.6, 0.6, 2], ['Rs', HALF_WIDTH, 2.6, 0.6, 3]],
  '5.1': [['L', -HALF_WIDTH * 0.75, 2.6, DEPTH, 0], ['R', HALF_WIDTH * 0.75, 2.6, DEPTH, 1], ['C', 0, 2.75, DEPTH, 2], ['Ls', -HALF_WIDTH, 2.6, 0.6, 4], ['Rs', HALF_WIDTH, 2.6, 0.6, 5]],
};
/** Gives the floor depth of a pan depth. */
const depthOf = (panDepth: number) => BACK_DEPTH + panDepth * (FRONT_DEPTH - BACK_DEPTH);

/** The GATHERING place. Why: the venue kit draws and pans from it. */
export const GATHERING: Place = {
  key: 'gathering', name: 'GATHERING', cameraHeight: 5.2, cameraDepth: 6.5, hmax: 2.2, radius: 0.3, format0: '2.0',
  fit: [[-HALF_WIDTH, 0, 0], [HALF_WIDTH, 0, 0], [-HALF_WIDTH, HEIGHT, DEPTH], [HALF_WIDTH, HEIGHT, DEPTH]],
  home: (positionIndex) => { for (const [panDepth, acrossList] of ROWS) { if (positionIndex < acrossList.length) return [acrossList[positionIndex], panDepth]; positionIndex -= acrossList.length; } return [0, 0.5]; },
  clamp: (panAcross, panDepth) => [Math.max(-1, Math.min(1, panAcross)), Math.max(0, Math.min(1, panDepth))],
  toWorld: (panAcross, panDepth) => [panAcross * HALF_WIDTH * 0.88, depthOf(panDepth)],
  fromWorld: (worldAcross, worldDepth) => [worldAcross / (HALF_WIDTH * 0.88), (worldDepth - BACK_DEPTH) / (FRONT_DEPTH - BACK_DEPTH)],
  speakers: (format) => SPEAKERS[format],
  // Three podiums, the audience on chairs (user: "three podium"). A position can be anything (its WHAT).
  initialProperties: (positionNumber) => (positionNumber <= 3 ? 'PODIUM' : 'CHAIR'),
  drawFloor: (draw: Draw) => {
    const { context: context, polygon: polygon, project: project, colours: colours, pixelRatio: devicePixelRatio, font, ppm: pixelsPerMetre, eye } = draw;
    // The walls around the camera: the front with its screen, the sides.
    if (eye[2] < DEPTH) {
      polygon([[-HALF_WIDTH, 0, DEPTH], [HALF_WIDTH, 0, DEPTH], [HALF_WIDTH, HEIGHT, DEPTH], [-HALF_WIDTH, HEIGHT, DEPTH]], colours.drop);
      polygon([[-HALF_WIDTH * 0.45, 1.1, DEPTH], [HALF_WIDTH * 0.45, 1.1, DEPTH], [HALF_WIDTH * 0.45, 2.9, DEPTH], [-HALF_WIDTH * 0.45, 2.9, DEPTH]], colours.glass, colours.board);
    }
    if (eye[0] > -HALF_WIDTH) polygon([[-HALF_WIDTH, 0, 0], [-HALF_WIDTH, 0, DEPTH], [-HALF_WIDTH, HEIGHT, DEPTH], [-HALF_WIDTH, HEIGHT, 0]], colours.edge);
    if (eye[0] < HALF_WIDTH) polygon([[HALF_WIDTH, 0, 0], [HALF_WIDTH, 0, DEPTH], [HALF_WIDTH, HEIGHT, DEPTH], [HALF_WIDTH, HEIGHT, 0]], colours.edge);
    // The carpet, its aisle, the riser of the table.
    polygon([[-HALF_WIDTH, 0, 0], [HALF_WIDTH, 0, 0], [HALF_WIDTH, 0, DEPTH], [-HALF_WIDTH, 0, DEPTH]], colours.floor);
    context.strokeStyle = colours.board; context.lineWidth = devicePixelRatio; context.setLineDash([4 * devicePixelRatio, 6 * devicePixelRatio]); context.beginPath();
    { const aisleStart = project([0, 0, FRONT_DEPTH - 0.6]), aisleEnd = project([0, 0, DEPTH - TABLE - 0.4]); context.moveTo(aisleStart[0], aisleStart[1]); context.lineTo(aisleEnd[0], aisleEnd[1]); }
    context.stroke(); context.setLineDash([]);
    polygon([[-HALF_WIDTH * 0.7, 0.01, DEPTH - TABLE - 0.3], [HALF_WIDTH * 0.7, 0.01, DEPTH - TABLE - 0.3], [HALF_WIDTH * 0.7, 0.01, DEPTH], [-HALF_WIDTH * 0.7, 0.01, DEPTH]], colours.board);
    // The object at each position (podiums, a pulpit, a table, a drum set, chairs …) belongs to the position (props.ts).
    if (eye[2] >= DEPTH) return;
    const [legendAcross, legendDown] = project([0, 3.0, DEPTH]);
    // A picture (#106): while the camera moves the floor is drawn on the set's canvas, where a text restyles the page.
    textPicture(context, 'PRESENTERS', legendAcross, legendDown, font(0.45 * pixelsPerMetre([0, 3, DEPTH] as V3)), colours.ink, 'bottom');
  },
};

/** The GATHERING view: the venue kit with this place. Why: src/app.ts builds it. */
export class GatheringView extends PlaceView {
  constructor(element: HTMLElement) {
    super(element, GATHERING, 'M456 GATHERING: a meeting room, 1-3 the presenters, 4-16 the audience; what stands at each is its WHAT. Across is left … right, how far back how much toward the surrounds and the room, how tall how loud. Drag a column to move it, drag its top (or the wheel) for its level; drag the room to turn round in it');
  }
}

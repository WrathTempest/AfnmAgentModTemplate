import type { WorldScene } from '../../../../../types/worldScene';
import { westSeamCrossingArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'A pilgrim stitches the ground shut from inside',
  { roles: ['weaver', 'scout'], equipment: 'weaver' },
  westSeamCrossingArt,
);
const opening = [
  play.beat(2.6, { weaver: act.walk(-0.15, 0.018), scout: act.walk(-0.065, 0.007) }),
  play.beat(2.7, { weaver: act.point(-0.15, 0.018), scout: act.hit(-0.065, 0.007) }),
  play.beat(2.5, { weaver: act.kneel(-0.15, 0.018), scout: act.leap(0.063, 0.025) }),
  play.beat(2.5, { weaver: act.cast(-0.15, 0.018), scout: act.gather(0.063, 0.025) }),
  play.beat(2.7, { weaver: act.pull(-0.15, 0.018), scout: act.leap(0.16, 0.032) }),
];
const closing = [
  play.beat(2.5, { weaver: act.pull(-0.15, 0.018), scout: act.cast(-0.065, 0.007) }),
  play.beat(2.8, { weaver: act.pull(-0.065, 0.007), scout: act.leap(0.063, 0.025) }),
  play.beat(2.9, { weaver: act.gather(-0.15, 0.018), scout: act.lift(0.16, 0.032) }),
  play.beat(2.4, { weaver: act.handoff(-0.15, 0.018), scout: act.bow(0.16, 0.032) }),
];

export const westSeamCrossingScene: WorldScene = {
  id: 'west-seam-crossing',
  inputs: {
    gathering: { range: 10 },
    site: play.site,
    participants: { weaver: resident, scout: resident },
    features: {
      landmark: (feature) =>
        ['slateShelf'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.scribe, callings.courier], 1.35),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(2.7, { weaver: act.hit(-0.29, 0.05), scout: act.hit(0.063, 0.025) }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(2.7, { weaver: act.hit(-0.29, 0.05), scout: act.guard(0.063, 0.025) }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2.7, { weaver: act.brace(-0.15, 0.018), scout: act.hit(0.063, 0.025) }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('A pilgrim stitches the ground shut from inside'),
  ],
};

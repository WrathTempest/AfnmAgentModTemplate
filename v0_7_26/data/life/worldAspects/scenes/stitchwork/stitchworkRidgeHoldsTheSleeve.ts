import type { WorldScene } from '../../../../../types/worldScene';
import { stitchworkRidgeHoldsTheSleeveArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'A closing ridge catches a sword sleeve',
  { roles: ['rider', 'hunter'], equipment: 'rider' },
  stitchworkRidgeHoldsTheSleeveArt,
);
const opening = [
  play.beat(2.85, { rider: act.walk(-0.15, 0.018), hunter: act.walk(0.16, 0.032) }),
  play.beat(2.55, { rider: act.search(-0.065, 0.007), hunter: act.point(0.063, 0.025) }),
  play.beat(2.45, { rider: act.strike(-0.065, 0.007), hunter: act.guard(0.16, 0.032) }),
];
const closing = [
  play.beat(2.6, { rider: act.land(-0.15, 0.018), hunter: act.gather(0.063, 0.025) }),
  play.beat(2.7, { rider: act.bow(-0.065, 0.007), hunter: act.lift(0.16, 0.032) }),
  play.beat(2.95, { rider: act.walk(-0.29, 0.05), hunter: act.walk(0.29, 0.06) }),
];

export const stitchworkRidgeHoldsTheSleeveScene: WorldScene = {
  id: 'stitchwork-ridge-holds-the-sleeve',
  inputs: {
    site: play.site,
    participants: { rider: resident, hunter: resident },
    features: {
      landmark: (feature) =>
        ['reformingRidge'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.sword, callings.warden], 1.35),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(2.7, { rider: act.hit(-0.15, 0.018), hunter: act.pull(0.16, 0.032) }),
          play.beat(2.6, { rider: act.pull(-0.065, 0.007), hunter: act.brace(0.16, 0.032) }),
          play.beat(2.65, { rider: act.yield(-0.065, 0.007), hunter: act.strike(0.063, 0.025) }),
          play.beat(2.55, { rider: act.leap(-0.15, 0.018), hunter: act.brace(0.063, 0.025) }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(2.7, { rider: act.down(-0.065, 0.007), hunter: act.guard(0.16, 0.032) }),
          play.beat(2.6, { rider: act.kneel(-0.065, 0.007), hunter: act.strike(0.063, 0.025) }),
          play.beat(2.65, { rider: act.pull(-0.065, 0.007), hunter: act.cast(0.16, 0.032) }),
          play.beat(2.55, { rider: act.run(-0.15, 0.018), hunter: act.pull(0.063, 0.025) }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2.7, { rider: act.hit(-0.065, 0.007), hunter: act.leap(0.063, 0.025) }),
          play.beat(2.6, { rider: act.guard(-0.065, 0.007), hunter: act.pull(0.29, 0.06) }),
          play.beat(2.65, { rider: act.hit(-0.065, 0.007), hunter: act.strike(0.063, 0.025) }),
          play.beat(2.55, { rider: act.kneel(-0.15, 0.018), hunter: act.cast(0.063, 0.025) }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('A closing ridge catches a sword sleeve'),
  ],
};

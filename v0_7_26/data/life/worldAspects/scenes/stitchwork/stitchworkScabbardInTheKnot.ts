import type { WorldScene } from '../../../../../types/worldScene';
import { stitchworkScabbardInTheKnotArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'A sword comes out of the wrong side of a knot',
  { roles: ['rider', 'weaver'], equipment: 'rider' },
  stitchworkScabbardInTheKnotArt,
);
const opening = [
  play.beat(2.85, { rider: act.walk(-0.15, 0.018), weaver: act.walk(0.16, 0.032) }),
  play.beat(2.55, { rider: act.lift(-0.065, 0.007), weaver: act.kneel(0.063, 0.025) }),
  play.beat(2.45, { rider: act.strike(-0.065, 0.007), weaver: act.cast(0.063, 0.025) }),
];
const closing = [
  play.beat(2.6, { rider: act.handoff(-0.065, 0.007), weaver: act.lift(0.063, 0.025) }),
  play.beat(2.7, { rider: act.bow(-0.15, 0.018), weaver: act.guard(0.16, 0.032) }),
  play.beat(2.95, { rider: act.walk(-0.29, 0.05), weaver: act.walk(0.29, 0.06) }),
];

export const stitchworkScabbardInTheKnotScene: WorldScene = {
  id: 'stitchwork-scabbard-in-the-knot',
  inputs: {
    site: play.site,
    participants: { rider: resident, weaver: resident },
    features: {
      landmark: (feature) =>
        ['slateShelf'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.sword, callings.scribe], 1.35),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(2.7, { rider: act.hit(-0.15, 0.018), weaver: act.point(0.16, 0.032) }),
          play.beat(2.6, { rider: act.pull(-0.065, 0.007), weaver: act.gather(0.063, 0.025) }),
          play.beat(2.65, { rider: act.hit(-0.15, 0.018), weaver: act.cast(0.16, 0.032) }),
          play.beat(2.55, { rider: act.gather(-0.065, 0.007), weaver: act.pull(0.063, 0.025) }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(2.7, { rider: act.guard(-0.15, 0.018), weaver: act.hit(0.29, 0.06) }),
          play.beat(2.6, { rider: act.strike(-0.065, 0.007), weaver: act.pull(0.063, 0.025) }),
          play.beat(2.65, { rider: act.guard(-0.15, 0.018), weaver: act.lift(0.063, 0.025) }),
          play.beat(2.55, { rider: act.cast(-0.15, 0.018), weaver: act.handoff(0.063, 0.025) }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2.7, { rider: act.yield(-0.065, 0.007), weaver: act.cast(0.16, 0.032) }),
          play.beat(2.6, { rider: act.guard(-0.065, 0.007), weaver: act.leap(0.063, 0.025) }),
          play.beat(2.65, { rider: act.pull(-0.065, 0.007), weaver: act.land(0.063, 0.025) }),
          play.beat(2.55, { rider: act.lift(-0.065, 0.007), weaver: act.brace(0.063, 0.025) }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('A sword comes out of the wrong side of a knot'),
  ],
};

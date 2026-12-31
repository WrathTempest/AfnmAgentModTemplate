import type { WorldScene } from '../../../../../types/worldScene';
import { temperingEchoInTheFoldArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'The iron fold returns the next sword stroke',
  { roles: ['rider', 'sage'], equipment: 'rider' },
  temperingEchoInTheFoldArt,
);
const opening = [
  play.beat(2.85, { rider: act.walk(-0.15, 0.018), sage: act.walk(0.16, 0.032) }),
  play.beat(2.55, { rider: act.lift(-0.065, 0.007), sage: act.kneel(0.063, 0.025) }),
  play.beat(2.45, { rider: act.strike(-0.065, 0.007), sage: act.point(0.16, 0.032) }),
];
const closing = [
  play.beat(2.6, { rider: act.bow(-0.15, 0.018), sage: act.gather(0.063, 0.025) }),
  play.beat(2.7, { rider: act.handoff(-0.065, 0.007), sage: act.lift(0.16, 0.032) }),
  play.beat(2.95, { rider: act.walk(-0.29, 0.05), sage: act.walk(0.29, 0.06) }),
];

export const temperingEchoInTheFoldScene: WorldScene = {
  id: 'tempering-echo-in-the-fold',
  inputs: {
    site: play.site,
    participants: { rider: resident, sage: resident },
    features: {
      landmark: (feature) =>
        ['temperingIron'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.sword, callings.seeker], 1.35),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(2.7, { rider: act.hit(-0.15, 0.018), sage: act.guard(0.063, 0.025) }),
          play.beat(2.6, { rider: act.guard(-0.065, 0.007), sage: act.cast(0.063, 0.025) }),
          play.beat(2.65, { rider: act.hit(-0.15, 0.018), sage: act.lift(0.16, 0.032) }),
          play.beat(2.55, { rider: act.strike(-0.065, 0.007), sage: act.lift(0.16, 0.032) }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(2.7, { rider: act.guard(-0.15, 0.018), sage: act.hit(0.29, 0.06) }),
          play.beat(2.6, { rider: act.strike(-0.065, 0.007), sage: act.brace(0.063, 0.025) }),
          play.beat(2.65, { rider: act.guard(-0.065, 0.007), sage: act.kneel(0.063, 0.025) }),
          play.beat(2.55, { rider: act.cast(-0.065, 0.007), sage: act.brace(0.063, 0.025) }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2.7, { rider: act.yield(-0.15, 0.018), sage: act.pull(0.063, 0.025) }),
          play.beat(2.6, { rider: act.leap(0.063, 0.025), sage: act.cast(0.16, 0.032) }),
          play.beat(2.65, { rider: act.land(-0.15, 0.018), sage: act.hit(0.29, 0.06) }),
          play.beat(2.55, { rider: act.guard(-0.15, 0.018), sage: act.cast(0.16, 0.032) }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('The iron fold returns the next sword stroke'),
  ],
};

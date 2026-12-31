import type { WorldScene } from '../../../../../types/worldScene';
import { westFallingStarArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'A sword rider splits a falling star',
  { roles: ['rider', 'invoker'], equipment: 'rider' },
  westFallingStarArt,
);
const opening = [
  play.beat(2.3, { rider: act.walk(-0.15, 0.018), invoker: act.walk(0.29, 0.06) }),
  play.beat(2.3, { rider: act.point(-0.065, 0.007), invoker: act.lift(0.29, 0.06) }),
  play.beat(2.4, { rider: act.fly(0.063, 0.025), invoker: act.brace(0.29, 0.06) }),
];
const closing = [
  play.beat(2.8, { rider: act.lift(0.29, 0.06), invoker: act.brace(0.29, 0.06) }),
  play.beat(2.7, { rider: act.fly(0.063, 0.025), invoker: act.gather(0.29, 0.06) }),
  play.beat(2.8, { rider: act.land(-0.15, 0.018), invoker: act.handoff(0.16, 0.032) }),
  play.beat(2.2, { rider: act.handoff(-0.065, 0.007), invoker: act.lift(0.16, 0.032) }),
];

export const westFallingStarScene: WorldScene = {
  id: 'west-falling-star',
  inputs: {
    site: play.site,
    participants: { rider: resident, invoker: resident },
    features: {
      landmark: (feature) =>
        ['skyChasm'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.sword, callings.warden], 2),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(2.8, { rider: act.strike(0.063, 0.025), invoker: act.hit(0.16, 0.032) }),
          play.beat(2.6, { rider: act.fly(0.16, 0.032), invoker: act.pull(0.16, 0.032) }),
          play.beat(2.7, { rider: act.fly(0.3, -0.23), invoker: act.lift(0.16, 0.032) }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(2.8, { rider: act.guard(0.063, 0.025), invoker: act.hit(0.16, 0.032) }),
          play.beat(2.6, { rider: act.fly(0.16, 0.032), invoker: act.pull(0.16, 0.032) }),
          play.beat(2.7, { rider: act.fly(0.47, -0.055), invoker: act.kneel(0.16, 0.032) }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2.8, { rider: act.cast(0.063, 0.025), invoker: act.hit(0.16, 0.032) }),
          play.beat(2.6, { rider: act.fly(0.16, 0.032), invoker: act.pull(0.16, 0.032) }),
          play.beat(2.7, { rider: act.fly(0.32, 0.23), invoker: act.cast(0.16, 0.032) }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('A sword rider splits a falling star'),
  ],
};

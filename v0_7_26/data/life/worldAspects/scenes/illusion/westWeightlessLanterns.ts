import type { WorldScene } from '../../../../../types/worldScene';
import { westWeightlessLanternsArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'Only one lantern casts a shadow',
  { roles: ['invoker', 'scout'], equipment: 'invoker' },
  westWeightlessLanternsArt,
);
const opening = [
  play.beat(2.3, { invoker: act.walk(-0.065, 0.007), scout: act.walk(0.29, 0.06) }),
  play.beat(2.7, { invoker: act.lift(-0.065, 0.007), scout: act.gather(0.29, 0.06) }),
  play.beat(2.9, { invoker: act.hit(-0.15, 0.018), scout: act.point(0.29, 0.06) }),
  play.beat(2.8, { invoker: act.walk(0, -0.28), scout: act.walk(0, 0) }),
];
const closing = [
  play.beat(2.8, { invoker: act.walk(0, 0), scout: act.kneel(0.16, 0.032) }),
  play.beat(3, { invoker: act.lift(0, 0), scout: act.guard(0.16, 0.032) }),
  play.beat(2.7, { invoker: act.gather(-0.15, 0.018), scout: act.handoff(0.29, 0.06) }),
];

export const westWeightlessLanternsScene: WorldScene = {
  id: 'west-weightless-lanterns',
  inputs: {
    site: play.site,
    participants: { invoker: resident, scout: resident },
    features: {
      landmark: (feature) =>
        ['crystal', 'mirror'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.seeker, callings.courier], 1.35),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(2.4, { invoker: act.guard(0, -0.28), scout: act.strike(-0.065, 0.007) }),
          play.beat(2.9, { invoker: act.walk(0.29, 0.06), scout: act.leap(0, -0.28) }),
          play.beat(2.7, { invoker: act.point(0.29, 0.06), scout: act.strike(0.063, 0.025) }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(2.4, { invoker: act.guard(0, -0.28), scout: act.strike(0.063, 0.025) }),
          play.beat(2.9, { invoker: act.walk(0.29, 0.06), scout: act.leap(0, -0.28) }),
          play.beat(2.7, { invoker: act.point(0.29, 0.06), scout: act.strike(0, 0) }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2.4, { invoker: act.guard(0, -0.28), scout: act.strike(0, 0) }),
          play.beat(2.9, { invoker: act.walk(0.29, 0.06), scout: act.leap(0, -0.28) }),
          play.beat(2.7, { invoker: act.point(0.29, 0.06), scout: act.strike(-0.065, 0.007) }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('Only one lantern casts a shadow'),
  ],
};

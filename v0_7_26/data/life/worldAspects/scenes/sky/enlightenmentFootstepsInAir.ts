import type { WorldScene } from '../../../../../types/worldScene';
import { enlightenmentFootstepsInAirArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'A novice follows three footprints into the sky',
  { roles: ['elder', 'scout'], equipment: 'elder' },
  enlightenmentFootstepsInAirArt,
);
const opening = [
  play.beat(2.85, { elder: act.walk(-0.15, 0.018), scout: act.walk(0.16, 0.032) }),
  play.beat(2.55, { elder: act.point(-0.065, 0.007), scout: act.bow(0.063, 0.025) }),
  play.beat(2.45, { elder: act.cast(-0.065, 0.007), scout: act.kneel(0.063, 0.025) }),
];
const closing = [
  play.beat(2.6, { elder: act.land(-0.15, 0.018), scout: act.land(0.16, 0.032) }),
  play.beat(2.7, { elder: act.bow(-0.065, 0.007), scout: act.lift(0.063, 0.025) }),
  play.beat(2.95, { elder: act.walk(-0.29, 0.05), scout: act.walk(0.29, 0.06) }),
];

export const enlightenmentFootstepsInAirScene: WorldScene = {
  id: 'enlightenment-footsteps-in-air',
  inputs: {
    site: play.site,
    participants: { elder: resident, scout: resident },
    features: {
      landmark: (feature) =>
        ['skyChasm'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.seeker, callings.sword], 1.35),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(2.7, { elder: act.fly(0.063, 0.025), scout: act.leap(0.16, 0.032) }),
          play.beat(2.6, { elder: act.fly(0.16, 0.032), scout: act.fly(0.063, 0.025) }),
          play.beat(2.65, { elder: act.fly(0.063, 0.025), scout: act.hit(0.29, 0.06) }),
          play.beat(2.55, { elder: act.pull(-0.15, 0.018), scout: act.leap(0.063, 0.025) }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(2.7, { elder: act.fly(0.3, -0.23), scout: act.hit(0.29, 0.06) }),
          play.beat(2.6, { elder: act.land(0.063, 0.025), scout: act.leap(0.16, 0.032) }),
          play.beat(2.65, { elder: act.fly(0.3, -0.23), scout: act.fly(0.063, 0.025) }),
          play.beat(2.55, { elder: act.land(-0.15, 0.018), scout: act.fly(0.16, 0.032) }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2.7, { elder: act.leap(0.063, 0.025), scout: act.guard(0.16, 0.032) }),
          play.beat(2.6, { elder: act.fly(0.3, -0.23), scout: act.leap(0.063, 0.025) }),
          play.beat(2.65, { elder: act.fly(0.16, 0.032), scout: act.hit(0.063, 0.025) }),
          play.beat(2.55, { elder: act.cast(-0.065, 0.007), scout: act.fly(0.063, 0.025) }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('A novice follows three footprints into the sky'),
  ],
};

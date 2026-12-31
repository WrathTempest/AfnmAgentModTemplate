import type { WorldScene } from '../../../../../types/worldScene';
import { temperingCauldronRunawayArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'A cauldron sprouts legs over the annealing seam',
  { roles: ['forgemaster', 'scout'], equipment: 'forgemaster' },
  temperingCauldronRunawayArt,
);
const opening = [
  play.beat(2.85, { forgemaster: act.walk(-0.15, 0.018), scout: act.walk(0.16, 0.032) }),
  play.beat(2.55, { forgemaster: act.kneel(-0.065, 0.007), scout: act.search(0.16, 0.032) }),
  play.beat(2.45, { forgemaster: act.cast(-0.065, 0.007), scout: act.lift(0.063, 0.025) }),
];
const closing = [
  play.beat(2.6, { forgemaster: act.lift(-0.065, 0.007), scout: act.handoff(0.063, 0.025) }),
  play.beat(2.7, { forgemaster: act.bow(-0.15, 0.018), scout: act.lift(0.16, 0.032) }),
  play.beat(2.95, { forgemaster: act.walk(-0.29, 0.05), scout: act.walk(0.29, 0.06) }),
];

export const temperingCauldronRunawayScene: WorldScene = {
  id: 'tempering-cauldron-runaway',
  inputs: {
    site: play.site,
    participants: { forgemaster: resident, scout: resident },
    location: (location) => ['temperingSeam'].some((tag) => location.tags.has(tag)),
    weight: encounterWeight([callings.healer, callings.smith], 1.35),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(2.7, { forgemaster: act.hit(-0.15, 0.018), scout: act.run(0.29, 0.06) }),
          play.beat(2.6, { forgemaster: act.run(0.29, 0.06), scout: act.pull(0.063, 0.025) }),
          play.beat(2.65, { forgemaster: act.pull(-0.15, 0.018), scout: act.leap(0.063, 0.025) }),
          play.beat(2.55, {
            forgemaster: act.gather(-0.065, 0.007),
            scout: act.guard(0.16, 0.032),
          }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(2.7, { forgemaster: act.guard(-0.15, 0.018), scout: act.leap(0.063, 0.025) }),
          play.beat(2.6, { forgemaster: act.leap(0.3, -0.23), scout: act.guard(0.063, 0.025) }),
          play.beat(2.65, { forgemaster: act.land(-0.15, 0.018), scout: act.pull(0.16, 0.032) }),
          play.beat(2.55, {
            forgemaster: act.guard(-0.065, 0.007),
            scout: act.gather(0.16, 0.032),
          }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2.7, { forgemaster: act.yield(-0.15, 0.018), scout: act.cast(0.063, 0.025) }),
          play.beat(2.6, { forgemaster: act.cast(-0.065, 0.007), scout: act.strike(0.063, 0.025) }),
          play.beat(2.65, { forgemaster: act.hit(-0.15, 0.018), scout: act.brace(0.16, 0.032) }),
          play.beat(2.55, { forgemaster: act.kneel(-0.15, 0.018), scout: act.cast(0.063, 0.025) }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('A cauldron sprouts legs over the annealing seam'),
  ],
};

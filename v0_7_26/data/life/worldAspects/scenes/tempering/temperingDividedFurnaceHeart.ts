import type { WorldScene } from '../../../../../types/worldScene';
import { temperingDividedFurnaceHeartArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'The furnace heart splits between two hands',
  { roles: ['invoker', 'forgemaster'], equipment: 'invoker' },
  temperingDividedFurnaceHeartArt,
);
const opening = [
  play.beat(2.85, { invoker: act.walk(-0.15, 0.018), forgemaster: act.walk(0.16, 0.032) }),
  play.beat(2.55, { invoker: act.kneel(-0.065, 0.007), forgemaster: act.gather(0.063, 0.025) }),
  play.beat(2.45, { invoker: act.pull(-0.065, 0.007), forgemaster: act.lift(0.063, 0.025) }),
];
const closing = [
  play.beat(2.6, { invoker: act.bow(-0.15, 0.018), forgemaster: act.cast(0.16, 0.032) }),
  play.beat(2.7, { invoker: act.lift(-0.065, 0.007), forgemaster: act.bow(0.063, 0.025) }),
  play.beat(2.95, { invoker: act.walk(-0.29, 0.05), forgemaster: act.walk(0.29, 0.06) }),
];

export const temperingDividedFurnaceHeartScene: WorldScene = {
  id: 'tempering-divided-furnace-heart',
  inputs: {
    gathering: { range: 10 },
    site: play.site,
    participants: { invoker: resident, forgemaster: resident },
    location: (location) => ['temperingSeam'].some((tag) => location.tags.has(tag)),
    weight: encounterWeight([callings.smith, callings.seeker], 1.35),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(2.7, { invoker: act.hit(-0.15, 0.018), forgemaster: act.hit(0.29, 0.06) }),
          play.beat(2.6, { invoker: act.cast(-0.065, 0.007), forgemaster: act.pull(0.16, 0.032) }),
          play.beat(2.65, { invoker: act.brace(-0.15, 0.018), forgemaster: act.lift(0.16, 0.032) }),
          play.beat(2.55, {
            invoker: act.handoff(-0.065, 0.007),
            forgemaster: act.gather(0.063, 0.025),
          }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(2.7, { invoker: act.guard(-0.15, 0.018), forgemaster: act.yield(0.29, 0.06) }),
          play.beat(2.6, { invoker: act.leap(0.3, -0.23), forgemaster: act.lift(0.063, 0.025) }),
          play.beat(2.65, { invoker: act.land(-0.15, 0.018), forgemaster: act.guard(0.16, 0.032) }),
          play.beat(2.55, {
            invoker: act.pull(-0.065, 0.007),
            forgemaster: act.handoff(0.063, 0.025),
          }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2.7, { invoker: act.hit(-0.29, 0.05), forgemaster: act.guard(0.063, 0.025) }),
          play.beat(2.6, {
            invoker: act.pull(-0.15, 0.018),
            forgemaster: act.strike(0.063, 0.025),
          }),
          play.beat(2.65, { invoker: act.cast(-0.065, 0.007), forgemaster: act.hit(0.29, 0.06) }),
          play.beat(2.55, { invoker: act.lift(-0.15, 0.018), forgemaster: act.cast(0.063, 0.025) }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('The furnace heart splits between two hands'),
  ],
};

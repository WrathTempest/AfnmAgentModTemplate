import type { WorldScene } from '../../../../../types/worldScene';
import { westBreathBeneathTheRiverArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'An air shell holds under the current',
  { roles: ['invoker', 'scout'], equipment: 'invoker' },
  westBreathBeneathTheRiverArt,
);
const opening = [
  play.beat(2.9, { invoker: act.walk(-0.15, 0.018), scout: act.walk(0.16, 0.032) }),
  play.beat(2.8, { invoker: act.lift(-0.15, 0.018), scout: act.kneel(0.16, 0.032) }),
  play.beat(2.9, { invoker: act.cast(-0.15, 0.018), scout: act.leap(0.063, 0.025) }),
  play.beat(2.7, { invoker: act.pull(-0.15, 0.018), scout: act.gather(0.063, 0.025) }),
];
const closing = [
  play.beat(2.8, { invoker: act.cast(-0.065, 0.007), scout: act.pull(0.063, 0.025) }),
  play.beat(3, { invoker: act.gather(-0.15, 0.018), scout: act.leap(0.16, 0.032) }),
  play.beat(2.7, { invoker: act.kneel(-0.15, 0.018), scout: act.lift(0.16, 0.032) }),
  play.beat(2.7, { invoker: act.bow(-0.15, 0.018), scout: act.handoff(0.16, 0.032) }),
];

export const westBreathBeneathTheRiverScene: WorldScene = {
  id: 'west-breath-beneath-the-river',
  inputs: {
    shoreline: true,
    site: play.site,
    participants: { invoker: resident, scout: resident },
    location: (location) => !location.tags.has('road'),
    features: {
      landmark: (feature) =>
        ['river', 'lake'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag) &&
        feature.tags.has('bank'),
    },
    weight: encounterWeight([callings.seeker, callings.healer], 1.35),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(2.8, { invoker: act.hit(-0.29, 0.05), scout: act.guard(0.063, 0.025) }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(2.8, { invoker: act.brace(-0.15, 0.018), scout: act.hit(0.063, 0.025) }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2.8, { invoker: act.guard(-0.15, 0.018), scout: act.gather(0.063, 0.025) }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('An air shell holds under the current'),
  ],
};

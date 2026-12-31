import type { WorldScene } from '../../../../../types/worldScene';
import { westSmokeInThePrismArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'The incense cloud freezes inside a crystal',
  { roles: ['invoker', 'scout'], equipment: 'invoker' },
  westSmokeInThePrismArt,
);
const opening = [
  play.beat(2.7, { invoker: act.walk(-0.15, 0.018), scout: act.walk(0.29, 0.06) }),
  play.beat(2.7, { invoker: act.kneel(-0.065, 0.007), scout: act.lift(0.16, 0.032) }),
  play.beat(2.8, { invoker: act.cast(-0.065, 0.007), scout: act.guard(0.16, 0.032) }),
  play.beat(2.8, { invoker: act.hit(-0.29, 0.05), scout: act.hit(0.29, 0.06) }),
];
const closing = [
  play.beat(2.9, { invoker: act.pull(-0.15, 0.018), scout: act.handoff(0.063, 0.025) }),
  play.beat(2.7, { invoker: act.gather(-0.065, 0.007), scout: act.lift(0.16, 0.032) }),
  play.beat(3, { invoker: act.bow(-0.15, 0.018), scout: act.walk(0.16, 0.032) }),
];

export const westSmokeInThePrismScene: WorldScene = {
  id: 'west-smoke-in-the-prism',
  inputs: {
    site: play.site,
    participants: { invoker: resident, scout: resident },
    location: (location) => !location.tags.has('road'),
    features: {
      landmark: (feature) =>
        ['crystal'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.healer, callings.seeker], 1.35),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(2.7, { invoker: act.guard(-0.15, 0.018), scout: act.bow(0.16, 0.032) }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(2.7, { invoker: act.brace(-0.15, 0.018), scout: act.cast(0.063, 0.025) }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2.7, { invoker: act.cast(-0.15, 0.018), scout: act.guard(0.16, 0.032) }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('The incense cloud freezes inside a crystal'),
  ],
};

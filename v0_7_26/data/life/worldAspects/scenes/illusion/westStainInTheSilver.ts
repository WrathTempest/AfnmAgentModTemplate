import type { WorldScene } from '../../../../../types/worldScene';
import { westStainInTheSilverArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'A brush lifts a moving curse off the glass',
  { roles: ['calligrapher', 'invoker'], equipment: 'calligrapher' },
  westStainInTheSilverArt,
);
const opening = [
  play.beat(2.9, { calligrapher: act.walk(-0.15, 0.018), invoker: act.walk(0.29, 0.06) }),
  play.beat(2.6, { calligrapher: act.kneel(-0.065, 0.007), invoker: act.guard(0.16, 0.032) }),
  play.beat(2.8, { calligrapher: act.hit(-0.15, 0.018), invoker: act.point(0.16, 0.032) }),
  play.beat(2.8, { calligrapher: act.cast(-0.065, 0.007), invoker: act.brace(0.16, 0.032) }),
];
const closing = [
  play.beat(2.9, { calligrapher: act.lift(-0.15, 0.018), invoker: act.cast(0.16, 0.032) }),
  play.beat(2.8, { calligrapher: act.gather(-0.065, 0.007), invoker: act.lift(0.063, 0.025) }),
  play.beat(2.9, { calligrapher: act.handoff(-0.15, 0.018), invoker: act.bow(0.16, 0.032) }),
  play.beat(2.7, { calligrapher: act.walk(-0.15, 0.018), invoker: act.lift(0.16, 0.032) }),
];

export const westStainInTheSilverScene: WorldScene = {
  id: 'west-stain-in-the-silver',
  inputs: {
    site: play.site,
    participants: { calligrapher: resident, invoker: resident },
    location: (location) => !location.tags.has('road'),
    features: {
      landmark: (feature) =>
        ['mirror'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.scribe, callings.healer], 1.35),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(2.8, { calligrapher: act.pull(-0.15, 0.018), invoker: act.leap(0.063, 0.025) }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(2.8, {
            calligrapher: act.guard(-0.15, 0.018),
            invoker: act.kneel(0.063, 0.025),
          }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2.8, { calligrapher: act.pull(-0.15, 0.018), invoker: act.guard(0.29, 0.06) }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('A brush lifts a moving curse off the glass'),
  ],
};

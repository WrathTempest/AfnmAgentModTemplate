import type { WorldScene } from '../../../../../types/worldScene';
import { westRainWritesBackArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'The river finishes the disciple’s character',
  { roles: ['calligrapher', 'sage'], equipment: 'calligrapher' },
  westRainWritesBackArt,
);
const opening = [
  play.beat(3, { calligrapher: act.walk(-0.15, 0.018), sage: act.walk(0.29, 0.06) }),
  play.beat(2.8, { calligrapher: act.lift(-0.065, 0.007), sage: act.kneel(0.29, 0.06) }),
  play.beat(2.9, { calligrapher: act.cast(-0.065, 0.007), sage: act.guard(0.29, 0.06) }),
  play.beat(2.7, { calligrapher: act.point(-0.15, 0.018), sage: act.hit(0.16, 0.032) }),
];
const closing = [
  play.beat(2.6, { calligrapher: act.lift(-0.065, 0.007), sage: act.cast(0.16, 0.032) }),
  play.beat(2.9, { calligrapher: act.gather(-0.065, 0.007), sage: act.bow(0.16, 0.032) }),
  play.beat(2.8, { calligrapher: act.bow(-0.15, 0.018), sage: act.lift(0.16, 0.032) }),
];

export const westRainWritesBackScene: WorldScene = {
  id: 'west-rain-writes-back',
  inputs: {
    shoreline: true,
    site: play.site,
    participants: { calligrapher: resident, sage: resident },
    location: (location) => !location.tags.has('road'),
    features: {
      landmark: (feature) =>
        ['river', 'lake'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag) &&
        feature.tags.has('bank'),
    },
    weight: encounterWeight([callings.scribe, callings.seeker], 1.35),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(3, { calligrapher: act.kneel(-0.15, 0.018), sage: act.point(0.16, 0.032) }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(3, { calligrapher: act.brace(-0.15, 0.018), sage: act.leap(0.29, 0.06) }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(3, { calligrapher: act.guard(-0.15, 0.018), sage: act.cast(0.16, 0.032) }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('The river finishes the disciple’s character'),
  ],
};

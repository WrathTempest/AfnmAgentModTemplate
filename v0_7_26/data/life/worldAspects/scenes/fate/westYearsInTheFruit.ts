import type { WorldScene } from '../../../../../types/worldScene';
import { westYearsInTheFruitArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'The fruit ages before the harvest blade reaches it',
  { roles: ['elder', 'calligrapher'], equipment: 'elder' },
  westYearsInTheFruitArt,
);
const opening = [
  play.beat(2.7, { elder: act.walk(-0.15, 0.018), calligrapher: act.walk(0.16, 0.032) }),
  play.beat(3, { elder: act.gather(-0.065, 0.007), calligrapher: act.point(0.16, 0.032) }),
  play.beat(2.7, { elder: act.hit(-0.15, 0.018), calligrapher: act.guard(0.16, 0.032) }),
  play.beat(2.8, { elder: act.kneel(-0.065, 0.007), calligrapher: act.gather(0.063, 0.025) }),
];
const closing = [
  play.beat(2.8, { elder: act.cast(-0.15, 0.018), calligrapher: act.lift(0.16, 0.032) }),
  play.beat(3.1, { elder: act.gather(-0.065, 0.007), calligrapher: act.handoff(0.063, 0.025) }),
  play.beat(2.8, { elder: act.bow(-0.15, 0.018), calligrapher: act.lift(0.16, 0.032) }),
  play.beat(2.6, { elder: act.walk(-0.15, 0.018), calligrapher: act.bow(0.16, 0.032) }),
];

export const westYearsInTheFruitScene: WorldScene = {
  id: 'west-years-in-the-fruit',
  inputs: {
    site: play.site,
    participants: { elder: resident, calligrapher: resident },
    location: (location) => !location.tags.has('road'),
    features: {
      landmark: (feature) =>
        ['fateThorn'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.healer, callings.seeker], 1.35),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(2.7, { elder: act.lift(-0.15, 0.018), calligrapher: act.hit(0.16, 0.032) }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(2.7, { elder: act.guard(-0.15, 0.018), calligrapher: act.bow(0.063, 0.025) }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2.7, { elder: act.pull(-0.15, 0.018), calligrapher: act.brace(0.16, 0.032) }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('The fruit ages before the harvest blade reaches it'),
  ],
};

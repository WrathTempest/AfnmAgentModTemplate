import type { WorldScene } from '../../../../../types/worldScene';
import { windTakesTheInkArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'The wind writes back',
  { roles: ['calligrapher', 'scout', 'sage'], equipment: 'calligrapher' },
  windTakesTheInkArt,
);
const opening = [
  play.beat(2.6, {
    calligrapher: act.walk(-0.15, 0.13),
    scout: act.walk(0.15, 0.15),
    sage: act.walk(-0.15, -0.14),
  }),
  play.beat(2.4, {
    calligrapher: act.gather(-0.034, 0.009),
    scout: act.brace(0.074, -0.024),
    sage: act.kneel(-0.17, 0.015),
  }),
  play.beat(2.6, {
    calligrapher: act.cast(-0.034, 0.009),
    scout: act.run(0.17, 0.015),
    sage: act.guard(-0.17, 0.015),
  }),
];
const closing = [
  play.beat(2.5, {
    calligrapher: act.gather(-0.074, 0.024),
    scout: act.pull(0.15, 0.15),
    sage: act.bow(-0.15, -0.14),
  }),
  play.beat(2.4, {
    calligrapher: act.walk(-0.15, 0.13),
    scout: act.walk(0.15, 0.15),
    sage: act.walk(-0.17, 0.015),
  }),
];

export const windTakesTheInkScene: WorldScene = {
  id: 'cultivation-wind-takes-the-ink',
  inputs: {
    site: play.site,
    participants: { calligrapher: resident, scout: resident, sage: resident },
    features: {
      landmark: (feature) =>
        ['windWell'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.scribe, callings.seeker], 1.35),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(2.2, {
            calligrapher: act.hit(-0.17, 0.015),
            scout: act.pull(0.074, -0.024),
            sage: act.guard(-0.074, 0.024),
          }),
          play.beat(2.8, {
            calligrapher: act.run(-0.074, 0.024),
            scout: act.fly(0.16, -0.14),
            sage: act.cast(-0.17, 0.015),
          }),
          play.beat(2.5, {
            calligrapher: act.gather(-0.074, 0.024),
            scout: act.fly(0.17, 0.015),
            sage: act.kneel(-0.034, 0.009),
          }),
          play.beat(2.5, {
            calligrapher: act.lift(-0.034, 0.009),
            scout: act.land(0.15, 0.15),
            sage: act.cast(0.074, -0.024),
          }),
          play.beat(2.5, {
            calligrapher: act.handoff(0.035, -0.011),
            scout: act.gather(0.074, -0.024),
            sage: act.guard(-0.15, -0.14),
          }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(
            2.2,
            {
              calligrapher: act.hit(-0.15, 0.13),
              scout: act.guard(0.074, -0.024),
              sage: act.cast(-0.17, 0.015),
            },
            { kind: 'burst', from: 'sage', to: 'calligrapher' },
          ),
          play.beat(2.8, {
            calligrapher: act.gather(-0.074, 0.024),
            scout: act.fly(0.16, -0.14),
            sage: act.guard(-0.034, 0.009),
          }),
          play.beat(2.5, {
            calligrapher: act.gather(-0.074, 0.024),
            scout: act.fly(0.17, 0.015),
            sage: act.kneel(-0.034, 0.009),
          }),
          play.beat(2.5, {
            calligrapher: act.cast(-0.034, 0.009),
            scout: act.land(0.17, 0.015),
            sage: act.gather(0.074, -0.024),
          }),
          play.beat(2.5, {
            calligrapher: act.gather(-0.034, 0.009),
            scout: act.handoff(0.074, -0.024),
            sage: act.guard(-0.15, -0.14),
          }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(
            2.2,
            {
              calligrapher: act.guard(-0.034, 0.009),
              scout: act.hit(0.17, 0.015),
              sage: act.cast(-0.17, 0.015),
            },
            { kind: 'burst', from: 'sage', to: 'scout' },
          ),
          play.beat(2.8, {
            calligrapher: act.fly(-0.17, 0.015),
            scout: act.walk(0.15, 0.15),
            sage: act.gather(-0.034, 0.009),
          }),
          play.beat(2.5, {
            calligrapher: act.fly(-0.074, 0.024),
            scout: act.pull(0.074, -0.024),
            sage: act.guard(-0.15, -0.14),
          }),
          play.beat(2.5, {
            calligrapher: act.land(-0.034, 0.009),
            scout: act.gather(0.035, -0.011),
            sage: act.cast(0.074, -0.024),
          }),
          play.beat(2.5, {
            calligrapher: act.handoff(-0.034, 0.009),
            scout: act.pull(0.074, -0.024),
            sage: act.handoff(0.035, -0.011),
          }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('The wind writes back'),
  ],
};

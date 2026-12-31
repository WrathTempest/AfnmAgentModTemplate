import type { WorldScene } from '../../../../../types/worldScene';
import { needleInTheGlacierArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'The glacier’s severed meridian',
  { roles: ['sage', 'weaver', 'scout'], equipment: 'sage' },
  needleInTheGlacierArt,
);
const opening = [
  play.beat(2.4, {
    sage: act.walk(-0.17, 0.015),
    weaver: act.walk(0.17, 0.015),
    scout: act.walk(-0.15, -0.14),
  }),
  play.beat(2.5, {
    sage: act.kneel(-0.074, 0.024),
    weaver: act.gather(0.074, -0.024),
    scout: act.guard(-0.15, -0.14),
  }),
  play.beat(2.6, {
    sage: act.cast(-0.074, 0.024),
    weaver: act.handoff(0.074, -0.024),
    scout: act.point(-0.15, -0.14),
  }),
];
const closing = [
  play.beat(2.5, {
    sage: act.bow(-0.074, 0.024),
    weaver: act.lift(0.074, -0.024),
    scout: act.gather(-0.034, 0.009),
  }),
  play.beat(2.4, {
    sage: act.walk(-0.17, 0.015),
    weaver: act.walk(0.17, 0.015),
    scout: act.walk(-0.15, -0.14),
  }),
];

export const needleInTheGlacierScene: WorldScene = {
  id: 'cultivation-needle-in-the-glacier',
  inputs: {
    site: play.site,
    participants: { sage: resident, weaver: resident, scout: resident },
    features: {
      landmark: (feature) =>
        ['crevasse'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.healer, callings.scribe], 1),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(
            2.1,
            {
              sage: act.hit(-0.17, 0.015),
              weaver: act.brace(0.074, -0.024),
              scout: act.cast(-0.15, -0.14),
            },
            { kind: 'burst', from: 'scout', to: 'sage' },
          ),
          play.beat(2.7, {
            sage: act.run(-0.15, 0.13),
            weaver: act.cast(0.074, -0.024),
            scout: act.kneel(-0.034, 0.009),
          }),
          play.beat(2.5, {
            sage: act.pull(-0.074, 0.024),
            weaver: act.brace(0.074, -0.024),
            scout: act.cast(-0.15, -0.14),
          }),
          play.beat(2.7, {
            sage: act.handoff(-0.034, 0.009),
            weaver: act.cast(0.035, -0.011),
            scout: act.guard(-0.15, -0.14),
          }),
          play.beat(2.5, {
            sage: act.lift(-0.074, 0.024),
            weaver: act.gather(0.074, -0.024),
            scout: act.handoff(-0.034, 0.009),
          }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(
            2.1,
            {
              sage: act.guard(-0.074, 0.024),
              weaver: act.hit(0.17, 0.015),
              scout: act.cast(-0.15, -0.14),
            },
            { kind: 'burst', from: 'scout', to: 'weaver' },
          ),
          play.beat(2.7, {
            sage: act.walk(-0.074, 0.024),
            weaver: act.pull(0.074, -0.024),
            scout: act.kneel(-0.034, 0.009),
          }),
          play.beat(2.5, {
            sage: act.cast(-0.074, 0.024),
            weaver: act.gather(0.074, -0.024),
            scout: act.guard(-0.15, -0.14),
          }),
          play.beat(2.7, {
            sage: act.handoff(-0.034, 0.009),
            weaver: act.cast(0.035, -0.011),
            scout: act.guard(-0.15, -0.14),
          }),
          play.beat(2.5, {
            sage: act.handoff(-0.074, 0.024),
            weaver: act.gather(0.074, -0.024),
            scout: act.lift(-0.034, 0.009),
          }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(
            2.1,
            {
              sage: act.hit(-0.15, 0.13),
              weaver: act.brace(0.074, -0.024),
              scout: act.cast(-0.15, -0.14),
            },
            { kind: 'burst', from: 'scout', to: 'sage' },
          ),
          play.beat(2.7, {
            sage: act.cast(-0.074, 0.024),
            weaver: act.run(0.17, 0.015),
            scout: act.pull(-0.034, 0.009),
          }),
          play.beat(2.5, {
            sage: act.gather(-0.074, 0.024),
            weaver: act.cast(0.074, -0.024),
            scout: act.guard(-0.15, -0.14),
          }),
          play.beat(2.7, {
            sage: act.handoff(-0.034, 0.009),
            weaver: act.cast(0.035, -0.011),
            scout: act.guard(-0.15, -0.14),
          }),
          play.beat(2.5, {
            sage: act.lift(-0.074, 0.024),
            weaver: act.handoff(0.074, -0.024),
            scout: act.gather(-0.034, 0.009),
          }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('The glacier’s severed meridian'),
  ],
};

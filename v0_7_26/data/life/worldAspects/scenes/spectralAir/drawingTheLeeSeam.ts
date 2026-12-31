import type { WorldScene } from '../../../../../types/worldScene';
import { drawingTheLeeSeamArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'A needle sews the wind to stone',
  { roles: ['weaver', 'calligrapher', 'scout'], equipment: 'weaver' },
  drawingTheLeeSeamArt,
);
const opening = [
  play.beat(2.4, {
    weaver: act.walk(-0.17, 0.015),
    calligrapher: act.walk(0.17, 0.015),
    scout: act.walk(-0.15, -0.14),
  }),
  play.beat(2.4, {
    weaver: act.gather(-0.074, 0.024),
    calligrapher: act.kneel(0.074, -0.024),
    scout: act.guard(-0.15, -0.14),
  }),
  play.beat(2.5, {
    weaver: act.cast(-0.074, 0.024),
    calligrapher: act.gather(0.074, -0.024),
    scout: act.point(-0.15, -0.14),
  }),
];
const closing = [
  play.beat(2.6, {
    weaver: act.handoff(-0.034, 0.009),
    calligrapher: act.gather(0.035, -0.011),
    scout: act.lift(-0.15, -0.14),
  }),
  play.beat(2.4, {
    weaver: act.lift(-0.074, 0.024),
    calligrapher: act.handoff(0.17, 0.015),
    scout: act.bow(-0.15, -0.14),
  }),
  play.beat(2.4, {
    weaver: act.walk(-0.17, 0.015),
    calligrapher: act.walk(0.17, 0.015),
    scout: act.walk(-0.15, -0.14),
  }),
];

export const drawingTheLeeSeamScene: WorldScene = {
  id: 'cultivation-drawing-the-lee-seam',
  inputs: {
    site: play.site,
    participants: { weaver: resident, calligrapher: resident, scout: resident },
    features: {
      landmark: (feature) =>
        ['windstone'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.scribe, callings.smith], 1),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(
            2.1,
            {
              weaver: act.hit(-0.17, 0.015),
              calligrapher: act.cast(0.074, -0.024),
              scout: act.guard(-0.15, -0.14),
            },
            { kind: 'burst', from: 'calligrapher', to: 'weaver' },
          ),
          play.beat(2.6, {
            weaver: act.run(-0.15, 0.13),
            calligrapher: act.pull(0.17, 0.015),
            scout: act.kneel(0.074, -0.024),
          }),
          play.beat(2.6, {
            weaver: act.gather(-0.074, 0.024),
            calligrapher: act.cast(-0.034, 0.009),
            scout: act.walk(0, -0.16),
          }),
          play.beat(2.4, {
            weaver: act.pull(-0.074, 0.024),
            calligrapher: act.guard(0.074, -0.024),
            scout: act.cast(-0.15, -0.14),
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
              weaver: act.guard(-0.074, 0.024),
              calligrapher: act.hit(0.17, 0.015),
              scout: act.cast(-0.15, -0.14),
            },
            { kind: 'burst', from: 'scout', to: 'calligrapher' },
          ),
          play.beat(2.6, {
            weaver: act.walk(-0.15, 0.13),
            calligrapher: act.gather(0.074, -0.024),
            scout: act.cast(-0.15, -0.14),
          }),
          play.beat(2.6, {
            weaver: act.cast(-0.074, 0.024),
            calligrapher: act.pull(0.17, 0.015),
            scout: act.kneel(-0.034, 0.009),
          }),
          play.beat(2.4, {
            weaver: act.brace(-0.074, 0.024),
            calligrapher: act.cast(0.074, -0.024),
            scout: act.pull(-0.15, -0.14),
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
              weaver: act.hit(-0.17, 0.015),
              calligrapher: act.brace(0.074, -0.024),
              scout: act.strike(-0.15, -0.14),
            },
            { kind: 'slash', from: 'scout', to: 'weaver' },
          ),
          play.beat(2.6, {
            weaver: act.gather(-0.074, 0.024),
            calligrapher: act.run(0.17, 0.015),
            scout: act.guard(0.074, -0.024),
          }),
          play.beat(2.6, {
            weaver: act.pull(-0.074, 0.024),
            calligrapher: act.gather(-0.034, 0.009),
            scout: act.cast(-0.15, -0.14),
          }),
          play.beat(2.4, {
            weaver: act.handoff(-0.074, 0.024),
            calligrapher: act.cast(0.074, -0.024),
            scout: act.kneel(-0.15, -0.14),
          }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('A needle sews the wind to stone'),
  ],
};

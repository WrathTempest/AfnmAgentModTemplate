import type { WorldScene } from '../../../../../types/worldScene';
import { ridgeCipherArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'The nunatak carries a buried cipher',
  { roles: ['calligrapher', 'elder', 'hunter'], equipment: 'calligrapher' },
  ridgeCipherArt,
);
const opening = [
  play.beat(2.4, {
    calligrapher: act.walk(-0.17, 0.015),
    elder: act.walk(0.17, 0.015),
    hunter: act.walk(-0.15, -0.14),
  }),
  play.beat(2.5, {
    calligrapher: act.gather(-0.074, 0.024),
    elder: act.kneel(0.074, -0.024),
    hunter: act.search(-0.15, -0.14),
  }),
  play.beat(2.5, {
    calligrapher: act.cast(-0.074, 0.024),
    elder: act.lift(0.074, -0.024),
    hunter: act.guard(-0.15, -0.14),
  }),
];
const closing = [
  play.beat(2.4, {
    calligrapher: act.walk(-0.17, 0.015),
    elder: act.walk(0.17, 0.015),
    hunter: act.walk(-0.15, -0.14),
  }),
];

export const ridgeCipherScene: WorldScene = {
  id: 'cultivation-ridge-cipher',
  inputs: {
    site: play.site,
    participants: { calligrapher: resident, elder: resident, hunter: resident },
    features: {
      landmark: (feature) =>
        ['nunatak'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.scribe, callings.seeker], 1),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(
            2,
            {
              calligrapher: act.hit(-0.17, 0.015),
              elder: act.brace(0.074, -0.024),
              hunter: act.cast(-0.15, -0.14),
            },
            { kind: 'burst', from: 'hunter', to: 'calligrapher' },
          ),
          play.beat(2.5, {
            calligrapher: act.run(-0.074, 0.024),
            elder: act.gather(0.074, -0.024),
            hunter: act.guard(-0.034, 0.009),
          }),
          play.beat(2.6, {
            calligrapher: act.cast(-0.034, 0.009),
            elder: act.guard(0.074, -0.024),
            hunter: act.pull(-0.15, -0.14),
          }),
          play.beat(2.6, {
            calligrapher: act.kneel(-0.074, 0.024),
            elder: act.handoff(0.074, -0.024),
            hunter: act.cast(-0.15, -0.14),
          }),
          play.beat(2.5, {
            calligrapher: act.lift(-0.074, 0.024),
            elder: act.handoff(0.074, -0.024),
            hunter: act.gather(-0.034, 0.009),
          }),
          play.beat(2.5, {
            calligrapher: act.bow(-0.074, 0.024),
            elder: act.gather(0.074, -0.024),
            hunter: act.lift(-0.034, 0.009),
          }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(
            2,
            {
              calligrapher: act.guard(-0.074, 0.024),
              elder: act.hit(0.17, 0.015),
              hunter: act.cast(-0.15, -0.14),
            },
            { kind: 'burst', from: 'hunter', to: 'elder' },
          ),
          play.beat(2.5, {
            calligrapher: act.gather(-0.074, 0.024),
            elder: act.run(0.074, -0.024),
            hunter: act.guard(-0.034, 0.009),
          }),
          play.beat(2.6, {
            calligrapher: act.cast(-0.034, 0.009),
            elder: act.guard(0.074, -0.024),
            hunter: act.pull(-0.15, -0.14),
          }),
          play.beat(2.6, {
            calligrapher: act.handoff(-0.074, 0.024),
            elder: act.gather(0.074, -0.024),
            hunter: act.cast(-0.15, -0.14),
          }),
          play.beat(2.5, {
            calligrapher: act.lift(-0.074, 0.024),
            elder: act.handoff(0.074, -0.024),
            hunter: act.gather(-0.034, 0.009),
          }),
          play.beat(2.5, {
            calligrapher: act.lift(-0.074, 0.024),
            elder: act.bow(0.074, -0.024),
            hunter: act.gather(-0.034, 0.009),
          }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(
            2,
            {
              calligrapher: act.hit(-0.17, 0.015),
              elder: act.cast(0.074, -0.024),
              hunter: act.guard(-0.15, -0.14),
            },
            { kind: 'burst', from: 'elder', to: 'calligrapher' },
          ),
          play.beat(2.5, {
            calligrapher: act.run(-0.034, 0.009),
            elder: act.gather(0.074, -0.024),
            hunter: act.search(-0.15, -0.14),
          }),
          play.beat(2.6, {
            calligrapher: act.cast(-0.074, 0.024),
            elder: act.guard(0.17, 0.015),
            hunter: act.kneel(0.074, -0.024),
          }),
          play.beat(2.6, {
            calligrapher: act.kneel(-0.074, 0.024),
            elder: act.handoff(0.074, -0.024),
            hunter: act.cast(-0.15, -0.14),
          }),
          play.beat(2.5, {
            calligrapher: act.lift(-0.074, 0.024),
            elder: act.handoff(0.074, -0.024),
            hunter: act.gather(-0.034, 0.009),
          }),
          play.beat(2.5, {
            calligrapher: act.bow(-0.074, 0.024),
            elder: act.lift(0.074, -0.024),
            hunter: act.handoff(-0.034, 0.009),
          }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('The nunatak carries a buried cipher'),
  ],
};

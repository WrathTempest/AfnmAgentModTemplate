import type { WorldScene } from '../../../../../types/worldScene';
import { arrowReturnsAroundTheFinArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'An arrow returns through the lee',
  { roles: ['hunter', 'scout', 'elder'], equipment: 'hunter' },
  arrowReturnsAroundTheFinArt,
);
const opening = [
  play.beat(2.3, {
    hunter: act.walk(-0.17, 0.015),
    scout: act.walk(0.17, 0.015),
    elder: act.walk(-0.15, -0.14),
  }),
  play.beat(2.4, {
    hunter: act.guard(-0.074, 0.024),
    scout: act.search(0.074, -0.024),
    elder: act.kneel(-0.15, -0.14),
  }),
];
const closing = [
  play.beat(2.4, {
    hunter: act.walk(-0.17, 0.015),
    scout: act.walk(0.17, 0.015),
    elder: act.walk(-0.15, -0.14),
  }),
];

export const arrowReturnsAroundTheFinScene: WorldScene = {
  id: 'cultivation-arrow-returns-around-the-fin',
  inputs: {
    gathering: { range: 10 },
    site: play.site,
    participants: { hunter: resident, scout: resident, elder: resident },
    features: {
      landmark: (feature) =>
        ['windstone'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.warden, callings.outlaw], 1),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(2.5, {
            hunter: act.cast(-0.074, 0.024),
            scout: act.guard(0.074, -0.024),
            elder: act.point(-0.034, 0.009),
          }),
          play.beat(2, {
            hunter: act.hit(-0.17, 0.015),
            scout: act.brace(0.074, -0.024),
            elder: act.cast(-0.034, 0.009),
          }),
          play.beat(2.6, {
            hunter: act.run(-0.15, 0.13),
            scout: act.guard(0.17, 0.015),
            elder: act.gather(-0.074, 0.024),
          }),
          play.beat(
            2.2,
            {
              hunter: act.strike(-0.074, 0.024),
              scout: act.hit(0.17, 0.015),
              elder: act.cast(0.074, -0.024),
            },
            { kind: 'slash', from: 'hunter', to: 'scout' },
          ),
          play.beat(
            2.5,
            {
              hunter: act.guard(-0.074, 0.024),
              scout: act.cast(0.074, -0.024),
              elder: act.hit(-0.15, -0.14),
            },
            { kind: 'burst', from: 'scout', to: 'elder' },
          ),
          play.beat(2.8, {
            hunter: act.kneel(-0.034, 0.009),
            scout: act.pull(0.035, -0.011),
            elder: act.guard(-0.15, -0.14),
          }),
          play.beat(2.4, {
            hunter: act.lift(-0.034, 0.009),
            scout: act.handoff(0.035, -0.011),
            elder: act.gather(0.074, -0.024),
          }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(2.5, {
            hunter: act.cast(-0.074, 0.024),
            scout: act.guard(0.074, -0.024),
            elder: act.point(-0.034, 0.009),
          }),
          play.beat(2, {
            hunter: act.guard(-0.074, 0.024),
            scout: act.hit(0.17, 0.015),
            elder: act.cast(-0.034, 0.009),
          }),
          play.beat(2.6, {
            hunter: act.run(-0.15, 0.13),
            scout: act.guard(0.17, 0.015),
            elder: act.gather(-0.074, 0.024),
          }),
          play.beat(
            2.2,
            {
              hunter: act.hit(-0.17, 0.015),
              scout: act.strike(0.074, -0.024),
              elder: act.guard(-0.034, 0.009),
            },
            { kind: 'slash', from: 'scout', to: 'hunter' },
          ),
          play.beat(
            2.5,
            {
              hunter: act.cast(-0.074, 0.024),
              scout: act.guard(0.074, -0.024),
              elder: act.hit(-0.15, -0.14),
            },
            { kind: 'burst', from: 'hunter', to: 'elder' },
          ),
          play.beat(2.8, {
            hunter: act.kneel(-0.034, 0.009),
            scout: act.pull(0.035, -0.011),
            elder: act.guard(-0.15, -0.14),
          }),
          play.beat(2.4, {
            hunter: act.gather(-0.034, 0.009),
            scout: act.lift(0.074, -0.024),
            elder: act.guard(-0.15, -0.14),
          }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2.5, {
            hunter: act.guard(-0.074, 0.024),
            scout: act.strike(0.074, -0.024),
            elder: act.point(-0.034, 0.009),
          }),
          play.beat(2, {
            hunter: act.cast(-0.074, 0.024),
            scout: act.guard(0.074, -0.024),
            elder: act.hit(-0.15, -0.14),
          }),
          play.beat(2.6, {
            hunter: act.run(-0.15, 0.13),
            scout: act.guard(0.17, 0.015),
            elder: act.gather(-0.074, 0.024),
          }),
          play.beat(
            2.2,
            {
              hunter: act.guard(-0.074, 0.024),
              scout: act.strike(0.074, -0.024),
              elder: act.hit(-0.034, 0.009),
            },
            { kind: 'slash', from: 'scout', to: 'elder' },
          ),
          play.beat(
            2.5,
            {
              hunter: act.strike(-0.074, 0.024),
              scout: act.hit(0.074, -0.024),
              elder: act.cast(-0.15, -0.14),
            },
            { kind: 'slash', from: 'hunter', to: 'scout' },
          ),
          play.beat(2.8, {
            hunter: act.kneel(-0.034, 0.009),
            scout: act.pull(0.035, -0.011),
            elder: act.guard(-0.15, -0.14),
          }),
          play.beat(2.4, {
            hunter: act.gather(-0.034, 0.009),
            scout: act.handoff(0.074, -0.024),
            elder: act.lift(-0.15, -0.14),
          }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('An arrow returns through the lee'),
  ],
};

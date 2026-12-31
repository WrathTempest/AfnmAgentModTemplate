import type { WorldScene } from '../../../../../types/worldScene';
import { duelOverTheGlacierPearlArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'Rivals split a glacier pearl',
  { roles: ['hunter', 'invoker', 'elder'], equipment: 'hunter' },
  duelOverTheGlacierPearlArt,
);
const opening = [
  play.beat(2.4, {
    hunter: act.walk(-0.17, 0.015),
    invoker: act.walk(0.17, 0.015),
    elder: act.walk(-0.15, -0.14),
  }),
  play.beat(2.5, {
    hunter: act.kneel(-0.074, 0.024),
    invoker: act.gather(0.074, -0.024),
    elder: act.guard(-0.15, -0.14),
  }),
  play.beat(2.6, {
    hunter: act.cast(-0.074, 0.024),
    invoker: act.pull(0.074, -0.024),
    elder: act.cast(-0.15, -0.14),
  }),
];
const closing = [
  play.beat(2.5, {
    hunter: act.walk(-0.17, 0.015),
    invoker: act.walk(0.17, 0.015),
    elder: act.walk(-0.15, -0.14),
  }),
];

export const duelOverTheGlacierPearlScene: WorldScene = {
  id: 'cultivation-duel-over-the-glacier-pearl',
  inputs: {
    gathering: { range: 10 },
    site: play.site,
    participants: { hunter: resident, invoker: resident, elder: resident },
    features: {
      landmark: (feature) =>
        ['crevasse'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.sword, callings.outlaw, callings.seeker], 2),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(
            2,
            {
              hunter: act.hit(-0.17, 0.015),
              invoker: act.strike(0.074, -0.024),
              elder: act.guard(-0.15, -0.14),
            },
            { kind: 'slash', from: 'invoker', to: 'hunter' },
          ),
          play.beat(
            2.5,
            {
              hunter: act.strike(-0.074, 0.024),
              invoker: act.hit(0.17, 0.015),
              elder: act.guard(-0.15, -0.14),
            },
            { kind: 'slash', from: 'hunter', to: 'invoker' },
          ),
          play.beat(
            2.5,
            {
              hunter: act.guard(-0.074, 0.024),
              invoker: act.cast(0.074, -0.024),
              elder: act.hit(-0.15, -0.14),
            },
            { kind: 'burst', from: 'invoker', to: 'elder' },
          ),
          play.beat(
            2.5,
            {
              hunter: act.cast(-0.034, 0.009),
              invoker: act.hit(0.035, -0.011),
              elder: act.pull(-0.15, -0.14),
            },
            { kind: 'burst', from: 'hunter', to: 'invoker' },
          ),
          play.beat(2.6, {
            hunter: act.gather(-0.034, 0.009),
            invoker: act.handoff(0.035, -0.011),
            elder: act.lift(-0.15, -0.14),
          }),
          play.beat(2.5, {
            hunter: act.lift(-0.074, 0.024),
            invoker: act.bow(0.074, -0.024),
            elder: act.handoff(-0.15, -0.14),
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
              hunter: act.guard(-0.074, 0.024),
              invoker: act.hit(0.17, 0.015),
              elder: act.strike(-0.15, -0.14),
            },
            { kind: 'slash', from: 'elder', to: 'invoker' },
          ),
          play.beat(
            2.5,
            {
              hunter: act.hit(-0.17, 0.015),
              invoker: act.strike(0.074, -0.024),
              elder: act.guard(-0.15, -0.14),
            },
            { kind: 'slash', from: 'invoker', to: 'hunter' },
          ),
          play.beat(
            2.5,
            {
              hunter: act.guard(-0.074, 0.024),
              invoker: act.cast(0.074, -0.024),
              elder: act.hit(-0.15, -0.14),
            },
            { kind: 'burst', from: 'invoker', to: 'elder' },
          ),
          play.beat(
            2.5,
            {
              hunter: act.hit(-0.034, 0.009),
              invoker: act.cast(0.035, -0.011),
              elder: act.pull(-0.15, -0.14),
            },
            { kind: 'burst', from: 'invoker', to: 'hunter' },
          ),
          play.beat(2.6, {
            hunter: act.gather(-0.034, 0.009),
            invoker: act.handoff(0.035, -0.011),
            elder: act.lift(-0.15, -0.14),
          }),
          play.beat(2.5, {
            hunter: act.bow(-0.074, 0.024),
            invoker: act.lift(0.074, -0.024),
            elder: act.handoff(-0.15, -0.14),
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
              hunter: act.cast(-0.074, 0.024),
              invoker: act.guard(0.074, -0.024),
              elder: act.hit(-0.15, -0.14),
            },
            { kind: 'burst', from: 'hunter', to: 'elder' },
          ),
          play.beat(
            2.5,
            {
              hunter: act.guard(-0.074, 0.024),
              invoker: act.hit(0.17, 0.015),
              elder: act.strike(-0.15, -0.14),
            },
            { kind: 'slash', from: 'elder', to: 'invoker' },
          ),
          play.beat(
            2.5,
            {
              hunter: act.strike(-0.074, 0.024),
              invoker: act.guard(0.074, -0.024),
              elder: act.hit(-0.15, -0.14),
            },
            { kind: 'slash', from: 'hunter', to: 'elder' },
          ),
          play.beat(
            2.5,
            {
              hunter: act.hit(-0.17, 0.015),
              invoker: act.guard(0.074, -0.024),
              elder: act.cast(-0.15, -0.14),
            },
            { kind: 'burst', from: 'elder', to: 'hunter' },
          ),
          play.beat(2.6, {
            hunter: act.gather(-0.034, 0.009),
            invoker: act.handoff(0.035, -0.011),
            elder: act.lift(-0.15, -0.14),
          }),
          play.beat(2.5, {
            hunter: act.lift(-0.074, 0.024),
            invoker: act.bow(0.074, -0.024),
            elder: act.handoff(-0.15, -0.14),
          }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('Rivals split a glacier pearl'),
  ],
};

import type { WorldScene } from '../../../../../types/worldScene';
import { skyWolfFromTheRiftArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'A spirit wolf climbs the broken cliff',
  { roles: ['hunter', 'invoker', 'beast'], equipment: 'hunter' },
  skyWolfFromTheRiftArt,
);
const opening = [
  play.beat(2.4, {
    hunter: act.walk(-0.17, 0.015),
    invoker: act.walk(0.17, 0.015),
    beast: act.idle(0, 0),
  }),
  play.beat(2.5, {
    hunter: act.gather(-0.074, 0.024),
    invoker: act.kneel(0.074, -0.024),
    beast: act.idle(0, 0),
  }),
  play.beat(2.5, {
    hunter: act.cast(-0.074, 0.024),
    invoker: act.guard(0.074, -0.024),
    beast: act.leap(0.035, -0.011),
  }),
];
const closing = [
  play.beat(2.4, {
    hunter: act.gather(-0.074, 0.024),
    invoker: act.lift(0.074, -0.024),
    beast: act.idle(0, 0),
  }),
  play.beat(2.5, {
    hunter: act.walk(-0.17, 0.015),
    invoker: act.walk(0.17, 0.015),
    beast: act.idle(0, 0),
  }),
];

export const skyWolfFromTheRiftScene: WorldScene = {
  id: 'cultivation-sky-wolf-from-the-rift',
  inputs: {
    site: play.site,
    participants: { hunter: resident, invoker: resident },
    features: {
      landmark: (feature) =>
        ['openSky'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.warden, callings.sword], 2),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(
            2.1,
            {
              hunter: act.hit(-0.17, 0.015),
              invoker: act.brace(0.074, -0.024),
              beast: act.strike(-0.074, 0.024),
            },
            { kind: 'slash', from: 'beast', to: 'hunter' },
          ),
          play.beat(
            2.5,
            {
              hunter: act.run(-0.15, 0.13),
              invoker: act.cast(0.074, -0.024),
              beast: act.hit(0.17, 0.015),
            },
            { kind: 'burst', from: 'invoker', to: 'beast' },
          ),
          play.beat(
            2.5,
            {
              hunter: act.cast(-0.17, 0.015),
              invoker: act.hit(0.17, 0.015),
              beast: act.leap(0.074, -0.024),
            },
            { kind: 'slash', from: 'beast', to: 'invoker' },
          ),
          play.beat(
            2.4,
            {
              hunter: act.strike(-0.074, 0.024),
              invoker: act.guard(0.074, -0.024),
              beast: act.hit(0.035, -0.011),
            },
            { kind: 'slash', from: 'hunter', to: 'beast' },
          ),
          play.beat(2.8, {
            hunter: act.pull(-0.074, 0.024),
            invoker: act.cast(0.074, -0.024),
            beast: act.walk(0, 0),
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
              hunter: act.brace(-0.074, 0.024),
              invoker: act.hit(0.17, 0.015),
              beast: act.strike(0.074, -0.024),
            },
            { kind: 'slash', from: 'beast', to: 'invoker' },
          ),
          play.beat(
            2.5,
            {
              hunter: act.cast(-0.074, 0.024),
              invoker: act.guard(0.074, -0.024),
              beast: act.hit(-0.034, 0.009),
            },
            { kind: 'burst', from: 'hunter', to: 'beast' },
          ),
          play.beat(
            2.5,
            {
              hunter: act.cast(-0.17, 0.015),
              invoker: act.hit(0.17, 0.015),
              beast: act.leap(0.074, -0.024),
            },
            { kind: 'slash', from: 'beast', to: 'invoker' },
          ),
          play.beat(
            2.4,
            {
              hunter: act.guard(-0.074, 0.024),
              invoker: act.strike(0.074, -0.024),
              beast: act.hit(0.035, -0.011),
            },
            { kind: 'slash', from: 'invoker', to: 'beast' },
          ),
          play.beat(2.8, {
            hunter: act.cast(-0.074, 0.024),
            invoker: act.pull(0.074, -0.024),
            beast: act.walk(0, 0),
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
              hunter: act.hit(-0.17, 0.015),
              invoker: act.cast(0.074, -0.024),
              beast: act.leap(-0.074, 0.024),
            },
            { kind: 'slash', from: 'beast', to: 'hunter' },
          ),
          play.beat(
            2.5,
            {
              hunter: act.guard(-0.074, 0.024),
              invoker: act.cast(0.074, -0.024),
              beast: act.hit(0.17, 0.015),
            },
            { kind: 'burst', from: 'invoker', to: 'beast' },
          ),
          play.beat(2.5, {
            hunter: act.fly(-0.15, -0.14),
            invoker: act.guard(0.17, 0.015),
            beast: act.leap(0.074, -0.024),
          }),
          play.beat(
            2.4,
            {
              hunter: act.land(-0.074, 0.024),
              invoker: act.cast(0.074, -0.024),
              beast: act.hit(0.035, -0.011),
            },
            { kind: 'burst', from: 'invoker', to: 'beast' },
          ),
          play.beat(2.8, {
            hunter: act.pull(-0.074, 0.024),
            invoker: act.cast(0.074, -0.024),
            beast: act.walk(0, 0),
          }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('A spirit wolf climbs the broken cliff'),
  ],
};

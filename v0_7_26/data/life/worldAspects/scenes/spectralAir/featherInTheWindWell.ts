import type { WorldScene } from '../../../../../types/worldScene';
import { featherInTheWindWellArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'A kite spirit slips its seal',
  { roles: ['scout', 'hunter', 'beast'], equipment: 'scout' },
  featherInTheWindWellArt,
);
const opening = [
  play.beat(2.4, {
    scout: act.walk(-0.17, 0.015),
    hunter: act.walk(0.17, 0.015),
    beast: act.idle(0, 0),
  }),
  play.beat(2.3, {
    scout: act.gather(-0.074, 0.024),
    hunter: act.kneel(0.074, -0.024),
    beast: act.idle(0, 0),
  }),
];
const closing = [
  play.beat(2.4, {
    scout: act.gather(-0.074, 0.024),
    hunter: act.lift(0.074, -0.024),
    beast: act.idle(0, 0),
  }),
  play.beat(2.4, {
    scout: act.walk(-0.17, 0.015),
    hunter: act.walk(0.17, 0.015),
    beast: act.idle(0, 0),
  }),
];

export const featherInTheWindWellScene: WorldScene = {
  id: 'cultivation-feather-in-the-wind-well',
  inputs: {
    site: play.site,
    participants: { scout: resident, hunter: resident },
    features: {
      landmark: (feature) =>
        ['windWell'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.warden, callings.scribe], 2),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(2.4, {
            scout: act.cast(-0.074, 0.024),
            hunter: act.guard(0.074, -0.024),
            beast: act.leap(0.035, -0.011),
          }),
          play.beat(
            2,
            {
              scout: act.hit(-0.17, 0.015),
              hunter: act.guard(0.074, -0.024),
              beast: act.strike(-0.074, 0.024),
            },
            { kind: 'slash', from: 'beast', to: 'scout' },
          ),
          play.beat(
            2.4,
            {
              scout: act.run(-0.15, 0.13),
              hunter: act.strike(0.074, -0.024),
              beast: act.hit(0.17, 0.015),
            },
            { kind: 'slash', from: 'hunter', to: 'beast' },
          ),
          play.beat(2.6, {
            scout: act.cast(-0.15, 0.13),
            hunter: act.run(0.15, 0.15),
            beast: act.leap(-0.074, 0.024),
          }),
          play.beat(
            2.2,
            {
              scout: act.guard(-0.074, 0.024),
              hunter: act.strike(0.074, -0.024),
              beast: act.hit(0.035, -0.011),
            },
            { kind: 'slash', from: 'hunter', to: 'beast' },
          ),
          play.beat(2.8, {
            scout: act.pull(-0.074, 0.024),
            hunter: act.cast(0.074, -0.024),
            beast: act.walk(0, 0),
          }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(2.4, {
            scout: act.cast(-0.074, 0.024),
            hunter: act.guard(0.074, -0.024),
            beast: act.leap(0.035, -0.011),
          }),
          play.beat(
            2,
            {
              scout: act.guard(-0.074, 0.024),
              hunter: act.hit(0.17, 0.015),
              beast: act.strike(0.074, -0.024),
            },
            { kind: 'slash', from: 'beast', to: 'hunter' },
          ),
          play.beat(
            2.4,
            {
              scout: act.cast(-0.034, 0.009),
              hunter: act.run(0.17, 0.015),
              beast: act.hit(-0.074, 0.024),
            },
            { kind: 'burst', from: 'scout', to: 'beast' },
          ),
          play.beat(2.6, {
            scout: act.cast(-0.15, 0.13),
            hunter: act.run(0.15, 0.15),
            beast: act.leap(-0.074, 0.024),
          }),
          play.beat(
            2.2,
            {
              scout: act.strike(-0.074, 0.024),
              hunter: act.guard(0.074, -0.024),
              beast: act.hit(0.035, -0.011),
            },
            { kind: 'slash', from: 'scout', to: 'beast' },
          ),
          play.beat(2.8, {
            scout: act.cast(-0.074, 0.024),
            hunter: act.pull(0.074, -0.024),
            beast: act.walk(0, 0),
          }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2.4, {
            scout: act.kneel(-0.074, 0.024),
            hunter: act.cast(0.074, -0.024),
            beast: act.leap(-0.034, 0.009),
          }),
          play.beat(
            2,
            {
              scout: act.hit(-0.17, 0.015),
              hunter: act.guard(0.074, -0.024),
              beast: act.strike(-0.074, 0.024),
            },
            { kind: 'slash', from: 'beast', to: 'scout' },
          ),
          play.beat(
            2.4,
            {
              scout: act.cast(-0.074, 0.024),
              hunter: act.hit(0.17, 0.015),
              beast: act.leap(0.074, -0.024),
            },
            { kind: 'burst', from: 'scout', to: 'beast' },
          ),
          play.beat(2.6, {
            scout: act.run(-0.15, 0.13),
            hunter: act.kneel(0.074, -0.024),
            beast: act.circle(0.17, 0.015),
          }),
          play.beat(
            2.2,
            {
              scout: act.guard(-0.074, 0.024),
              hunter: act.cast(0.074, -0.024),
              beast: act.hit(0.035, -0.011),
            },
            { kind: 'burst', from: 'hunter', to: 'beast' },
          ),
          play.beat(2.8, {
            scout: act.pull(-0.074, 0.024),
            hunter: act.cast(0.074, -0.024),
            beast: act.walk(0, 0),
          }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('A kite spirit slips its seal'),
  ],
};

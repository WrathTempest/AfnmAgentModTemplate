import type { WorldScene } from '../../../../../types/worldScene';
import { houndUnderGlacierGlassArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'A hound breaks through the glacier glass',
  { roles: ['hunter', 'scout', 'beast'], equipment: 'hunter' },
  houndUnderGlacierGlassArt,
);
const opening = [
  play.beat(2.4, {
    hunter: act.walk(-0.17, 0.015),
    scout: act.walk(0.17, 0.015),
    beast: act.idle(0, 0),
  }),
  play.beat(2.5, {
    hunter: act.kneel(-0.074, 0.024),
    scout: act.gather(0.074, -0.024),
    beast: act.idle(0, 0),
  }),
  play.beat(2.6, {
    hunter: act.gather(-0.074, 0.024),
    scout: act.cast(0.074, -0.024),
    beast: act.leap(-0.034, 0.009),
  }),
];
const closing = [
  play.beat(2.5, {
    hunter: act.lift(-0.074, 0.024),
    scout: act.gather(0.074, -0.024),
    beast: act.idle(0, 0),
  }),
  play.beat(2.4, {
    hunter: act.walk(-0.17, 0.015),
    scout: act.walk(0.17, 0.015),
    beast: act.idle(0, 0),
  }),
];

export const houndUnderGlacierGlassScene: WorldScene = {
  id: 'cultivation-hound-under-glacier-glass',
  inputs: {
    site: play.site,
    participants: { hunter: resident, scout: resident },
    location: (location) =>
      !location.tags.has('road') && ['blueIce'].some((tag) => location.tags.has(tag)),
    weight: encounterWeight([callings.warden, callings.sword], 2),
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
              scout: act.guard(0.074, -0.024),
              beast: act.strike(-0.074, 0.024),
            },
            { kind: 'slash', from: 'beast', to: 'hunter' },
          ),
          play.beat(
            2.5,
            {
              hunter: act.run(-0.15, 0.13),
              scout: act.strike(0.074, -0.024),
              beast: act.hit(0.17, 0.015),
            },
            { kind: 'slash', from: 'scout', to: 'beast' },
          ),
          play.beat(
            2.5,
            {
              hunter: act.cast(-0.074, 0.024),
              scout: act.hit(0.17, 0.015),
              beast: act.leap(0.074, -0.024),
            },
            { kind: 'slash', from: 'beast', to: 'scout' },
          ),
          play.beat(
            2.5,
            {
              hunter: act.strike(-0.074, 0.024),
              scout: act.guard(0.074, -0.024),
              beast: act.hit(-0.034, 0.009),
            },
            { kind: 'slash', from: 'hunter', to: 'beast' },
          ),
          play.beat(2.7, {
            hunter: act.pull(-0.074, 0.024),
            scout: act.cast(0.074, -0.024),
            beast: act.walk(0, 0),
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
              scout: act.hit(0.17, 0.015),
              beast: act.strike(0.074, -0.024),
            },
            { kind: 'slash', from: 'beast', to: 'scout' },
          ),
          play.beat(
            2.5,
            {
              hunter: act.cast(-0.074, 0.024),
              scout: act.guard(0.074, -0.024),
              beast: act.hit(-0.034, 0.009),
            },
            { kind: 'burst', from: 'hunter', to: 'beast' },
          ),
          play.beat(
            2.5,
            {
              hunter: act.cast(-0.074, 0.024),
              scout: act.hit(0.17, 0.015),
              beast: act.leap(0.074, -0.024),
            },
            { kind: 'slash', from: 'beast', to: 'scout' },
          ),
          play.beat(
            2.5,
            {
              hunter: act.guard(-0.074, 0.024),
              scout: act.strike(0.074, -0.024),
              beast: act.hit(0.035, -0.011),
            },
            { kind: 'slash', from: 'scout', to: 'beast' },
          ),
          play.beat(2.7, {
            hunter: act.cast(-0.074, 0.024),
            scout: act.pull(0.074, -0.024),
            beast: act.walk(0, 0),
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
              hunter: act.hit(-0.17, 0.015),
              scout: act.guard(0.074, -0.024),
              beast: act.strike(-0.074, 0.024),
            },
            { kind: 'slash', from: 'beast', to: 'hunter' },
          ),
          play.beat(
            2.5,
            {
              hunter: act.guard(-0.074, 0.024),
              scout: act.cast(0.074, -0.024),
              beast: act.hit(0.17, 0.015),
            },
            { kind: 'burst', from: 'scout', to: 'beast' },
          ),
          play.beat(2.5, {
            hunter: act.run(-0.15, 0.13),
            scout: act.kneel(0.074, -0.024),
            beast: act.leap(-0.034, 0.009),
          }),
          play.beat(
            2.5,
            {
              hunter: act.strike(-0.074, 0.024),
              scout: act.cast(0.074, -0.024),
              beast: act.hit(0.035, -0.011),
            },
            { kind: 'slash', from: 'hunter', to: 'beast' },
          ),
          play.beat(2.7, {
            hunter: act.pull(-0.074, 0.024),
            scout: act.cast(0.074, -0.024),
            beast: act.walk(0, 0),
          }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('A hound breaks through the glacier glass'),
  ],
};

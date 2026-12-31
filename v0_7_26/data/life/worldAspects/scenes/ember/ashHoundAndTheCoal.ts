import type { WorldScene } from '../../../../../types/worldScene';
import { ashHoundAndTheCoalArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'The ash hound follows a stolen coal',
  { roles: ['scout', 'hunter', 'beast'], equipment: 'scout' },
  ashHoundAndTheCoalArt,
);
const opening = [
  play.beat(2.5, {
    scout: act.walk(-0.074, 0.024),
    hunter: act.walk(0.16, -0.14),
    beast: act.idle(0.21, -0.05),
  }),
  play.beat(2.5, {
    scout: act.search(-0.074, 0.024),
    hunter: act.guard(0.074, -0.024),
    beast: act.idle(0.21, -0.05),
  }),
];
const closing = [
  play.beat(2.5, {
    scout: act.gather(-0.074, 0.024),
    hunter: act.point(0.074, -0.024),
    beast: act.idle(0.21, -0.05),
  }),
  play.beat(2.4, {
    scout: act.walk(-0.17, 0.015),
    hunter: act.walk(0.16, -0.14),
    beast: act.idle(0.21, -0.05),
  }),
];

export const ashHoundAndTheCoalScene: WorldScene = {
  id: 'cultivation-ash-hound-and-the-coal',
  inputs: {
    site: play.site,
    participants: { scout: resident, hunter: resident },
    features: {
      landmark: (feature) =>
        ['cinderRidge'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.warden, callings.outlaw, callings.smith], 1),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(2.6, {
            scout: act.kneel(-0.034, 0.009),
            hunter: act.guard(0.074, -0.024),
            beast: act.leap(0.21, -0.05),
          }),
          play.beat(
            2,
            {
              scout: act.hit(-0.17, 0.015),
              hunter: act.strike(0.074, -0.024),
              beast: act.leap(-0.034, 0.009),
            },
            { kind: 'slash', from: 'hunter', to: 'beast' },
          ),
          play.beat(2.5, {
            scout: act.run(-0.15, 0.13),
            hunter: act.guard(0.074, -0.024),
            beast: act.run(-0.074, 0.024),
          }),
          play.beat(
            2.4,
            {
              scout: act.kneel(-0.15, 0.13),
              hunter: act.hit(0.17, 0.015),
              beast: act.strike(0.074, -0.024),
            },
            { kind: 'slash', from: 'beast', to: 'hunter' },
          ),
          play.beat(
            2.4,
            {
              scout: act.cast(-0.074, 0.024),
              hunter: act.strike(0.074, -0.024),
              beast: act.hit(0.21, -0.05),
            },
            { kind: 'slash', from: 'hunter', to: 'beast' },
          ),
          play.beat(2.5, {
            scout: act.kneel(-0.074, 0.024),
            hunter: act.guard(0.074, -0.024),
            beast: act.walk(0.21, -0.05),
          }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(2.6, {
            scout: act.lift(-0.034, 0.009),
            hunter: act.kneel(0.074, -0.024),
            beast: act.leap(0.21, -0.05),
          }),
          play.beat(
            2,
            {
              scout: act.guard(-0.17, 0.015),
              hunter: act.hit(0.17, 0.015),
              beast: act.strike(0.035, -0.011),
            },
            { kind: 'slash', from: 'beast', to: 'hunter' },
          ),
          play.beat(2.5, {
            scout: act.run(-0.15, -0.14),
            hunter: act.guard(0.074, -0.024),
            beast: act.run(-0.15, -0.14),
          }),
          play.beat(
            2.4,
            {
              scout: act.strike(-0.074, 0.024),
              hunter: act.cast(0.074, -0.024),
              beast: act.hit(-0.034, 0.009),
            },
            { kind: 'burst', from: 'hunter', to: 'beast' },
          ),
          play.beat(2.4, {
            scout: act.kneel(-0.074, 0.024),
            hunter: act.guard(0.16, -0.14),
            beast: act.walk(0.21, -0.05),
          }),
          play.beat(2.5, {
            scout: act.gather(-0.074, 0.024),
            hunter: act.bow(0.16, -0.14),
            beast: act.idle(0.21, -0.05),
          }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2.6, {
            scout: act.gather(-0.074, 0.024),
            hunter: act.cast(0.074, -0.024),
            beast: act.leap(0.21, -0.05),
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
            2.5,
            {
              scout: act.kneel(-0.074, 0.024),
              hunter: act.strike(0.074, -0.024),
              beast: act.hit(0.035, -0.011),
            },
            { kind: 'slash', from: 'hunter', to: 'beast' },
          ),
          play.beat(2.4, {
            scout: act.run(-0.15, 0.13),
            hunter: act.gather(0.16, -0.14),
            beast: act.run(0.17, 0.015),
          }),
          play.beat(2.4, {
            scout: act.cast(-0.074, 0.024),
            hunter: act.kneel(0.16, -0.14),
            beast: act.guard(0.21, -0.05),
          }),
          play.beat(2.5, {
            scout: act.lift(-0.074, 0.024),
            hunter: act.cast(0.16, -0.14),
            beast: act.walk(0.21, -0.05),
          }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('The ash hound follows a stolen coal'),
  ],
};

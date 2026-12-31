import type { WorldScene } from '../../../../../types/worldScene';
import { shadowHoundLosesScentArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'A shadow hound loses the scent at a ruby pillar',
  { roles: ['hunter', 'scout', 'beast'], equipment: 'hunter' },
  shadowHoundLosesScentArt,
);
const opening = [
  play.beat(2.5, {
    hunter: act.walk(-0.074, 0.024),
    scout: act.walk(0.16, -0.14),
    beast: act.idle(0.21, -0.05),
  }),
  play.beat(2.5, {
    hunter: act.search(-0.074, 0.024),
    scout: act.kneel(0.074, -0.024),
    beast: act.idle(0.21, -0.05),
  }),
];
const closing = [
  play.beat(2.5, {
    hunter: act.gather(-0.074, 0.024),
    scout: act.kneel(0.074, -0.024),
    beast: act.idle(0.21, -0.05),
  }),
  play.beat(2.4, {
    hunter: act.walk(-0.17, 0.015),
    scout: act.walk(0.16, -0.14),
    beast: act.idle(0.21, -0.05),
  }),
];

export const shadowHoundLosesScentScene: WorldScene = {
  id: 'cultivation-shadow-hound-loses-scent',
  inputs: {
    site: play.site,
    participants: { hunter: resident, scout: resident },
    features: {
      landmark: (feature) =>
        ['rubyPillar'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.warden, callings.outlaw], 1),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(2.6, {
            hunter: act.guard(-0.074, 0.024),
            scout: act.gather(0.074, -0.024),
            beast: act.leap(0.21, -0.05),
          }),
          play.beat(
            2,
            {
              hunter: act.guard(-0.074, 0.024),
              scout: act.hit(0.17, 0.015),
              beast: act.strike(0.074, -0.024),
            },
            { kind: 'slash', from: 'beast', to: 'scout' },
          ),
          play.beat(2.5, {
            hunter: act.run(-0.15, 0.13),
            scout: act.cast(0.16, -0.14),
            beast: act.run(-0.074, 0.024),
          }),
          play.beat(2.4, {
            hunter: act.guard(-0.074, 0.024),
            scout: act.kneel(0.16, -0.14),
            beast: act.run(0.21, -0.05),
          }),
          play.beat(
            2.4,
            {
              hunter: act.strike(-0.074, 0.024),
              scout: act.gather(0.16, -0.14),
              beast: act.hit(0.21, -0.05),
            },
            { kind: 'slash', from: 'hunter', to: 'beast' },
          ),
          play.beat(2.5, {
            hunter: act.bow(-0.074, 0.024),
            scout: act.lift(0.074, -0.024),
            beast: act.walk(0.21, -0.05),
          }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(2.6, {
            hunter: act.kneel(-0.074, 0.024),
            scout: act.point(0.074, -0.024),
            beast: act.leap(0.21, -0.05),
          }),
          play.beat(
            2,
            {
              hunter: act.hit(-0.17, 0.015),
              scout: act.cast(0.074, -0.024),
              beast: act.strike(-0.034, 0.009),
            },
            { kind: 'slash', from: 'beast', to: 'hunter' },
          ),
          play.beat(2.5, {
            hunter: act.guard(-0.074, 0.024),
            scout: act.run(0.16, -0.14),
            beast: act.run(0.074, -0.024),
          }),
          play.beat(
            2.4,
            {
              hunter: act.strike(-0.074, 0.024),
              scout: act.brace(0.16, -0.14),
              beast: act.hit(0.074, -0.024),
            },
            { kind: 'slash', from: 'hunter', to: 'beast' },
          ),
          play.beat(2.4, {
            hunter: act.kneel(-0.074, 0.024),
            scout: act.cast(0.16, -0.14),
            beast: act.walk(0.21, -0.05),
          }),
          play.beat(2.5, {
            hunter: act.guard(-0.074, 0.024),
            scout: act.lift(0.16, -0.14),
            beast: act.idle(0.21, -0.05),
          }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2.6, {
            hunter: act.search(-0.074, 0.024),
            scout: act.cast(0.16, -0.14),
            beast: act.leap(0.21, -0.05),
          }),
          play.beat(
            2,
            {
              hunter: act.hit(-0.17, 0.015),
              scout: act.brace(0.074, -0.024),
              beast: act.strike(-0.034, 0.009),
            },
            { kind: 'slash', from: 'beast', to: 'hunter' },
          ),
          play.beat(2.5, {
            hunter: act.run(-0.15, -0.14),
            scout: act.guard(0.16, -0.14),
            beast: act.run(-0.17, 0.015),
          }),
          play.beat(
            2.4,
            {
              hunter: act.cast(-0.074, 0.024),
              scout: act.kneel(0.16, -0.14),
              beast: act.hit(0.035, -0.011),
            },
            { kind: 'burst', from: 'hunter', to: 'beast' },
          ),
          play.beat(2.4, {
            hunter: act.gather(-0.074, 0.024),
            scout: act.pull(0.16, -0.14),
            beast: act.guard(0.21, -0.05),
          }),
          play.beat(2.5, {
            hunter: act.bow(-0.074, 0.024),
            scout: act.cast(0.074, -0.024),
            beast: act.walk(0.21, -0.05),
          }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('A shadow hound loses the scent at a ruby pillar'),
  ],
};

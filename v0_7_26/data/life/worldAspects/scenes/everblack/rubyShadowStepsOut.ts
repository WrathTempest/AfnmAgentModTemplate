import type { WorldScene } from '../../../../../types/worldScene';
import { rubyShadowStepsOutArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'A swordsman’s shadow steps off the ruby face',
  { roles: ['hunter', 'scribe', 'mirror'], equipment: 'hunter', echoes: { mirror: 'hunter' } },
  rubyShadowStepsOutArt,
);
const opening = [
  play.beat(2.5, {
    hunter: act.walk(-0.17, 0.015),
    scribe: act.walk(0.16, -0.14),
    mirror: act.idle(0.21, -0.05),
  }),
  play.beat(2.5, {
    hunter: act.guard(-0.074, 0.024),
    scribe: act.kneel(0.074, -0.024),
    mirror: act.idle(0.21, -0.05),
  }),
];
const closing = [
  play.beat(2.5, {
    hunter: act.gather(-0.074, 0.024),
    scribe: act.kneel(0.074, -0.024),
    mirror: act.idle(0.21, -0.05),
  }),
  play.beat(2.4, {
    hunter: act.walk(-0.17, 0.015),
    scribe: act.walk(0.16, -0.14),
    mirror: act.idle(0.21, -0.05),
  }),
];

export const rubyShadowStepsOutScene: WorldScene = {
  id: 'cultivation-ruby-shadow-steps-out',
  inputs: {
    site: play.site,
    participants: { hunter: resident, scribe: resident },
    features: {
      landmark: (feature) =>
        ['rubyPillar'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.sword, callings.scribe], 1),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(2.6, {
            hunter: act.strike(-0.034, 0.009),
            scribe: act.point(0.074, -0.024),
            mirror: act.guard(0.21, -0.05),
          }),
          play.beat(2, {
            hunter: act.hit(-0.17, 0.015),
            scribe: act.guard(0.074, -0.024),
            mirror: act.leap(0.035, -0.011),
          }),
          play.beat(
            2.5,
            {
              hunter: act.strike(-0.074, 0.024),
              scribe: act.kneel(0.16, -0.14),
              mirror: act.guard(0.074, -0.024),
            },
            { kind: 'slash', from: 'hunter', to: 'mirror' },
          ),
          play.beat(
            2.4,
            {
              hunter: act.guard(-0.074, 0.024),
              scribe: act.cast(0.16, -0.14),
              mirror: act.strike(0.035, -0.011),
            },
            { kind: 'slash', from: 'mirror', to: 'hunter' },
          ),
          play.beat(2.4, {
            hunter: act.kneel(-0.074, 0.024),
            scribe: act.lift(0.16, -0.14),
            mirror: act.bow(0.035, -0.011),
          }),
          play.beat(2.5, {
            hunter: act.bow(-0.074, 0.024),
            scribe: act.cast(0.074, -0.024),
            mirror: act.walk(0.21, -0.05),
          }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(2.6, {
            hunter: act.guard(-0.034, 0.009),
            scribe: act.cast(0.16, -0.14),
            mirror: act.guard(0.21, -0.05),
          }),
          play.beat(
            2,
            {
              hunter: act.hit(-0.17, 0.015),
              scribe: act.brace(0.074, -0.024),
              mirror: act.strike(-0.034, 0.009),
            },
            { kind: 'slash', from: 'mirror', to: 'hunter' },
          ),
          play.beat(2.5, {
            hunter: act.run(-0.15, -0.14),
            scribe: act.point(0.074, -0.024),
            mirror: act.run(-0.17, 0.015),
          }),
          play.beat(
            2.4,
            {
              hunter: act.guard(-0.15, -0.14),
              scribe: act.strike(0.074, -0.024),
              mirror: act.guard(-0.074, 0.024),
            },
            { kind: 'slash', from: 'scribe', to: 'mirror' },
          ),
          play.beat(2.4, {
            hunter: act.bow(-0.15, -0.14),
            scribe: act.lift(0.074, -0.024),
            mirror: act.kneel(-0.074, 0.024),
          }),
          play.beat(2.5, {
            hunter: act.kneel(-0.074, 0.024),
            scribe: act.cast(0.074, -0.024),
            mirror: act.walk(0.21, -0.05),
          }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2.6, {
            hunter: act.strike(-0.034, 0.009),
            scribe: act.kneel(0.16, -0.14),
            mirror: act.guard(0.21, -0.05),
          }),
          play.beat(2, {
            hunter: act.brace(-0.17, 0.015),
            scribe: act.hit(0.17, 0.015),
            mirror: act.leap(0.074, -0.024),
          }),
          play.beat(
            2.5,
            {
              hunter: act.guard(-0.074, 0.024),
              scribe: act.hit(0.17, 0.015),
              mirror: act.strike(0.074, -0.024),
            },
            { kind: 'slash', from: 'mirror', to: 'scribe' },
          ),
          play.beat(
            2.4,
            {
              hunter: act.strike(-0.034, 0.009),
              scribe: act.cast(0.16, -0.14),
              mirror: act.hit(0.035, -0.011),
            },
            { kind: 'slash', from: 'hunter', to: 'mirror' },
          ),
          play.beat(2.4, {
            hunter: act.kneel(-0.17, 0.015),
            scribe: act.brace(0.16, -0.14),
            mirror: act.cast(-0.074, 0.024),
          }),
          play.beat(2.5, {
            hunter: act.guard(-0.074, 0.024),
            scribe: act.cast(0.16, -0.14),
            mirror: act.walk(0.21, -0.05),
          }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('A swordsman’s shadow steps off the ruby face'),
  ],
};

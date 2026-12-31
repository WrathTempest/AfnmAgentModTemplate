import type { WorldScene } from '../../../../../types/worldScene';
import { unwrittenFootprintDuelArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'The opponent at the end of the footprints',
  { roles: ['hunter', 'scout', 'mirror'], equipment: 'hunter', summons: ['mirror'] },
  unwrittenFootprintDuelArt,
);
const opening = [
  play.beat(2.5, {
    hunter: act.walk(-0.074, 0.024),
    scout: act.walk(0.17, 0.015),
    mirror: act.idle(0.21, -0.05),
  }),
  play.beat(2.5, {
    hunter: act.kneel(-0.034, 0.009),
    scout: act.point(0.074, -0.024),
    mirror: act.idle(0.21, -0.05),
  }),
];
const closing = [
  play.beat(2.5, {
    hunter: act.gather(-0.074, 0.024),
    scout: act.kneel(0.074, -0.024),
    mirror: act.idle(0.21, -0.05),
  }),
  play.beat(2.4, {
    hunter: act.walk(-0.17, 0.015),
    scout: act.walk(0.16, -0.14),
    mirror: act.idle(0.21, -0.05),
  }),
];

export const unwrittenFootprintDuelScene: WorldScene = {
  id: 'cultivation-unwritten-footprint-duel',
  inputs: {
    site: play.site,
    participants: { hunter: resident, scout: resident },
    location: (location) =>
      !location.tags.has('road') && ['plain'].some((tag) => location.tags.has(tag)),
    weight: encounterWeight([callings.sword, callings.warden], 1),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(2.6, {
            hunter: act.walk(0.035, -0.011),
            scout: act.kneel(0.074, -0.024),
            mirror: act.guard(0.21, -0.05),
          }),
          play.beat(
            2,
            {
              hunter: act.hit(-0.17, 0.015),
              scout: act.guard(0.17, 0.015),
              mirror: act.strike(-0.034, 0.009),
            },
            { kind: 'slash', from: 'mirror', to: 'hunter' },
          ),
          play.beat(
            2.5,
            {
              hunter: act.strike(-0.074, 0.024),
              scout: act.guard(0.16, -0.14),
              mirror: act.hit(0.074, -0.024),
            },
            { kind: 'slash', from: 'hunter', to: 'mirror' },
          ),
          play.beat(
            2.4,
            {
              hunter: act.guard(-0.074, 0.024),
              scout: act.cast(0.16, -0.14),
              mirror: act.strike(-0.034, 0.009),
            },
            { kind: 'slash', from: 'mirror', to: 'hunter' },
          ),
          play.beat(
            2.4,
            {
              hunter: act.kneel(-0.074, 0.024),
              scout: act.cast(0.16, -0.14),
              mirror: act.hit(0.035, -0.011),
            },
            { kind: 'burst', from: 'scout', to: 'mirror' },
          ),
          play.beat(2.5, {
            hunter: act.bow(-0.074, 0.024),
            scout: act.point(0.074, -0.024),
            mirror: act.walk(0.21, -0.05),
          }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(2.6, {
            hunter: act.walk(0.035, -0.011),
            scout: act.gather(0.16, -0.14),
            mirror: act.guard(0.21, -0.05),
          }),
          play.beat(
            2,
            {
              hunter: act.brace(-0.074, 0.024),
              scout: act.hit(0.17, 0.015),
              mirror: act.strike(0.074, -0.024),
            },
            { kind: 'slash', from: 'mirror', to: 'scout' },
          ),
          play.beat(2.5, {
            hunter: act.run(-0.15, -0.14),
            scout: act.kneel(0.17, 0.015),
            mirror: act.run(-0.17, 0.015),
          }),
          play.beat(
            2.4,
            {
              hunter: act.strike(-0.074, 0.024),
              scout: act.cast(0.16, -0.14),
              mirror: act.hit(-0.034, 0.009),
            },
            { kind: 'slash', from: 'hunter', to: 'mirror' },
          ),
          play.beat(2.4, {
            hunter: act.bow(-0.074, 0.024),
            scout: act.kneel(0.16, -0.14),
            mirror: act.bow(0.035, -0.011),
          }),
          play.beat(2.5, {
            hunter: act.guard(-0.074, 0.024),
            scout: act.cast(0.074, -0.024),
            mirror: act.walk(0.21, -0.05),
          }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2.6, {
            hunter: act.search(-0.034, 0.009),
            scout: act.guard(0.074, -0.024),
            mirror: act.guard(0.21, -0.05),
          }),
          play.beat(
            2,
            {
              hunter: act.hit(-0.17, 0.015),
              scout: act.brace(0.074, -0.024),
              mirror: act.strike(-0.034, 0.009),
            },
            { kind: 'slash', from: 'mirror', to: 'hunter' },
          ),
          play.beat(
            2.5,
            {
              hunter: act.kneel(-0.074, 0.024),
              scout: act.strike(0.074, -0.024),
              mirror: act.guard(0.035, -0.011),
            },
            { kind: 'slash', from: 'scout', to: 'mirror' },
          ),
          play.beat(
            2.4,
            {
              hunter: act.strike(-0.074, 0.024),
              scout: act.guard(0.16, -0.14),
              mirror: act.hit(0.035, -0.011),
            },
            { kind: 'slash', from: 'hunter', to: 'mirror' },
          ),
          play.beat(2.4, {
            hunter: act.bow(-0.074, 0.024),
            scout: act.lift(0.16, -0.14),
            mirror: act.kneel(0.074, -0.024),
          }),
          play.beat(2.5, {
            hunter: act.lift(-0.074, 0.024),
            scout: act.cast(0.16, -0.14),
            mirror: act.walk(0.21, -0.05),
          }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('The opponent at the end of the footprints'),
  ],
};

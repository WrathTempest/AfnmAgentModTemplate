import type { WorldScene } from '../../../../../types/worldScene';
import { enlightenmentImageInTheFallsArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'A swordswoman calls her reflection out of the waterfall',
  { roles: ['hunter', 'sage', 'mirror'], equipment: 'hunter', echoes: { mirror: 'hunter' } },
  enlightenmentImageInTheFallsArt,
);
const opening = [
  play.beat(2.85, {
    hunter: act.walk(-0.15, 0.018),
    sage: act.walk(0.16, 0.032),
    mirror: act.idle(0, 0),
  }),
  play.beat(2.55, {
    hunter: act.lift(-0.065, 0.007),
    sage: act.kneel(0.16, 0.032),
    mirror: act.idle(0, 0),
  }),
  play.beat(2.45, {
    hunter: act.cast(-0.065, 0.007),
    sage: act.point(0.16, 0.032),
    mirror: act.rise(0, 0),
  }),
];
const closing = [
  play.beat(2.6, {
    hunter: act.gather(-0.065, 0.007),
    sage: act.lift(0.063, 0.025),
    mirror: act.down(0, 0),
  }),
  play.beat(2.7, {
    hunter: act.lift(-0.065, 0.007),
    sage: act.bow(0.16, 0.032),
    mirror: act.idle(0, 0),
  }),
  play.beat(2.95, {
    hunter: act.walk(-0.29, 0.05),
    sage: act.walk(0.29, 0.06),
    mirror: act.idle(0, 0),
  }),
];

export const enlightenmentImageInTheFallsScene: WorldScene = {
  id: 'enlightenment-image-in-the-falls',
  inputs: {
    site: play.site,
    participants: { hunter: resident, sage: resident },
    features: {
      landmark: (feature) =>
        ['isleWater'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.sword, callings.seeker], 1.35),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(
            2.7,
            {
              hunter: act.strike(-0.065, 0.007),
              sage: act.brace(0.16, 0.032),
              mirror: act.guard(0.29, 0.06),
            },
            { kind: 'slash', from: 'hunter', to: 'mirror' },
          ),
          play.beat(2.6, {
            hunter: act.yield(-0.15, 0.018),
            sage: act.cast(0.063, 0.025),
            mirror: act.run(0.29, 0.06),
          }),
          play.beat(
            2.65,
            {
              hunter: act.strike(-0.065, 0.007),
              sage: act.lift(0.16, 0.032),
              mirror: act.hit(0.063, 0.025),
            },
            { kind: 'slash', from: 'hunter', to: 'mirror' },
          ),
          play.beat(2.55, {
            hunter: act.bow(-0.15, 0.018),
            sage: act.cast(0.16, 0.032),
            mirror: act.bow(0.063, 0.025),
          }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(
            2.7,
            {
              hunter: act.guard(-0.065, 0.007),
              sage: act.lift(0.16, 0.032),
              mirror: act.strike(0.063, 0.025),
            },
            { kind: 'slash', from: 'mirror', to: 'hunter' },
          ),
          play.beat(
            2.6,
            {
              hunter: act.strike(-0.065, 0.007),
              sage: act.guard(0.16, 0.032),
              mirror: act.hit(0.29, 0.06),
            },
            { kind: 'slash', from: 'hunter', to: 'mirror' },
          ),
          play.beat(2.65, {
            hunter: act.guard(-0.15, 0.018),
            sage: act.pull(0.16, 0.032),
            mirror: act.leap(0.063, 0.025),
          }),
          play.beat(2.55, {
            hunter: act.kneel(-0.15, 0.018),
            sage: act.pull(0.16, 0.032),
            mirror: act.yield(0.063, 0.025),
          }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2.7, {
            hunter: act.leap(0.3, -0.23),
            sage: act.pull(0.16, 0.032),
            mirror: act.guard(0.063, 0.025),
          }),
          play.beat(2.6, {
            hunter: act.land(-0.15, 0.018),
            sage: act.cast(0.16, 0.032),
            mirror: act.hit(0.063, 0.025),
          }),
          play.beat(
            2.65,
            {
              hunter: act.strike(-0.065, 0.007),
              sage: act.cast(0.16, 0.032),
              mirror: act.guard(0.063, 0.025),
            },
            { kind: 'slash', from: 'hunter', to: 'mirror' },
          ),
          play.beat(2.55, {
            hunter: act.guard(-0.15, 0.018),
            sage: act.lift(0.16, 0.032),
            mirror: act.kneel(0.063, 0.025),
          }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('A swordswoman calls her reflection out of the waterfall'),
  ],
};

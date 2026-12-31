import type { WorldScene } from '../../../../../types/worldScene';
import { rivalsAtTheBuriedSwordSealArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'Rivals at the buried sword seal',
  { roles: ['hunter', 'invoker', 'sage'], equipment: 'hunter' },
  rivalsAtTheBuriedSwordSealArt,
);
const opening = [
  play.beat(2.4, {
    hunter: act.walk(-0.21, 0.06),
    invoker: act.walk(0.21, 0.045),
    sage: act.walk(-0.09, -0.24),
  }),
  play.beat(2.5, {
    hunter: act.gather(-0.067, 0.06),
    invoker: act.search(0.1, 0.045),
    sage: act.handoff(-0.02, -0.13),
  }),
  play.beat(2.7, {
    hunter: act.gather(),
    invoker: act.walk(0.061, 0.042),
    sage: act.kneel(-0.014, -0.077),
  }),
];

export const rivalsAtTheBuriedSwordSealScene: WorldScene = {
  id: 'rivals-at-the-buried-sword-seal',
  inputs: {
    gathering: { range: 10 },
    participants: { hunter: resident, invoker: resident, sage: resident },
    location: (location) => !location.tags.has('road'),
    weight: encounterWeight([callings.sword, callings.seeker, callings.outlaw], 1.35),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(
            2.3,
            { hunter: act.hit(-0.16, 0.107), invoker: act.cast(0.045, 0.027), sage: act.brace() },
            { kind: 'burst', from: 'invoker', to: 'hunter' },
          ),
          play.beat(2.3, {
            hunter: act.run(-0.085, 0.13),
            invoker: act.walk(0.1, 0.1),
            sage: act.guard(0.035, -0.055),
          }),
          play.beat(
            2.3,
            {
              hunter: act.strike(-0.039, 0.097),
              invoker: act.hit(0.136, 0.115),
              sage: act.brace(),
            },
            { kind: 'slash', from: 'hunter', to: 'invoker' },
          ),
          play.beat(
            2.35,
            {
              hunter: act.guard(-0.044, 0.05),
              invoker: act.cast(0.1, 0.08),
              sage: act.search(0.035, -0.052),
            },
            { kind: 'burst', from: 'invoker', to: 'hunter' },
          ),
          play.beat(
            2.45,
            {
              hunter: act.strike(-0.081, 0.041),
              invoker: act.guard(0.09, 0.063),
              sage: act.brace(),
            },
            { kind: 'slash', from: 'hunter', to: 'invoker' },
          ),
          play.beat(
            2.75,
            {
              hunter: act.hit(-0.135, 0.14),
              invoker: act.guard(0.125, 0.101),
              sage: act.cast(0.031, -0.037),
            },
            { kind: 'burst', from: 'sage', to: 'hunter' },
          ),
          play.beat(2.3, {
            hunter: act.guard(-0.09, 0.14),
            invoker: act.yield(0.115, 0.08),
            sage: act.gather(0.021, -0.021),
          }),
          play.beat(2.5, {
            hunter: act.bow(),
            invoker: act.gather(0.082, 0.084),
            sage: act.lift(),
          }),
          play.beat(2.8, {
            hunter: act.walk(-0.184, 0.15),
            invoker: act.walk(0.18, 0.15),
            sage: act.walk(0.02, -0.18),
          }),
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(
            2.3,
            {
              hunter: act.strike(-0.053, 0.018),
              invoker: act.hit(0.158, 0.118),
              sage: act.hit(0.037, -0.124),
            },
            { kind: 'slash', from: 'hunter', to: 'invoker' },
          ),
          play.beat(2.35, {
            hunter: act.gather(-0.034, 0.028),
            invoker: act.run(0.074, 0.106),
            sage: act.search(),
          }),
          play.beat(
            2.4,
            {
              hunter: act.hit(-0.146, 0.052),
              invoker: act.cast(0.078, 0.07),
              sage: act.guard(0.025, -0.049),
            },
            { kind: 'burst', from: 'invoker', to: 'hunter' },
          ),
          play.beat(2.35, {
            hunter: act.run(-0.083, 0.025),
            invoker: act.guard(0.118, 0.077),
            sage: act.search(0.039, -0.077),
          }),
          play.beat(
            2.45,
            {
              hunter: act.guard(-0.076, 0.023),
              invoker: act.strike(0.042, 0.05),
              sage: act.brace(),
            },
            { kind: 'slash', from: 'invoker', to: 'hunter' },
          ),
          play.beat(
            2.75,
            {
              hunter: act.cast(-0.061, 0.03),
              invoker: act.hit(0.161, 0.122),
              sage: act.guard(0.059, -0.08),
            },
            { kind: 'burst', from: 'hunter', to: 'invoker' },
          ),
          play.beat(2.3, {
            hunter: act.gather(-0.046, 0.015),
            invoker: act.yield(0.155, 0.122),
            sage: act.guard(0.055, -0.07),
          }),
          play.beat(2.5, { hunter: act.lift(), invoker: act.bow(0.139, 0.112), sage: act.bow() }),
          play.beat(2.7, {
            hunter: act.walk(-0.17, 0.06),
            invoker: act.walk(0.2, 0.14),
            sage: act.walk(0.11, -0.16),
          }),
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(
            2.3,
            {
              hunter: act.guard(-0.05, 0.051),
              invoker: act.hit(0.179, 0.093),
              sage: act.cast(0.014, -0.057),
            },
            { kind: 'burst', from: 'sage', to: 'invoker' },
          ),
          play.beat(
            2.35,
            {
              hunter: act.strike(-0.064, 0.019),
              invoker: act.run(0.11, 0.121),
              sage: act.hit(0.068, -0.128),
            },
            { kind: 'slash', from: 'hunter', to: 'sage' },
          ),
          play.beat(
            2.4,
            {
              hunter: act.run(-0.052, 0.047),
              invoker: act.cast(0.075, 0.094),
              sage: act.brace(0.031, -0.081),
            },
            { kind: 'burst', from: 'invoker', to: 'hunter' },
          ),
          play.beat(
            2.35,
            {
              hunter: act.strike(-0.027, 0.063),
              invoker: act.guard(0.091, 0.087),
              sage: act.gather(0.031, -0.047),
            },
            { kind: 'slash', from: 'hunter', to: 'invoker' },
          ),
          play.beat(
            2.45,
            {
              hunter: act.hit(-0.133, 0.095),
              invoker: act.guard(0.077, 0.069),
              sage: act.cast(0.032, -0.042),
            },
            { kind: 'burst', from: 'sage', to: 'hunter' },
          ),
          play.beat(2.75, {
            hunter: act.guard(-0.122, 0.103),
            invoker: act.gather(0.065, 0.033),
            sage: act.kneel(0.028, -0.051),
          }),
          play.beat(2.3, {
            hunter: act.yield(-0.121, 0.097),
            invoker: act.gather(0.056, 0.006),
            sage: act.guard(0.051, -0.071),
          }),
          play.beat(2.4, {
            hunter: act.bow(),
            invoker: act.lift(),
            sage: act.gather(0.05, -0.049),
          }),
          play.beat(2.8, {
            hunter: act.walk(-0.201, 0.1),
            invoker: act.walk(0.187, 0.06),
            sage: act.walk(0.09, -0.181),
          }),
        ]),
      ],
    ),
    rememberEncounter('Rivals at the buried sword seal'),
  ],
};

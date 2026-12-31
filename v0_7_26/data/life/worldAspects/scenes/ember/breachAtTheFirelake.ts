import type { WorldScene } from '../../../../../types/worldScene';
import { breachAtTheFirelakeArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'The hound inside the copper seal',
  { roles: ['invoker', 'hunter', 'beast'], equipment: 'invoker' },
  breachAtTheFirelakeArt,
);

export const breachAtTheFirelakeScene: WorldScene = {
  id: 'cultivation-breach-at-the-firelake',
  inputs: {
    site: play.site,
    participants: { invoker: resident, hunter: resident },
    location: (location) => !location.tags.has('road'),
    features: {
      landmark: (feature) =>
        ['fireLake'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.warden, callings.scribe], 1.35),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          play.beat(2.4, {
            invoker: act.walk(-0.074, 0.024),
            hunter: act.walk(0.17, 0.015),
            beast: act.idle(0.21, -0.05),
          }),
          play.beat(2.1, {
            invoker: act.kneel(-0.074, 0.024),
            hunter: act.walk(0.16, -0.14),
            beast: act.idle(0.21, -0.05),
          }),
          play.beat(1.9, {
            invoker: act.cast(-0.034, 0.009),
            hunter: act.guard(0.17, 0.015),
            beast: act.guard(0.21, -0.05),
          }),
          play.beat(1.35, {
            invoker: act.hit(-0.17, 0.015),
            hunter: act.guard(0.074, -0.024),
            beast: act.leap(0.17, 0.015),
          }),
          play.beat(
            1.6,
            {
              invoker: act.guard(-0.074, 0.024),
              hunter: act.hit(0.074, -0.024),
              beast: act.strike(0.035, -0.011),
            },
            { kind: 'slash', from: 'beast', to: 'hunter' },
          ),
          play.beat(
            1.55,
            {
              invoker: act.cast(-0.034, 0.009),
              hunter: act.brace(0.17, 0.015),
              beast: act.hit(0.035, -0.011),
            },
            { kind: 'burst', from: 'invoker', to: 'beast' },
          ),
          play.beat(2.2, {
            invoker: act.kneel(-0.074, 0.024),
            hunter: act.circle(0.16, -0.14),
            beast: act.run(0.21, -0.05),
          }),
          play.beat(
            1.55,
            {
              invoker: act.guard(-0.034, 0.009),
              hunter: act.strike(0.17, 0.015),
              beast: act.hit(0.21, -0.05),
            },
            { kind: 'slash', from: 'hunter', to: 'beast' },
          ),
          play.beat(2.3, {
            invoker: act.pull(-0.074, 0.024),
            hunter: act.guard(0.074, -0.024),
            beast: act.walk(0.21, -0.05),
          }),
          play.beat(2.1, {
            invoker: act.gather(-0.034, 0.009),
            hunter: act.kneel(0.074, -0.024),
            beast: act.idle(0.21, -0.05),
          }),
          play.beat(2.5, {
            invoker: act.lift(-0.074, 0.024),
            hunter: act.walk(0.17, 0.015),
            beast: act.idle(0.21, -0.05),
          }),
        ]),
      ],
      [
        play.alternative([
          play.beat(2.2, {
            invoker: act.walk(-0.17, 0.015),
            hunter: act.walk(0.16, -0.14),
            beast: act.idle(0.21, -0.05),
          }),
          play.beat(2.1, {
            invoker: act.kneel(-0.074, 0.024),
            hunter: act.gather(0.074, -0.024),
            beast: act.idle(0.21, -0.05),
          }),
          play.beat(2, {
            invoker: act.cast(-0.034, 0.009),
            hunter: act.guard(0.074, -0.024),
            beast: act.guard(0.21, -0.05),
          }),
          play.beat(1.5, {
            invoker: act.hit(-0.17, 0.015),
            hunter: act.guard(0.074, -0.024),
            beast: act.leap(-0.074, 0.024),
          }),
          play.beat(
            1.6,
            {
              invoker: act.hit(-0.17, 0.015),
              hunter: act.guard(0.074, -0.024),
              beast: act.strike(-0.034, 0.009),
            },
            { kind: 'slash', from: 'beast', to: 'invoker' },
          ),
          play.beat(
            1.55,
            {
              invoker: act.guard(-0.074, 0.024),
              hunter: act.strike(0.074, -0.024),
              beast: act.hit(0.035, -0.011),
            },
            { kind: 'slash', from: 'hunter', to: 'beast' },
          ),
          play.beat(2.3, {
            invoker: act.kneel(-0.074, 0.024),
            hunter: act.hit(0.17, 0.015),
            beast: act.leap(0.16, -0.14),
          }),
          play.beat(
            1.65,
            {
              invoker: act.cast(-0.034, 0.009),
              hunter: act.guard(0.17, 0.015),
              beast: act.hit(0.16, -0.14),
            },
            { kind: 'burst', from: 'invoker', to: 'beast' },
          ),
          play.beat(2.4, {
            invoker: act.pull(-0.074, 0.024),
            hunter: act.walk(0.16, -0.14),
            beast: act.run(0.21, -0.05),
          }),
          play.beat(2.2, {
            invoker: act.kneel(-0.074, 0.024),
            hunter: act.gather(0.074, -0.024),
            beast: act.idle(0.21, -0.05),
          }),
          play.beat(2.6, {
            invoker: act.walk(-0.17, 0.015),
            hunter: act.lift(0.17, 0.015),
            beast: act.idle(0.21, -0.05),
          }),
        ]),
      ],
      [
        play.finale([
          play.beat(2.6, {
            invoker: act.walk(-0.15, -0.14),
            hunter: act.walk(0.17, 0.015),
            beast: act.idle(0.21, -0.05),
          }),
          play.beat(2.2, {
            invoker: act.gather(-0.074, 0.024),
            hunter: act.kneel(0.074, -0.024),
            beast: act.idle(0.21, -0.05),
          }),
          play.beat(1.8, {
            invoker: act.cast(-0.034, 0.009),
            hunter: act.guard(0.17, 0.015),
            beast: act.guard(0.21, -0.05),
          }),
          play.beat(1.35, {
            invoker: act.brace(-0.17, 0.015),
            hunter: act.hit(0.074, -0.024),
            beast: act.leap(0.17, 0.015),
          }),
          play.beat(
            1.6,
            {
              invoker: act.guard(-0.074, 0.024),
              hunter: act.guard(0.074, -0.024),
              beast: act.strike(0.035, -0.011),
            },
            { kind: 'slash', from: 'beast', to: 'hunter' },
          ),
          play.beat(
            1.7,
            {
              invoker: act.cast(-0.034, 0.009),
              hunter: act.kneel(0.17, 0.015),
              beast: act.hit(0.035, -0.011),
            },
            { kind: 'burst', from: 'invoker', to: 'beast' },
          ),
          play.beat(2.5, {
            invoker: act.kneel(-0.074, 0.024),
            hunter: act.handoff(0.074, -0.024),
            beast: act.walk(0.16, -0.14),
          }),
          play.beat(
            1.65,
            {
              invoker: act.guard(-0.074, 0.024),
              hunter: act.strike(0.074, -0.024),
              beast: act.guard(0.035, -0.011),
            },
            { kind: 'slash', from: 'hunter', to: 'beast' },
          ),
          play.beat(2.4, {
            invoker: act.pull(-0.074, 0.024),
            hunter: act.kneel(0.17, 0.015),
            beast: act.walk(0.21, -0.05),
          }),
          play.beat(2.3, {
            invoker: act.gather(-0.074, 0.024),
            hunter: act.handoff(0.074, -0.024),
            beast: act.idle(0.21, -0.05),
          }),
          play.beat(2.4, {
            invoker: act.walk(-0.17, 0.015),
            hunter: act.lift(0.17, 0.015),
            beast: act.idle(0.21, -0.05),
          }),
        ]),
      ],
    ),
    rememberEncounter('The hound inside the copper seal'),
  ],
};

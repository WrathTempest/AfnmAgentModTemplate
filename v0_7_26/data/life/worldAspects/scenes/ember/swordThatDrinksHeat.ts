import type { WorldScene } from '../../../../../types/worldScene';
import { swordThatDrinksHeatArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'The sword drinks too much fire',
  { roles: ['forgemaster', 'hunter', 'invoker'], equipment: 'forgemaster' },
  swordThatDrinksHeatArt,
);

export const swordThatDrinksHeatScene: WorldScene = {
  id: 'cultivation-sword-that-drinks-heat',
  inputs: {
    site: play.site,
    participants: { forgemaster: resident, hunter: resident, invoker: resident },
    location: (location) => !location.tags.has('road'),
    features: {
      landmark: (feature) =>
        ['cinderRidge', 'fireLake'].some(
          (tag) => feature.tags.has(tag) || feature.cell.terrain === tag,
        ),
    },
    weight: encounterWeight([callings.smith, callings.sword], 1),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          play.beat(2, {
            forgemaster: act.walk(-0.074, 0.024),
            hunter: act.walk(0.17, 0.015),
            invoker: act.walk(-0.15, -0.14),
          }),
          play.beat(2.1, {
            forgemaster: act.kneel(-0.074, 0.024),
            hunter: act.guard(0.074, -0.024),
            invoker: act.kneel(-0.15, -0.14),
          }),
          play.beat(2.2, {
            forgemaster: act.strike(-0.074, 0.024),
            hunter: act.brace(0.074, -0.024),
            invoker: act.cast(-0.034, 0.009),
          }),
          play.beat(1.8, {
            forgemaster: act.lift(-0.074, 0.024),
            hunter: act.gather(0.074, -0.024),
            invoker: act.point(-0.034, 0.009),
          }),
          play.beat(
            1.4,
            {
              forgemaster: act.hit(-0.17, 0.015),
              hunter: act.guard(0.074, -0.024),
              invoker: act.cast(-0.034, 0.009),
            },
            { kind: 'burst', from: 'invoker', to: 'forgemaster' },
          ),
          play.beat(2.2, {
            forgemaster: act.kneel(-0.074, 0.024),
            hunter: act.lift(0.035, -0.011),
            invoker: act.guard(-0.15, -0.14),
          }),
          play.beat(
            1.55,
            {
              forgemaster: act.guard(-0.034, 0.009),
              hunter: act.strike(0.074, -0.024),
              invoker: act.hit(-0.15, -0.14),
            },
            { kind: 'slash', from: 'hunter', to: 'invoker' },
          ),
          play.beat(2.2, {
            forgemaster: act.pull(-0.034, 0.009),
            hunter: act.guard(0.074, -0.024),
            invoker: act.cast(-0.15, -0.14),
          }),
          play.beat(2.5, {
            forgemaster: act.gather(-0.074, 0.024),
            hunter: act.handoff(0.074, -0.024),
            invoker: act.kneel(-0.15, -0.14),
          }),
          play.beat(2.3, {
            forgemaster: act.lift(-0.17, 0.015),
            hunter: act.walk(0.17, 0.015),
            invoker: act.gather(-0.15, -0.14),
          }),
        ]),
      ],
      [
        play.alternative([
          play.beat(2, {
            forgemaster: act.walk(-0.074, 0.024),
            hunter: act.walk(0.16, -0.14),
            invoker: act.walk(-0.15, -0.14),
          }),
          play.beat(2.2, {
            forgemaster: act.kneel(-0.074, 0.024),
            hunter: act.guard(0.074, -0.024),
            invoker: act.kneel(-0.034, 0.009),
          }),
          play.beat(2.3, {
            forgemaster: act.strike(-0.074, 0.024),
            hunter: act.gather(0.074, -0.024),
            invoker: act.cast(-0.034, 0.009),
          }),
          play.beat(1.6, {
            forgemaster: act.lift(-0.074, 0.024),
            hunter: act.brace(0.035, -0.011),
            invoker: act.hit(-0.15, -0.14),
          }),
          play.beat(
            1.55,
            {
              forgemaster: act.guard(-0.074, 0.024),
              hunter: act.hit(0.17, 0.015),
              invoker: act.cast(-0.034, 0.009),
            },
            { kind: 'burst', from: 'invoker', to: 'hunter' },
          ),
          play.beat(2.1, {
            forgemaster: act.gather(-0.074, 0.024),
            hunter: act.kneel(0.17, 0.015),
            invoker: act.walk(0.035, -0.011),
          }),
          play.beat(
            1.55,
            {
              forgemaster: act.strike(-0.034, 0.009),
              hunter: act.guard(0.074, -0.024),
              invoker: act.cast(0.035, -0.011),
            },
            { kind: 'slash', from: 'forgemaster', to: 'hunter' },
          ),
          play.beat(2.5, {
            forgemaster: act.kneel(-0.074, 0.024),
            hunter: act.lift(0.074, -0.024),
            invoker: act.brace(-0.15, -0.14),
          }),
          play.beat(2.2, {
            forgemaster: act.handoff(-0.034, 0.009),
            hunter: act.handoff(0.074, -0.024),
            invoker: act.gather(-0.15, -0.14),
          }),
          play.beat(2.5, {
            forgemaster: act.walk(-0.17, 0.015),
            hunter: act.lift(0.17, 0.015),
            invoker: act.walk(-0.15, -0.14),
          }),
        ]),
      ],
      [
        play.finale([
          play.beat(2.2, {
            forgemaster: act.walk(-0.074, 0.024),
            hunter: act.walk(0.17, 0.015),
            invoker: act.walk(-0.15, -0.14),
          }),
          play.beat(2.2, {
            forgemaster: act.kneel(-0.074, 0.024),
            hunter: act.kneel(0.074, -0.024),
            invoker: act.guard(-0.15, -0.14),
          }),
          play.beat(2, {
            forgemaster: act.strike(-0.074, 0.024),
            hunter: act.brace(0.074, -0.024),
            invoker: act.cast(-0.034, 0.009),
          }),
          play.beat(1.8, {
            forgemaster: act.handoff(-0.034, 0.009),
            hunter: act.lift(0.074, -0.024),
            invoker: act.point(-0.15, -0.14),
          }),
          play.beat(
            1.55,
            {
              forgemaster: act.guard(-0.074, 0.024),
              hunter: act.cast(0.074, -0.024),
              invoker: act.hit(-0.15, -0.14),
            },
            { kind: 'burst', from: 'hunter', to: 'invoker' },
          ),
          play.beat(2.3, {
            forgemaster: act.gather(-0.074, 0.024),
            hunter: act.kneel(0.074, -0.024),
            invoker: act.guard(-0.15, -0.14),
          }),
          play.beat(
            1.55,
            {
              forgemaster: act.guard(-0.034, 0.009),
              hunter: act.strike(0.074, -0.024),
              invoker: act.guard(-0.15, -0.14),
            },
            { kind: 'slash', from: 'hunter', to: 'invoker' },
          ),
          play.beat(2.4, {
            forgemaster: act.lift(-0.074, 0.024),
            hunter: act.pull(0.074, -0.024),
            invoker: act.cast(-0.15, -0.14),
          }),
          play.beat(2.5, {
            forgemaster: act.gather(-0.074, 0.024),
            hunter: act.handoff(0.035, -0.011),
            invoker: act.bow(-0.15, -0.14),
          }),
          play.beat(2.3, {
            forgemaster: act.walk(-0.17, 0.015),
            hunter: act.walk(0.17, 0.015),
            invoker: act.lift(-0.15, -0.14),
          }),
        ]),
      ],
    ),
    rememberEncounter('The sword drinks too much fire'),
  ],
};

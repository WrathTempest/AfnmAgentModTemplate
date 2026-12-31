import type { WorldScene } from '../../../../../types/worldScene';
import { jadeLoadstarArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'A formation lifts the shattered loadstone',
  { roles: ['rider', 'invoker', 'forgemaster'], equipment: 'rider' },
  jadeLoadstarArt,
);
const closing = [
  play.beat(2.2, {
    rider: act.walk(-0.17, 0.015),
    invoker: act.walk(-0.074, 0.024),
    forgemaster: act.walk(0.17, 0.015),
  }),
];

export const jadeLoadstarScene: WorldScene = {
  id: 'cultivation-jade-loadstar',
  inputs: {
    site: play.site,
    participants: { rider: resident, invoker: resident, forgemaster: resident },
    features: {
      landmark: (feature) =>
        ['openSky'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.smith, callings.scribe], 1),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          play.beat(2.1, {
            rider: act.walk(-0.17, 0.015),
            invoker: act.walk(-0.074, 0.024),
            forgemaster: act.walk(0.17, 0.015),
          }),
          play.beat(2.2, {
            rider: act.kneel(-0.17, 0.015),
            invoker: act.gather(-0.074, 0.024),
            forgemaster: act.kneel(0.074, -0.024),
          }),
          play.beat(2.1, {
            rider: act.fly(-0.15, -0.14),
            invoker: act.cast(-0.034, 0.009),
            forgemaster: act.brace(0.074, -0.024),
          }),
          play.beat(1.75, {
            rider: act.hit(-0.15, 0.13),
            invoker: act.pull(-0.074, 0.024),
            forgemaster: act.cast(0.074, -0.024),
          }),
          play.beat(2, {
            rider: act.fly(0.16, -0.14),
            invoker: act.guard(-0.074, 0.024),
            forgemaster: act.hit(0.17, 0.015),
          }),
          play.beat(2, {
            rider: act.fly(0.17, 0.015),
            invoker: act.cast(-0.074, 0.024),
            forgemaster: act.gather(0.035, -0.011),
          }),
          play.beat(1.7, {
            rider: act.guard(0.17, 0.015),
            invoker: act.cast(-0.034, 0.009),
            forgemaster: act.pull(0.074, -0.024),
          }),
          play.beat(2.4, {
            rider: act.land(0.17, 0.015),
            invoker: act.pull(-0.034, 0.009),
            forgemaster: act.lift(0.074, -0.024),
          }),
          play.beat(2.3, {
            rider: act.gather(0.17, 0.015),
            invoker: act.handoff(-0.034, 0.009),
            forgemaster: act.handoff(0.074, -0.024),
          }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          play.beat(2.3, {
            rider: act.walk(-0.17, 0.015),
            invoker: act.walk(-0.074, 0.024),
            forgemaster: act.walk(0.17, 0.015),
          }),
          play.beat(2.2, {
            rider: act.gather(-0.17, 0.015),
            invoker: act.kneel(-0.074, 0.024),
            forgemaster: act.gather(0.074, -0.024),
          }),
          play.beat(2, {
            rider: act.fly(-0.15, -0.14),
            invoker: act.cast(-0.034, 0.009),
            forgemaster: act.pull(0.074, -0.024),
          }),
          play.beat(1.65, {
            rider: act.hit(-0.15, 0.13),
            invoker: act.brace(-0.074, 0.024),
            forgemaster: act.hit(0.17, 0.015),
          }),
          play.beat(2.1, {
            rider: act.fly(0.16, -0.14),
            invoker: act.cast(-0.074, 0.024),
            forgemaster: act.kneel(0.074, -0.024),
          }),
          play.beat(2, {
            rider: act.fly(0.17, 0.015),
            invoker: act.guard(-0.034, 0.009),
            forgemaster: act.lift(0.074, -0.024),
          }),
          play.beat(
            1.7,
            {
              rider: act.guard(0.17, 0.015),
              invoker: act.hit(-0.074, 0.024),
              forgemaster: act.cast(0.074, -0.024),
            },
            { kind: 'burst', from: 'forgemaster', to: 'invoker' },
          ),
          play.beat(2.2, {
            rider: act.land(0.17, 0.015),
            invoker: act.gather(-0.034, 0.009),
            forgemaster: act.pull(0.074, -0.024),
          }),
          play.beat(2.5, {
            rider: act.handoff(0.17, 0.015),
            invoker: act.lift(-0.074, 0.024),
            forgemaster: act.handoff(0.074, -0.024),
          }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          play.beat(2.1, {
            rider: act.walk(-0.17, 0.015),
            invoker: act.walk(-0.074, 0.024),
            forgemaster: act.walk(0.17, 0.015),
          }),
          play.beat(2.1, {
            rider: act.gather(-0.17, 0.015),
            invoker: act.kneel(-0.074, 0.024),
            forgemaster: act.gather(0.074, -0.024),
          }),
          play.beat(2.2, {
            rider: act.fly(-0.15, -0.14),
            invoker: act.cast(-0.034, 0.009),
            forgemaster: act.guard(0.074, -0.024),
          }),
          play.beat(1.6, {
            rider: act.hit(-0.15, 0.13),
            invoker: act.pull(-0.074, 0.024),
            forgemaster: act.brace(0.074, -0.024),
          }),
          play.beat(2.2, {
            rider: act.fly(0.16, -0.14),
            invoker: act.cast(-0.074, 0.024),
            forgemaster: act.walk(0.17, 0.015),
          }),
          play.beat(2, {
            rider: act.fly(0.17, 0.015),
            invoker: act.brace(-0.034, 0.009),
            forgemaster: act.gather(0.074, -0.024),
          }),
          play.beat(1.6, {
            rider: act.cast(0.17, 0.015),
            invoker: act.guard(-0.074, 0.024),
            forgemaster: act.pull(0.074, -0.024),
          }),
          play.beat(2.2, {
            rider: act.land(0.17, 0.015),
            invoker: act.gather(-0.034, 0.009),
            forgemaster: act.lift(0.074, -0.024),
          }),
          play.beat(2.3, {
            rider: act.lift(0.17, 0.015),
            invoker: act.handoff(-0.034, 0.009),
            forgemaster: act.gather(0.074, -0.024),
          }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('A formation lifts the shattered loadstone'),
  ],
};

import type { WorldScene } from '../../../../../types/worldScene';
import { snowQuenchingAHeartPillArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'Snow quenches the heart pill',
  { roles: ['forgemaster', 'invoker', 'weaver'], equipment: 'forgemaster' },
  snowQuenchingAHeartPillArt,
);
const opening = [
  play.beat(2.4, {
    forgemaster: act.walk(-0.17, 0.015),
    invoker: act.walk(0.17, 0.015),
    weaver: act.walk(-0.15, -0.14),
  }),
  play.beat(2.6, {
    forgemaster: act.kneel(-0.074, 0.024),
    invoker: act.gather(0.074, -0.024),
    weaver: act.guard(-0.15, -0.14),
  }),
  play.beat(2.5, {
    forgemaster: act.cast(-0.074, 0.024),
    invoker: act.cast(0.074, -0.024),
    weaver: act.point(-0.15, -0.14),
  }),
];
const closing = [
  play.beat(2.5, {
    forgemaster: act.gather(-0.074, 0.024),
    invoker: act.handoff(0.074, -0.024),
    weaver: act.lift(-0.034, 0.009),
  }),
  play.beat(2.4, {
    forgemaster: act.walk(-0.17, 0.015),
    invoker: act.walk(0.17, 0.015),
    weaver: act.walk(-0.15, -0.14),
  }),
];

export const snowQuenchingAHeartPillScene: WorldScene = {
  id: 'cultivation-snow-quenching-a-heart-pill',
  inputs: {
    site: play.site,
    participants: { forgemaster: resident, invoker: resident, weaver: resident },
    location: (location) => ['firn'].some((tag) => location.tags.has(tag)),
    features: {
      landmark: (feature) =>
        ['blueIce'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.healer, callings.smith], 1.35),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(
            2.2,
            {
              forgemaster: act.hit(-0.17, 0.015),
              invoker: act.brace(0.074, -0.024),
              weaver: act.cast(-0.15, -0.14),
            },
            { kind: 'burst', from: 'weaver', to: 'forgemaster' },
          ),
          play.beat(2.5, {
            forgemaster: act.run(-0.074, 0.024),
            invoker: act.pull(0.074, -0.024),
            weaver: act.gather(-0.034, 0.009),
          }),
          play.beat(2.6, {
            forgemaster: act.cast(-0.074, 0.024),
            invoker: act.handoff(0.074, -0.024),
            weaver: act.guard(-0.15, -0.14),
          }),
          play.beat(2.5, {
            forgemaster: act.bow(-0.074, 0.024),
            invoker: act.cast(0.074, -0.024),
            weaver: act.pull(-0.034, 0.009),
          }),
          play.beat(2.6, {
            forgemaster: act.lift(-0.074, 0.024),
            invoker: act.kneel(0.074, -0.024),
            weaver: act.handoff(-0.034, 0.009),
          }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(
            2.2,
            {
              forgemaster: act.brace(-0.074, 0.024),
              invoker: act.hit(0.17, 0.015),
              weaver: act.cast(-0.15, -0.14),
            },
            { kind: 'burst', from: 'weaver', to: 'invoker' },
          ),
          play.beat(2.5, {
            forgemaster: act.pull(-0.074, 0.024),
            invoker: act.run(0.074, -0.024),
            weaver: act.gather(-0.034, 0.009),
          }),
          play.beat(2.6, {
            forgemaster: act.cast(-0.074, 0.024),
            invoker: act.guard(0.074, -0.024),
            weaver: act.handoff(-0.034, 0.009),
          }),
          play.beat(2.5, {
            forgemaster: act.bow(-0.074, 0.024),
            invoker: act.cast(0.074, -0.024),
            weaver: act.pull(-0.034, 0.009),
          }),
          play.beat(2.6, {
            forgemaster: act.handoff(-0.074, 0.024),
            invoker: act.lift(0.074, -0.024),
            weaver: act.guard(-0.034, 0.009),
          }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(
            2.2,
            {
              forgemaster: act.hit(-0.17, 0.015),
              invoker: act.cast(0.074, -0.024),
              weaver: act.guard(-0.15, -0.14),
            },
            { kind: 'burst', from: 'invoker', to: 'forgemaster' },
          ),
          play.beat(2.5, {
            forgemaster: act.cast(-0.074, 0.024),
            invoker: act.run(0.17, 0.015),
            weaver: act.gather(-0.034, 0.009),
          }),
          play.beat(2.6, {
            forgemaster: act.pull(-0.074, 0.024),
            invoker: act.cast(0.074, -0.024),
            weaver: act.guard(-0.15, -0.14),
          }),
          play.beat(2.5, {
            forgemaster: act.bow(-0.074, 0.024),
            invoker: act.cast(0.074, -0.024),
            weaver: act.pull(-0.034, 0.009),
          }),
          play.beat(2.6, {
            forgemaster: act.gather(-0.074, 0.024),
            invoker: act.handoff(0.074, -0.024),
            weaver: act.lift(-0.034, 0.009),
          }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('Snow quenches the heart pill'),
  ],
};

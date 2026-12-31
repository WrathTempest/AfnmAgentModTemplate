import type { WorldScene } from '../../../../../types/worldScene';
import { blueBreathInABottleArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'A trapped breath tries to escape',
  { roles: ['invoker', 'elder', 'weaver'], equipment: 'invoker' },
  blueBreathInABottleArt,
);
const opening = [
  play.beat(2.4, {
    invoker: act.walk(-0.17, 0.015),
    elder: act.walk(0.17, 0.015),
    weaver: act.walk(-0.15, -0.14),
  }),
  play.beat(2.6, {
    invoker: act.kneel(-0.074, 0.024),
    elder: act.gather(0.074, -0.024),
    weaver: act.guard(-0.15, -0.14),
  }),
  play.beat(2.5, {
    invoker: act.cast(-0.074, 0.024),
    elder: act.pull(0.074, -0.024),
    weaver: act.handoff(-0.15, -0.14),
  }),
];
const closing = [
  play.beat(2.4, {
    invoker: act.lift(-0.034, 0.009),
    elder: act.gather(0.035, -0.011),
    weaver: act.guard(-0.15, -0.14),
  }),
  play.beat(2.4, {
    invoker: act.walk(-0.17, 0.015),
    elder: act.walk(0.17, 0.015),
    weaver: act.walk(-0.15, -0.14),
  }),
];

export const blueBreathInABottleScene: WorldScene = {
  id: 'cultivation-blue-breath-in-a-bottle',
  inputs: {
    site: play.site,
    participants: { invoker: resident, elder: resident, weaver: resident },
    features: {
      landmark: (feature) =>
        ['windWell'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.healer, callings.seeker], 1.35),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(2.2, {
            invoker: act.hit(-0.17, 0.015),
            elder: act.brace(0.074, -0.024),
            weaver: act.run(-0.15, 0.13),
          }),
          play.beat(2.6, {
            invoker: act.run(-0.074, 0.024),
            elder: act.cast(0.17, 0.015),
            weaver: act.guard(0.074, -0.024),
          }),
          play.beat(
            2.5,
            {
              invoker: act.pull(-0.074, 0.024),
              elder: act.hit(0.17, 0.015),
              weaver: act.cast(-0.15, -0.14),
            },
            { kind: 'burst', from: 'weaver', to: 'elder' },
          ),
          play.beat(2.6, {
            invoker: act.guard(-0.074, 0.024),
            elder: act.cast(0.074, -0.024),
            weaver: act.pull(-0.15, -0.14),
          }),
          play.beat(2.5, {
            invoker: act.kneel(-0.074, 0.024),
            elder: act.handoff(0.074, -0.024),
            weaver: act.lift(-0.15, -0.14),
          }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(2.2, {
            invoker: act.guard(-0.074, 0.024),
            elder: act.hit(0.17, 0.015),
            weaver: act.run(-0.15, 0.13),
          }),
          play.beat(2.6, {
            invoker: act.cast(-0.074, 0.024),
            elder: act.run(0.074, -0.024),
            weaver: act.gather(-0.15, -0.14),
          }),
          play.beat(
            2.5,
            {
              invoker: act.guard(-0.074, 0.024),
              elder: act.strike(0.074, -0.024),
              weaver: act.hit(-0.15, -0.14),
            },
            { kind: 'slash', from: 'elder', to: 'weaver' },
          ),
          play.beat(2.6, {
            invoker: act.guard(-0.074, 0.024),
            elder: act.cast(0.074, -0.024),
            weaver: act.pull(-0.15, -0.14),
          }),
          play.beat(2.5, {
            invoker: act.gather(-0.074, 0.024),
            elder: act.lift(0.074, -0.024),
            weaver: act.handoff(-0.15, -0.14),
          }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2.2, {
            invoker: act.hit(-0.17, 0.015),
            elder: act.pull(0.074, -0.024),
            weaver: act.cast(-0.15, -0.14),
          }),
          play.beat(2.6, {
            invoker: act.fly(-0.074, 0.024),
            elder: act.brace(0.17, 0.015),
            weaver: act.guard(0.074, -0.024),
          }),
          play.beat(
            2.5,
            {
              invoker: act.land(-0.074, 0.024),
              elder: act.cast(0.074, -0.024),
              weaver: act.hit(-0.15, -0.14),
            },
            { kind: 'burst', from: 'elder', to: 'weaver' },
          ),
          play.beat(2.6, {
            invoker: act.guard(-0.074, 0.024),
            elder: act.cast(0.074, -0.024),
            weaver: act.pull(-0.15, -0.14),
          }),
          play.beat(2.5, {
            invoker: act.handoff(-0.074, 0.024),
            elder: act.gather(0.074, -0.024),
            weaver: act.lift(-0.15, -0.14),
          }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('A trapped breath tries to escape'),
  ],
};

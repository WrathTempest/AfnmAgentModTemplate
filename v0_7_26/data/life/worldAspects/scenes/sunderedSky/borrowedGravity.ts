import type { WorldScene } from '../../../../../types/worldScene';
import { borrowedGravityArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'The gulf pulls on a disciple’s meridians',
  { roles: ['invoker', 'scout', 'weaver'], equipment: 'invoker' },
  borrowedGravityArt,
);
const opening = [
  play.beat(2.4, {
    invoker: act.walk(-0.17, 0.015),
    scout: act.walk(0.17, 0.015),
    weaver: act.walk(-0.15, -0.14),
  }),
  play.beat(2.5, {
    invoker: act.meditate(-0.074, 0.024),
    scout: act.kneel(0.074, -0.024),
    weaver: act.gather(-0.15, -0.14),
  }),
  play.beat(2.5, {
    invoker: act.cast(-0.074, 0.024),
    scout: act.brace(0.074, -0.024),
    weaver: act.pull(-0.15, -0.14),
  }),
];
const closing = [
  play.beat(2.6, {
    invoker: act.kneel(-0.074, 0.024),
    scout: act.lift(0.074, -0.024),
    weaver: act.handoff(-0.034, 0.009),
  }),
  play.beat(2.5, {
    invoker: act.bow(-0.074, 0.024),
    scout: act.gather(0.074, -0.024),
    weaver: act.lift(-0.034, 0.009),
  }),
  play.beat(2.4, {
    invoker: act.walk(-0.17, 0.015),
    scout: act.walk(0.17, 0.015),
    weaver: act.walk(-0.15, -0.14),
  }),
];

export const borrowedGravityScene: WorldScene = {
  id: 'cultivation-borrowed-gravity',
  inputs: {
    site: play.site,
    participants: { invoker: resident, scout: resident, weaver: resident },
    features: {
      landmark: (feature) =>
        ['openSky'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.healer, callings.seeker], 1.35),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(2.1, {
            invoker: act.hit(-0.15, 0.13),
            scout: act.fly(0.17, 0.015),
            weaver: act.guard(0.074, -0.024),
          }),
          play.beat(2.5, {
            invoker: act.fly(-0.15, -0.14),
            scout: act.cast(0.074, -0.024),
            weaver: act.pull(-0.034, 0.009),
          }),
          play.beat(2.6, {
            invoker: act.fly(0.16, -0.14),
            scout: act.guard(0.074, -0.024),
            weaver: act.cast(-0.034, 0.009),
          }),
          play.beat(2.5, {
            invoker: act.land(-0.074, 0.024),
            scout: act.cast(0.074, -0.024),
            weaver: act.pull(-0.034, 0.009),
          }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(2.1, {
            invoker: act.fly(-0.15, -0.14),
            scout: act.hit(0.17, 0.015),
            weaver: act.brace(0.074, -0.024),
          }),
          play.beat(2.5, {
            invoker: act.fly(0.16, -0.14),
            scout: act.cast(0.074, -0.024),
            weaver: act.guard(-0.034, 0.009),
          }),
          play.beat(2.6, {
            invoker: act.fly(-0.15, -0.14),
            scout: act.pull(0.074, -0.024),
            weaver: act.cast(-0.034, 0.009),
          }),
          play.beat(2.5, {
            invoker: act.land(-0.034, 0.009),
            scout: act.guard(0.074, -0.024),
            weaver: act.pull(-0.074, 0.024),
          }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2.1, {
            invoker: act.hit(-0.17, 0.015),
            scout: act.fly(-0.074, 0.024),
            weaver: act.pull(-0.15, -0.14),
          }),
          play.beat(2.5, {
            invoker: act.fly(0.16, -0.14),
            scout: act.cast(0.074, -0.024),
            weaver: act.brace(-0.034, 0.009),
          }),
          play.beat(2.6, {
            invoker: act.fly(-0.15, -0.14),
            scout: act.cast(0.074, -0.024),
            weaver: act.guard(-0.034, 0.009),
          }),
          play.beat(2.5, {
            invoker: act.land(-0.074, 0.024),
            scout: act.pull(0.074, -0.024),
            weaver: act.cast(-0.034, 0.009),
          }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('The gulf pulls on a disciple’s meridians'),
  ],
};

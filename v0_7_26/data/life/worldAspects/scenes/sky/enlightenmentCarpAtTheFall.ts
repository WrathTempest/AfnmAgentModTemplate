import type { WorldScene } from '../../../../../types/worldScene';
import { enlightenmentCarpAtTheFallArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'A spirit carp climbs the falling water',
  { roles: ['invoker', 'rider', 'fish'], equipment: 'invoker' },
  enlightenmentCarpAtTheFallArt,
);
const opening = [
  play.beat(2.9, {
    invoker: act.walk(-0.15, 0.018),
    rider: act.walk(0.16, 0.032),
    fish: act.idle(0, 0),
  }),
  play.beat(2.5, {
    invoker: act.lift(-0.065, 0.007),
    rider: act.point(0.29, 0.06),
    fish: act.idle(0, 0),
  }),
  play.beat(2.1, {
    invoker: act.cast(-0.065, 0.007),
    rider: act.leap(0.3, -0.23),
    fish: act.leap(0, 0),
  }),
];
const closing = [
  play.beat(2.7, {
    invoker: act.lift(-0.065, 0.007),
    rider: act.gather(0.16, 0.032),
    fish: act.idle(0, 0),
  }),
  play.beat(2.4, {
    invoker: act.handoff(-0.15, 0.018),
    rider: act.lift(0.16, 0.032),
    fish: act.idle(0, 0),
  }),
  play.beat(2.9, {
    invoker: act.walk(-0.29, 0.05),
    rider: act.walk(0.29, 0.06),
    fish: act.idle(0, 0),
  }),
];

export const enlightenmentCarpAtTheFallScene: WorldScene = {
  id: 'enlightenment-carp-at-the-fall',
  inputs: {
    site: play.site,
    participants: { invoker: resident, rider: resident },
    features: {
      landmark: (feature) =>
        ['isleWater'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.seeker, callings.warden], 2),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(2.8, {
            invoker: act.guard(-0.15, 0.018),
            rider: act.fly(0.063, 0.025),
            fish: act.leap(0.063, 0.025),
          }),
          play.beat(2.5, {
            invoker: act.pull(-0.065, 0.007),
            rider: act.fly(0.29, 0.06),
            fish: act.run(0.063, 0.025),
          }),
          play.beat(2.3, {
            invoker: act.hit(-0.15, 0.018),
            rider: act.land(0.16, 0.032),
            fish: act.leap(0.063, 0.025),
          }),
          play.beat(2.8, {
            invoker: act.kneel(-0.15, 0.018),
            rider: act.gather(0.063, 0.025),
            fish: act.yield(0, 0),
          }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(2.8, {
            invoker: act.hit(-0.29, 0.05),
            rider: act.fly(0.16, 0.032),
            fish: act.leap(-0.065, 0.007),
          }),
          play.beat(2.5, {
            invoker: act.cast(-0.15, 0.018),
            rider: act.hit(0.29, 0.06),
            fish: act.leap(0.29, 0.06),
          }),
          play.beat(2.3, {
            invoker: act.run(-0.29, 0.05),
            rider: act.fly(0.3, -0.23),
            fish: act.strike(0.063, 0.025),
          }),
          play.beat(2.8, {
            invoker: act.pull(-0.065, 0.007),
            rider: act.land(0.063, 0.025),
            fish: act.bow(0, 0),
          }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2.8, {
            invoker: act.kneel(-0.15, 0.018),
            rider: act.guard(0.16, 0.032),
            fish: act.strike(0.29, 0.06),
          }),
          play.beat(2.5, {
            invoker: act.guard(-0.15, 0.018),
            rider: act.fly(0.3, -0.23),
            fish: act.leap(0.063, 0.025),
          }),
          play.beat(2.3, {
            invoker: act.pull(-0.065, 0.007),
            rider: act.fly(0.063, 0.025),
            fish: act.hit(0.16, 0.032),
          }),
          play.beat(2.8, {
            invoker: act.cast(-0.065, 0.007),
            rider: act.land(0.063, 0.025),
            fish: act.leap(-0.065, 0.007),
          }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('A spirit carp climbs the falling water'),
  ],
};

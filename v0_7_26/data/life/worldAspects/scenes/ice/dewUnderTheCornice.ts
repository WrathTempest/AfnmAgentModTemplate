import type { WorldScene } from '../../../../../types/worldScene';
import { dewUnderTheCorniceArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'The last drop under the cornice',
  { roles: ['rider', 'elder', 'scout'], equipment: 'rider' },
  dewUnderTheCorniceArt,
);
const opening = [
  play.beat(2.4, {
    rider: act.walk(-0.17, 0.015),
    elder: act.walk(0.17, 0.015),
    scout: act.walk(-0.15, -0.14),
  }),
  play.beat(2.6, {
    rider: act.kneel(-0.074, 0.024),
    elder: act.lift(0.074, -0.024),
    scout: act.gather(-0.15, -0.14),
  }),
  play.beat(2.5, {
    rider: act.fly(-0.15, -0.14),
    elder: act.cast(0.074, -0.024),
    scout: act.guard(-0.15, -0.14),
  }),
];
const closing = [
  play.beat(2.4, {
    rider: act.bow(-0.074, 0.024),
    elder: act.gather(0.074, -0.024),
    scout: act.lift(-0.034, 0.009),
  }),
  play.beat(2.4, {
    rider: act.walk(-0.17, 0.015),
    elder: act.walk(0.17, 0.015),
    scout: act.walk(-0.15, -0.14),
  }),
];

export const dewUnderTheCorniceScene: WorldScene = {
  id: 'cultivation-dew-under-the-cornice',
  inputs: {
    site: play.site,
    participants: { rider: resident, elder: resident, scout: resident },
    features: {
      landmark: (feature) =>
        ['crevasse'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.healer, callings.seeker], 1),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(2.1, {
            rider: act.hit(-0.15, 0.13),
            elder: act.guard(0.074, -0.024),
            scout: act.pull(-0.034, 0.009),
          }),
          play.beat(2.6, {
            rider: act.fly(0.16, -0.14),
            elder: act.cast(0.074, -0.024),
            scout: act.pull(-0.15, -0.14),
          }),
          play.beat(
            2.5,
            {
              rider: act.fly(-0.15, -0.14),
              elder: act.cast(0.074, -0.024),
              scout: act.hit(-0.034, 0.009),
            },
            { kind: 'burst', from: 'elder', to: 'scout' },
          ),
          play.beat(2.6, {
            rider: act.land(-0.074, 0.024),
            elder: act.pull(0.074, -0.024),
            scout: act.guard(-0.034, 0.009),
          }),
          play.beat(2.5, {
            rider: act.lift(-0.074, 0.024),
            elder: act.handoff(0.074, -0.024),
            scout: act.handoff(-0.15, -0.14),
          }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(2.1, {
            rider: act.guard(-0.15, -0.14),
            elder: act.hit(0.17, 0.015),
            scout: act.pull(-0.034, 0.009),
          }),
          play.beat(2.6, {
            rider: act.fly(0.16, -0.14),
            elder: act.cast(0.074, -0.024),
            scout: act.guard(-0.034, 0.009),
          }),
          play.beat(2.5, {
            rider: act.fly(-0.15, -0.14),
            elder: act.pull(0.074, -0.024),
            scout: act.cast(-0.034, 0.009),
          }),
          play.beat(2.6, {
            rider: act.land(-0.074, 0.024),
            elder: act.pull(0.074, -0.024),
            scout: act.guard(-0.034, 0.009),
          }),
          play.beat(2.5, {
            rider: act.handoff(-0.074, 0.024),
            elder: act.gather(0.074, -0.024),
            scout: act.lift(-0.034, 0.009),
          }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2.1, {
            rider: act.hit(-0.15, 0.13),
            elder: act.cast(0.074, -0.024),
            scout: act.guard(-0.034, 0.009),
          }),
          play.beat(2.6, {
            rider: act.fly(0.16, -0.14),
            elder: act.pull(0.074, -0.024),
            scout: act.cast(-0.15, -0.14),
          }),
          play.beat(2.5, {
            rider: act.fly(-0.15, -0.14),
            elder: act.guard(0.074, -0.024),
            scout: act.cast(-0.034, 0.009),
          }),
          play.beat(2.6, {
            rider: act.land(-0.074, 0.024),
            elder: act.pull(0.074, -0.024),
            scout: act.guard(-0.034, 0.009),
          }),
          play.beat(2.5, {
            rider: act.lift(-0.074, 0.024),
            elder: act.handoff(0.074, -0.024),
            scout: act.gather(-0.034, 0.009),
          }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('The last drop under the cornice'),
  ],
};

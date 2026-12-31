import type { WorldScene } from '../../../../../types/worldScene';
import { westDebtInThePuppetHeartArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'A wooden heart takes the rider’s wound',
  { roles: ['rider', 'forgemaster', 'weaver'], equipment: 'rider' },
  westDebtInThePuppetHeartArt,
);
const opening = [
  play.beat(2.7, {
    rider: act.walk(-0.15, 0.018),
    forgemaster: act.walk(0.16, 0.032),
    weaver: act.walk(0, -0.28),
  }),
  play.beat(2.7, {
    rider: act.gather(-0.065, 0.007),
    forgemaster: act.lift(0.16, 0.032),
    weaver: act.point(0, -0.28),
  }),
  play.beat(2.6, {
    rider: act.hit(-0.15, 0.018),
    forgemaster: act.guard(0.16, 0.032),
    weaver: act.guard(0, -0.28),
  }),
  play.beat(2.8, {
    rider: act.kneel(-0.15, 0.018),
    forgemaster: act.kneel(0.063, 0.025),
    weaver: act.cast(0, -0.28),
  }),
];
const closing = [
  play.beat(2.8, {
    rider: act.lift(-0.15, 0.018),
    forgemaster: act.pull(0.063, 0.025),
    weaver: act.gather(0, -0.28),
  }),
  play.beat(3, {
    rider: act.bow(-0.15, 0.018),
    forgemaster: act.guard(0.063, 0.025),
    weaver: act.lift(0, -0.28),
  }),
  play.beat(2.8, {
    rider: act.handoff(-0.15, 0.018),
    forgemaster: act.gather(0.063, 0.025),
    weaver: act.bow(0, -0.28),
  }),
  play.beat(2.7, {
    rider: act.walk(-0.15, 0.018),
    forgemaster: act.walk(0.16, 0.032),
    weaver: act.walk(0, -0.28),
  }),
];

export const westDebtInThePuppetHeartScene: WorldScene = {
  id: 'west-debt-in-the-puppet-heart',
  inputs: {
    site: play.site,
    participants: { rider: resident, forgemaster: resident, weaver: resident },
    location: (location) => !location.tags.has('road'),
    features: {
      landmark: (feature) =>
        ['fateThorn'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.smith, callings.healer, callings.sword], 1.35),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(2.7, {
            rider: act.brace(-0.15, 0.018),
            forgemaster: act.hit(0.16, 0.032),
            weaver: act.pull(0, -0.28),
          }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(2.7, {
            rider: act.hit(-0.15, 0.018),
            forgemaster: act.brace(0.16, 0.032),
            weaver: act.cast(0, -0.28),
          }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2.7, {
            rider: act.kneel(-0.15, 0.018),
            forgemaster: act.guard(0.16, 0.032),
            weaver: act.lift(0, -0.28),
          }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('A wooden heart takes the rider’s wound'),
  ],
};

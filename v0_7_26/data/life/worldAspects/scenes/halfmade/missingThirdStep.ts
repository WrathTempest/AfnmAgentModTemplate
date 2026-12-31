import type { WorldScene } from '../../../../../types/worldScene';
import { missingThirdStepArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'The third stair has no weight',
  { roles: ['scout', 'rider', 'scribe'], equipment: 'scout' },
  missingThirdStepArt,
);
const opening = [
  play.beat(2.2, {
    scout: act.walk(-0.074, 0.024),
    rider: act.walk(0.16, -0.14),
    scribe: act.walk(-0.15, 0.13),
  }),
  play.beat(2.3, {
    scout: act.search(-0.034, 0.009),
    rider: act.guard(0.16, -0.14),
    scribe: act.kneel(-0.074, 0.024),
  }),
  play.beat(2.6, {
    scout: act.leap(0.035, -0.011),
    rider: act.point(0.16, -0.14),
    scribe: act.cast(-0.074, 0.024),
  }),
  play.beat(2, {
    scout: act.hit(0.074, -0.024),
    rider: act.fly(0.17, 0.015),
    scribe: act.brace(-0.074, 0.024),
  }),
];
const closing = [
  play.beat(2.3, {
    scout: act.handoff(-0.074, 0.024),
    rider: act.lift(0.16, -0.14),
    scribe: act.gather(-0.034, 0.009),
  }),
  play.beat(2.4, {
    scout: act.walk(-0.17, 0.015),
    rider: act.walk(0.17, 0.015),
    scribe: act.walk(-0.15, -0.14),
  }),
];

export const missingThirdStepScene: WorldScene = {
  id: 'cultivation-missing-third-step',
  inputs: {
    site: play.site,
    participants: { scout: resident, rider: resident, scribe: resident },
    features: {
      landmark: (feature) =>
        ['unfinishedScarp'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.courier, callings.seeker, callings.scribe], 1),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(2.2, {
            scout: act.down(0.074, -0.024),
            rider: act.fly(0.21, -0.05),
            scribe: act.cast(-0.034, 0.009),
          }),
          play.beat(2.6, {
            scout: act.gather(0.035, -0.011),
            rider: act.fly(0.17, 0.015),
            scribe: act.gather(-0.074, 0.024),
          }),
          play.beat(2.2, {
            scout: act.leap(-0.074, 0.024),
            rider: act.land(0.16, -0.14),
            scribe: act.cast(-0.034, 0.009),
          }),
          play.beat(2.5, {
            scout: act.kneel(-0.074, 0.024),
            rider: act.bow(0.16, -0.14),
            scribe: act.gather(-0.034, 0.009),
          }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(2.2, {
            scout: act.pull(0.074, -0.024),
            rider: act.fly(0.21, -0.05),
            scribe: act.lift(-0.074, 0.024),
          }),
          play.beat(2.6, {
            scout: act.guard(0.074, -0.024),
            rider: act.fly(0.16, -0.14),
            scribe: act.cast(-0.034, 0.009),
          }),
          play.beat(2.2, {
            scout: act.leap(0.21, -0.05),
            rider: act.guard(0.16, -0.14),
            scribe: act.cast(-0.034, 0.009),
          }),
          play.beat(2.5, {
            scout: act.lift(0.035, -0.011),
            rider: act.land(0.17, 0.015),
            scribe: act.kneel(-0.074, 0.024),
          }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2.2, {
            scout: act.leap(0.21, -0.05),
            rider: act.fly(0.17, 0.015),
            scribe: act.kneel(-0.034, 0.009),
          }),
          play.beat(2.6, {
            scout: act.brace(0.21, -0.05),
            rider: act.fly(0.21, -0.05),
            scribe: act.pull(-0.074, 0.024),
          }),
          play.beat(2.2, {
            scout: act.leap(0.074, -0.024),
            rider: act.fly(0.17, 0.015),
            scribe: act.cast(-0.034, 0.009),
          }),
          play.beat(2.5, {
            scout: act.kneel(0.074, -0.024),
            rider: act.land(0.17, 0.015),
            scribe: act.lift(-0.074, 0.024),
          }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('The third stair has no weight'),
  ],
};

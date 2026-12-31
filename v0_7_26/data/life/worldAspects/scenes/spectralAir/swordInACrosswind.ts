import type { WorldScene } from '../../../../../types/worldScene';
import { swordInACrosswindArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'A disciple learns to cut across the wind',
  { roles: ['rider', 'scout', 'sage'], equipment: 'rider' },
  swordInACrosswindArt,
);
const opening = [
  play.beat(2.3, {
    rider: act.walk(-0.17, 0.015),
    scout: act.walk(0.17, 0.015),
    sage: act.walk(-0.15, 0.13),
  }),
  play.beat(2.5, {
    rider: act.fly(-0.17, 0.015),
    scout: act.guard(0.074, -0.024),
    sage: act.kneel(-0.15, 0.13),
  }),
  play.beat(2.5, {
    rider: act.fly(-0.074, 0.024),
    scout: act.point(0.074, -0.024),
    sage: act.cast(-0.15, -0.14),
  }),
];
const closing = [
  play.beat(2.4, {
    rider: act.walk(-0.17, 0.015),
    scout: act.walk(0.15, 0.15),
    sage: act.walk(-0.15, -0.14),
  }),
];

export const swordInACrosswindScene: WorldScene = {
  id: 'cultivation-sword-in-a-crosswind',
  inputs: {
    site: play.site,
    participants: { rider: resident, scout: resident, sage: resident },
    features: {
      landmark: (feature) =>
        ['windWell'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.sword, callings.seeker], 1),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(2.2, {
            rider: act.hit(-0.15, 0.13),
            scout: act.guard(0.17, 0.015),
            sage: act.pull(-0.15, -0.14),
          }),
          play.beat(2.5, {
            rider: act.fly(-0.15, -0.14),
            scout: act.fly(0.17, 0.015),
            sage: act.cast(0.074, -0.024),
          }),
          play.beat(2.6, {
            rider: act.fly(-0.034, 0.009),
            scout: act.fly(0.16, -0.14),
            sage: act.brace(0.074, -0.024),
          }),
          play.beat(2.5, {
            rider: act.circle(-0.074, 0.024),
            scout: act.fly(0.074, -0.024),
            sage: act.cast(0.16, -0.14),
          }),
          play.beat(2.5, {
            rider: act.land(-0.074, 0.024),
            scout: act.fly(0.17, 0.015),
            sage: act.gather(0.074, -0.024),
          }),
          play.beat(2.5, {
            rider: act.lift(-0.074, 0.024),
            scout: act.land(0.17, 0.015),
            sage: act.handoff(0.035, -0.011),
          }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(2.2, {
            rider: act.guard(-0.074, 0.024),
            scout: act.hit(0.17, 0.015),
            sage: act.cast(-0.15, -0.14),
          }),
          play.beat(2.5, {
            rider: act.fly(-0.074, 0.024),
            scout: act.fly(0.16, -0.14),
            sage: act.cast(0.074, -0.024),
          }),
          play.beat(2.6, {
            rider: act.fly(-0.034, 0.009),
            scout: act.fly(0.16, -0.14),
            sage: act.brace(0.074, -0.024),
          }),
          play.beat(2.5, {
            rider: act.fly(-0.15, -0.14),
            scout: act.circle(0.17, 0.015),
            sage: act.pull(0.074, -0.024),
          }),
          play.beat(2.5, {
            rider: act.fly(0.17, 0.015),
            scout: act.land(0.074, -0.024),
            sage: act.gather(-0.074, 0.024),
          }),
          play.beat(2.5, {
            rider: act.land(-0.034, 0.009),
            scout: act.gather(0.074, -0.024),
            sage: act.handoff(-0.074, 0.024),
          }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2.2, {
            rider: act.hit(-0.15, 0.13),
            scout: act.fly(0.074, -0.024),
            sage: act.brace(-0.15, 0.13),
          }),
          play.beat(2.5, {
            rider: act.fly(-0.15, -0.14),
            scout: act.fly(0.16, -0.14),
            sage: act.pull(0.074, -0.024),
          }),
          play.beat(2.6, {
            rider: act.fly(0.16, -0.14),
            scout: act.guard(0.074, -0.024),
            sage: act.cast(-0.074, 0.024),
          }),
          play.beat(2.5, {
            rider: act.circle(-0.034, 0.009),
            scout: act.fly(-0.15, -0.14),
            sage: act.cast(0.074, -0.024),
          }),
          play.beat(2.5, {
            rider: act.land(-0.074, 0.024),
            scout: act.land(0.17, 0.015),
            sage: act.gather(0.074, -0.024),
          }),
          play.beat(2.5, {
            rider: act.lift(-0.074, 0.024),
            scout: act.land(0.17, 0.015),
            sage: act.handoff(0.035, -0.011),
          }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('A disciple learns to cut across the wind'),
  ],
};

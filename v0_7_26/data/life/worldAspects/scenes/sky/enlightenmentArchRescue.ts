import type { WorldScene } from '../../../../../types/worldScene';
import { enlightenmentArchRescueArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { courier, encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'A sword cord catches a falling pilgrim',
  { roles: ['weaver', 'rider', 'porter'], equipment: 'porter' },
  enlightenmentArchRescueArt,
);
const opening = [
  play.beat(2.85, {
    weaver: act.walk(-0.15, 0.018),
    rider: act.walk(0.16, 0.032),
    porter: act.walk(0.063, 0.025),
  }),
  play.beat(2.55, {
    weaver: act.kneel(-0.065, 0.007),
    rider: act.point(0.063, 0.025),
    porter: act.walk(0.16, 0.032),
  }),
  play.beat(2.45, {
    weaver: act.cast(-0.065, 0.007),
    rider: act.guard(0.29, 0.06),
    porter: act.hit(0.16, 0.032),
  }),
];
const closing = [
  play.beat(2.6, {
    weaver: act.gather(-0.15, 0.018),
    rider: act.guard(0.063, 0.025),
    porter: act.kneel(0.16, 0.032),
  }),
  play.beat(2.7, {
    weaver: act.handoff(-0.065, 0.007),
    rider: act.bow(0.16, 0.032),
    porter: act.lift(0.063, 0.025),
  }),
  play.beat(2.95, {
    weaver: act.walk(-0.29, 0.05),
    rider: act.walk(0.29, 0.06),
    porter: act.walk(0.16, 0.032),
  }),
];

export const enlightenmentArchRescueScene: WorldScene = {
  id: 'enlightenment-arch-rescue',
  inputs: {
    gathering: { courier: true },
    site: play.site,
    participants: { porter: courier, weaver: resident, rider: resident },
    features: {
      landmark: (feature) =>
        ['skyChasm'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.courier, callings.sword, callings.warden], 1.35),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(2.7, {
            weaver: act.pull(-0.15, 0.018),
            rider: act.fly(0.063, 0.025),
            porter: act.down(0.063, 0.025),
          }),
          play.beat(2.6, {
            weaver: act.brace(-0.15, 0.018),
            rider: act.fly(0.16, 0.032),
            porter: act.pull(0.063, 0.025),
          }),
          play.beat(2.65, {
            weaver: act.lift(-0.065, 0.007),
            rider: act.gather(0.063, 0.025),
            porter: act.kneel(0.063, 0.025),
          }),
          play.beat(2.55, {
            weaver: act.pull(-0.15, 0.018),
            rider: act.land(0.063, 0.025),
            porter: act.leap(0.16, 0.032),
          }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(2.7, {
            weaver: act.brace(-0.15, 0.018),
            rider: act.leap(0.16, 0.032),
            porter: act.hit(0.063, 0.025),
          }),
          play.beat(2.6, {
            weaver: act.pull(-0.065, 0.007),
            rider: act.fly(0.29, 0.06),
            porter: act.guard(0.063, 0.025),
          }),
          play.beat(2.65, {
            weaver: act.kneel(-0.15, 0.018),
            rider: act.lift(0.16, 0.032),
            porter: act.pull(0.063, 0.025),
          }),
          play.beat(2.55, {
            weaver: act.brace(-0.15, 0.018),
            rider: act.fly(0.063, 0.025),
            porter: act.leap(0.16, 0.032),
          }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2.7, {
            weaver: act.hit(-0.29, 0.05),
            rider: act.fly(0.3, -0.23),
            porter: act.leap(0.063, 0.025),
          }),
          play.beat(2.6, {
            weaver: act.cast(-0.065, 0.007),
            rider: act.fly(0.063, 0.025),
            porter: act.down(0.063, 0.025),
          }),
          play.beat(2.65, {
            weaver: act.pull(-0.15, 0.018),
            rider: act.gather(0.063, 0.025),
            porter: act.kneel(0.063, 0.025),
          }),
          play.beat(2.55, {
            weaver: act.lift(-0.065, 0.007),
            rider: act.land(0.063, 0.025),
            porter: act.gather(0.16, 0.032),
          }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('A sword cord catches a falling pilgrim'),
  ],
};

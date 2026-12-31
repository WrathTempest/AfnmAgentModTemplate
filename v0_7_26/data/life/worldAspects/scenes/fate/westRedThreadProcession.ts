import type { WorldScene } from '../../../../../types/worldScene';
import { westRedThreadProcessionArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'The red thread pulls its bearers together',
  { roles: ['rider', 'weaver', 'elder'], equipment: 'rider' },
  westRedThreadProcessionArt,
);
const opening = [
  play.beat(2.7, {
    rider: act.walk(-0.15, 0.018),
    weaver: act.walk(0.16, 0.032),
    elder: act.walk(0, -0.28),
  }),
  play.beat(2.7, {
    rider: act.lift(-0.15, 0.018),
    weaver: act.gather(0.16, 0.032),
    elder: act.search(0, -0.28),
  }),
  play.beat(2.9, {
    rider: act.hit(-0.29, 0.05),
    weaver: act.hit(0.29, 0.06),
    elder: act.point(0, -0.28),
  }),
  play.beat(2.7, {
    rider: act.pull(-0.29, 0.05),
    weaver: act.pull(0.29, 0.06),
    elder: act.guard(0, -0.28),
  }),
];
const closing = [
  play.beat(2.9, {
    rider: act.circle(-0.15, 0.018),
    weaver: act.walk(0.16, 0.032),
    elder: act.cast(0, -0.28),
  }),
  play.beat(2.7, {
    rider: act.handoff(-0.065, 0.007),
    weaver: act.handoff(0.063, 0.025),
    elder: act.lift(-0.15, 0.018),
  }),
  play.beat(2.8, {
    rider: act.bow(-0.15, 0.018),
    weaver: act.bow(0.16, 0.032),
    elder: act.gather(0, -0.28),
  }),
  play.beat(2.7, {
    rider: act.walk(-0.15, 0.018),
    weaver: act.walk(0.16, 0.032),
    elder: act.bow(0, -0.28),
  }),
];

export const westRedThreadProcessionScene: WorldScene = {
  id: 'west-red-thread-procession',
  inputs: {
    gathering: { range: 10 },
    site: play.site,
    participants: { rider: resident, weaver: resident, elder: resident },
    location: (location) => !location.tags.has('road'),
    features: {
      landmark: (feature) =>
        ['fateThorn'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.scribe, callings.seeker], 1.35),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(3, {
            rider: act.hit(-0.065, 0.007),
            weaver: act.hit(0.063, 0.025),
            elder: act.run(-0.15, 0.018),
          }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(3, {
            rider: act.leap(0.063, 0.025),
            weaver: act.hit(-0.065, 0.007),
            elder: act.run(-0.15, 0.018),
          }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(3, {
            rider: act.hit(-0.065, 0.007),
            weaver: act.leap(0.063, 0.025),
            elder: act.guard(0, -0.28),
          }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('The red thread pulls its bearers together'),
  ],
};

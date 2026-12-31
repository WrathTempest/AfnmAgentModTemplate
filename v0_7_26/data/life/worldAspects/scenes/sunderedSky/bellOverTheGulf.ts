import type { WorldScene } from '../../../../../types/worldScene';
import { bellOverTheGulfArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'A bell summons its scattered fragments',
  { roles: ['forgemaster', 'weaver', 'rider'], equipment: 'forgemaster' },
  bellOverTheGulfArt,
);
const opening = [
  play.beat(2.4, {
    forgemaster: act.walk(-0.17, 0.015),
    weaver: act.walk(0.17, 0.015),
    rider: act.walk(-0.15, -0.14),
  }),
  play.beat(2.6, {
    forgemaster: act.gather(-0.074, 0.024),
    weaver: act.kneel(0.074, -0.024),
    rider: act.guard(-0.15, -0.14),
  }),
  play.beat(2.5, {
    forgemaster: act.strike(-0.074, 0.024),
    weaver: act.pull(0.074, -0.024),
    rider: act.point(-0.15, -0.14),
  }),
];
const closing = [
  play.beat(2.5, {
    forgemaster: act.lift(-0.074, 0.024),
    weaver: act.bow(0.17, 0.015),
    rider: act.gather(-0.15, -0.14),
  }),
  play.beat(2.4, {
    forgemaster: act.walk(-0.17, 0.015),
    weaver: act.walk(0.17, 0.015),
    rider: act.walk(-0.15, -0.14),
  }),
];

export const bellOverTheGulfScene: WorldScene = {
  id: 'cultivation-bell-over-the-gulf',
  inputs: {
    site: play.site,
    participants: { forgemaster: resident, weaver: resident, rider: resident },
    features: {
      landmark: (feature) =>
        ['openSky'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.smith, callings.seeker], 1.35),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(2.3, {
            forgemaster: act.hit(-0.17, 0.015),
            weaver: act.brace(0.074, -0.024),
            rider: act.fly(0, -0.16),
          }),
          play.beat(2.6, {
            forgemaster: act.strike(-0.074, 0.024),
            weaver: act.cast(0.074, -0.024),
            rider: act.fly(0.16, -0.14),
          }),
          play.beat(2.5, {
            forgemaster: act.guard(-0.074, 0.024),
            weaver: act.pull(0.074, -0.024),
            rider: act.fly(-0.15, -0.14),
          }),
          play.beat(2.5, {
            forgemaster: act.gather(-0.034, 0.009),
            weaver: act.cast(0.074, -0.024),
            rider: act.land(-0.15, -0.14),
          }),
          play.beat(2.5, {
            forgemaster: act.handoff(-0.034, 0.009),
            weaver: act.lift(0.035, -0.011),
            rider: act.pull(-0.15, -0.14),
          }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(2.3, {
            forgemaster: act.guard(-0.074, 0.024),
            weaver: act.hit(0.17, 0.015),
            rider: act.fly(0.16, -0.14),
          }),
          play.beat(2.6, {
            forgemaster: act.cast(-0.074, 0.024),
            weaver: act.pull(0.074, -0.024),
            rider: act.fly(0, -0.16),
          }),
          play.beat(2.5, {
            forgemaster: act.guard(-0.074, 0.024),
            weaver: act.pull(0.074, -0.024),
            rider: act.fly(-0.15, -0.14),
          }),
          play.beat(2.5, {
            forgemaster: act.lift(-0.034, 0.009),
            weaver: act.gather(0.074, -0.024),
            rider: act.land(0.16, -0.14),
          }),
          play.beat(2.5, {
            forgemaster: act.handoff(-0.034, 0.009),
            weaver: act.handoff(0.035, -0.011),
            rider: act.lift(-0.15, -0.14),
          }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2.3, {
            forgemaster: act.hit(-0.17, 0.015),
            weaver: act.kneel(0.074, -0.024),
            rider: act.fly(-0.15, -0.14),
          }),
          play.beat(2.6, {
            forgemaster: act.strike(-0.074, 0.024),
            weaver: act.brace(0.074, -0.024),
            rider: act.fly(0.16, -0.14),
          }),
          play.beat(2.5, {
            forgemaster: act.cast(-0.074, 0.024),
            weaver: act.guard(0.074, -0.024),
            rider: act.circle(-0.15, -0.14),
          }),
          play.beat(2.5, {
            forgemaster: act.handoff(-0.034, 0.009),
            weaver: act.cast(0.074, -0.024),
            rider: act.land(0.16, -0.14),
          }),
          play.beat(2.5, {
            forgemaster: act.gather(-0.034, 0.009),
            weaver: act.pull(0.035, -0.011),
            rider: act.lift(-0.15, -0.14),
          }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('A bell summons its scattered fragments'),
  ],
};

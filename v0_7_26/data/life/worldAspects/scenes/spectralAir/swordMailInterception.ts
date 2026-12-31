import type { WorldScene } from '../../../../../types/worldScene';
import { swordMailInterceptionArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import {
  courier,
  encounterWeight,
  oneOf,
  rememberEncounter,
  resident,
  wound,
} from '../shared/encounters';

const play = performance(
  'The snatched sword dispatch',
  { roles: ['rider', 'scout', 'hunter'], equipment: 'rider' },
  swordMailInterceptionArt,
);
const opening = [
  play.beat(2.1, {
    rider: act.fly(-0.15, -0.14),
    scout: act.fly(0.15, 0.15),
    hunter: act.fly(0.28, -0.25),
  }),
];

export const swordMailInterceptionScene: WorldScene = {
  id: 'cultivation-sword-mail-interception',
  inputs: {
    gathering: { courier: true, hostile: ['hunter'] },
    site: play.site,
    participants: { rider: courier, scout: resident, hunter: resident },
    features: {
      landmark: (feature) =>
        ['windstone', 'windWell'].some(
          (tag) => feature.tags.has(tag) || feature.cell.terrain === tag,
        ),
    },
    weight: encounterWeight([callings.outlaw, callings.courier, callings.sword], 1.35),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(2, {
            rider: act.fly(-0.074, 0.024),
            scout: act.fly(0.17, 0.015),
            hunter: act.fly(0.16, -0.14),
          }),
          play.beat(
            1.55,
            {
              rider: act.hit(-0.15, 0.13),
              scout: act.guard(0.074, -0.024),
              hunter: act.strike(-0.034, 0.009),
            },
            { kind: 'slash', from: 'hunter', to: 'rider' },
          ),
          play.beat(1.9, {
            rider: act.fly(-0.17, 0.015),
            scout: act.fly(0.15, 0.15),
            hunter: act.fly(0.17, 0.015),
          }),
          play.beat(
            1.6,
            {
              rider: act.cast(-0.074, 0.024),
              scout: act.hit(0.15, 0.15),
              hunter: act.guard(0.17, 0.015),
            },
            { kind: 'burst', from: 'rider', to: 'scout' },
          ),
          play.beat(2.2, {
            rider: act.fly(-0.15, -0.14),
            scout: act.fly(0.16, -0.14),
            hunter: act.circle(0.17, 0.015),
          }),
          play.beat(
            1.55,
            {
              rider: act.guard(-0.074, 0.024),
              scout: act.strike(0.035, -0.011),
              hunter: act.hit(0.074, -0.024),
            },
            { kind: 'slash', from: 'scout', to: 'hunter' },
          ),
          play.beat(2.1, {
            rider: act.fly(0.17, 0.015),
            scout: act.fly(0.16, -0.14),
            hunter: act.land(0.15, 0.15),
          }),
          play.beat(2.4, {
            rider: act.handoff(0.17, 0.015),
            scout: act.fly(0.074, -0.024),
            hunter: act.gather(0.15, 0.15),
          }),
          play.beat(2.3, {
            rider: act.fly(-0.15, -0.14),
            scout: act.fly(0.16, -0.14),
            hunter: act.land(0.17, 0.015),
          }),
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(2.2, {
            rider: act.fly(-0.074, 0.024),
            scout: act.fly(0.17, 0.015),
            hunter: act.fly(0.16, -0.14),
          }),
          play.beat(
            1.5,
            {
              rider: act.hit(-0.15, 0.13),
              scout: act.brace(0.074, -0.024),
              hunter: act.strike(-0.034, 0.009),
            },
            { kind: 'slash', from: 'hunter', to: 'rider' },
          ),
          play.beat(1.9, {
            rider: act.fly(-0.17, 0.015),
            scout: act.fly(0.15, 0.15),
            hunter: act.fly(0.17, 0.015),
          }),
          play.beat(
            1.6,
            {
              rider: act.guard(-0.17, 0.015),
              scout: act.strike(0.035, -0.011),
              hunter: act.hit(0.074, -0.024),
            },
            { kind: 'slash', from: 'scout', to: 'hunter' },
          ),
          play.beat(1.9, {
            rider: act.fly(-0.15, 0.13),
            scout: act.land(0.15, 0.15),
            hunter: act.fly(0.17, 0.015),
          }),
          play.beat(
            1.5,
            {
              rider: act.cast(-0.074, 0.024),
              scout: act.guard(0.15, 0.15),
              hunter: act.hit(0.17, 0.015),
            },
            { kind: 'burst', from: 'rider', to: 'hunter' },
          ),
          play.beat(2.2, {
            rider: act.fly(0.074, -0.024),
            scout: act.gather(0.15, 0.15),
            hunter: act.land(0.16, -0.14),
          }),
          play.beat(2.2, {
            rider: act.land(0.17, 0.015),
            scout: act.lift(0.15, 0.15),
            hunter: act.kneel(0.16, -0.14),
          }),
          play.beat(2.1, {
            rider: act.fly(0.16, -0.14),
            scout: act.fly(0.15, 0.15),
            hunter: act.walk(0.17, 0.015),
          }),
        ]),
      ],
      [
        play.finale(
          [
            ...opening,
            play.beat(2, {
              rider: act.fly(-0.074, 0.024),
              scout: act.fly(0.17, 0.015),
              hunter: act.fly(0.16, -0.14),
            }),
            play.beat(
              1.5,
              {
                rider: act.guard(-0.074, 0.024),
                scout: act.hit(0.15, 0.15),
                hunter: act.strike(0.074, -0.024),
              },
              { kind: 'slash', from: 'hunter', to: 'scout' },
            ),
            play.beat(
              2,
              {
                rider: act.cast(-0.074, 0.024),
                scout: act.fly(0.15, 0.15),
                hunter: act.hit(0.16, -0.14),
              },
              { kind: 'burst', from: 'rider', to: 'hunter' },
            ),
            play.beat(
              1.65,
              {
                rider: act.fly(-0.15, -0.14),
                scout: act.guard(0.17, 0.015),
                hunter: act.strike(0.074, -0.024),
              },
              { kind: 'slash', from: 'hunter', to: 'scout' },
            ),
            play.beat(2.1, {
              rider: act.fly(-0.074, 0.024),
              scout: act.land(0.15, 0.15),
              hunter: act.fly(0.17, 0.015),
            }),
            play.beat(
              1.55,
              {
                rider: act.cast(-0.074, 0.024),
                scout: act.gather(0.15, 0.15),
                hunter: act.hit(0.17, 0.015),
              },
              { kind: 'burst', from: 'rider', to: 'hunter' },
            ),
            play.beat(2.3, {
              rider: act.fly(0.17, 0.015),
              scout: act.lift(0.15, 0.15),
              hunter: act.land(0.16, -0.14),
            }),
            play.beat(2.3, {
              rider: act.land(0.074, -0.024),
              scout: act.handoff(0.15, 0.15),
              hunter: act.kneel(0.16, -0.14),
            }),
            play.beat(2.2, {
              rider: act.fly(-0.15, -0.14),
              scout: act.fly(0.15, 0.15),
              hunter: act.walk(0.17, 0.015),
            }),
          ],
          wound('hunter', 'rider'),
        ),
      ],
    ),
    rememberEncounter('The snatched sword dispatch'),
  ],
};

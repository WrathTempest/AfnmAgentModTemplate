import type { WorldScene } from '../../../../../types/worldScene';
import { redSashAmbushArt } from './illustrations';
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
  'The wounded escort draws a blade',
  { roles: ['rider', 'porter', 'hunter', 'scout'], equipment: 'porter' },
  redSashAmbushArt,
);

export const redSashAmbushScene: WorldScene = {
  id: 'red-sash-ambush',
  inputs: {
    gathering: { courier: true, hostile: ['hunter', 'scout'] },
    participants: { porter: courier, rider: resident, hunter: resident, scout: resident },
    weight: encounterWeight([callings.outlaw, callings.courier, callings.warden], 1),
  },
  steps: [
    ...oneOf(
      [
        play.opening(
          [
            ...play.phrase(
              play.beat(2.2, {
                rider: act.walk(-0.195, 0.035),
                porter: act.walk(-0.065, 0.032),
                hunter: act.down(0.07, 0.015),
                scout: act.search(0.152, -0.121),
              }),
              play.beat(1.4, {
                rider: act.point(),
                porter: act.kneel(0.07, 0.015),
                hunter: act.down(),
                scout: act.walk(0.192, -0.012),
              }),
              play.beat(1.1, {
                rider: act.walk(-0.065, 0.032),
                porter: act.handoff(),
                hunter: act.lift(),
                scout: act.run(0.07, 0.015),
              }),
            ),
            ...play.phrase(
              play.beat(
                1.15,
                {
                  rider: act.guard(),
                  porter: act.hit(-0.04, -0.051),
                  hunter: act.strike(-0.065, 0.032),
                  scout: act.run(0.192, -0.012),
                },
                { kind: 'slash', from: 'hunter', to: 'porter' },
              ),
              play.beat(
                1.25,
                {
                  rider: act.strike(),
                  porter: act.kneel(),
                  hunter: act.hit(0.07, 0.015),
                  scout: act.run(0.152, -0.121),
                },
                { kind: 'slash', from: 'rider', to: 'hunter' },
              ),
              play.beat(1.65, {
                rider: act.run(0.192, -0.012),
                porter: act.run(-0.195, 0.035),
                hunter: act.run(0.192, -0.012),
                scout: act.circle(0.024, 0.19),
              }),
            ),
            ...play.phrase(
              play.beat(
                1.25,
                {
                  rider: act.cast(),
                  porter: act.lift(),
                  hunter: act.hit(0.156, 0.123),
                  scout: act.strike(-0.065, 0.032),
                },
                { kind: 'burst', from: 'rider', to: 'hunter' },
              ),
              play.beat(1.5, {
                rider: act.guard(),
                porter: act.run(-0.065, 0.032),
                hunter: act.down(),
                scout: act.gather(-0.065, 0.032),
              }),
              play.beat(
                1.55,
                {
                  rider: act.hit(0.07, 0.015),
                  porter: act.guard(),
                  hunter: act.walk(0.07, 0.015),
                  scout: act.run(0.024, 0.19),
                },
                { kind: 'slash', from: 'scout', to: 'rider' },
              ),
            ),
            ...play.phrase(
              play.beat(1.4, {
                rider: act.leap(0.156, 0.123),
                porter: act.run(-0.195, 0.035),
                hunter: act.strike(-0.065, 0.032),
                scout: act.run(-0.148, 0.122),
              }),
              play.beat(
                1.2,
                {
                  rider: act.strike(),
                  porter: act.brace(),
                  hunter: act.hit(0.152, -0.121),
                  scout: act.guard(),
                },
                { kind: 'slash', from: 'rider', to: 'hunter' },
              ),
              play.beat(
                1.45,
                {
                  rider: act.hit(0.156, 0.123),
                  porter: act.cast(),
                  hunter: act.run(0, -0.19),
                  scout: act.strike(0.07, 0.015),
                },
                { kind: 'slash', from: 'scout', to: 'rider' },
              ),
            ),
            ...play.phrase(
              play.beat(
                1.25,
                {
                  rider: act.cast(),
                  porter: act.point(),
                  hunter: act.run(-0.151, -0.114),
                  scout: act.hit(-0.04, -0.051),
                },
                { kind: 'burst', from: 'rider', to: 'scout' },
              ),
              play.beat(1.55, {
                rider: act.gather(),
                porter: act.run(-0.065, 0.032),
                hunter: act.run(-0.32, -0.205),
                scout: act.yield(-0.148, 0.122),
              }),
              play.beat(1.65, {
                rider: act.handoff(),
                porter: act.gather(),
                hunter: act.walk(-0.32, -0.205),
                scout: act.run(-0.31, 0.19),
              }),
            ),
            ...play.phrase(
              play.beat(1.65, {
                rider: act.guard(),
                porter: act.lift(),
                hunter: act.walk(-0.32, -0.205),
                scout: act.walk(-0.31, 0.19),
              }),
              play.beat(1.9, {
                rider: act.walk(-0.151, -0.114),
                porter: act.walk(-0.195, 0.035),
                hunter: act.walk(0.04, -0.32),
                scout: act.walk(-0.025, 0.32),
              }),
              play.beat(1.55, {
                rider: act.walk(-0.4, 0.015),
                porter: act.walk(-0.32, -0.205),
                hunter: act.walk(-0.32, -0.205),
                scout: act.walk(-0.31, 0.19),
              }),
            ),
          ],
          wound('scout', 'rider'),
        ),
      ],
      [
        play.alternative([
          ...play.phrase(
            play.beat(2, {
              rider: act.walk(-0.065, 0.032),
              porter: act.walk(-0.148, 0.122),
              hunter: act.down(0.07, 0.015),
              scout: act.walk(0.192, -0.012),
            }),
            play.beat(1.55, {
              rider: act.search(),
              porter: act.walk(0.07, 0.015),
              hunter: act.kneel(),
              scout: act.beckon(),
            }),
            play.beat(1.15, {
              rider: act.guard(),
              porter: act.handoff(),
              hunter: act.lift(),
              scout: act.run(0.07, 0.015),
            }),
          ),
          ...play.phrase(
            play.beat(
              1.35,
              {
                rider: act.hit(-0.195, 0.035),
                porter: act.yield(-0.148, 0.122),
                hunter: act.strike(-0.065, 0.032),
                scout: act.run(0.024, 0.19),
              },
              { kind: 'slash', from: 'hunter', to: 'rider' },
            ),
            play.beat(1.4, {
              rider: act.guard(),
              porter: act.kneel(),
              hunter: act.run(0.07, 0.015),
              scout: act.brace(0.192, -0.012),
            }),
            play.beat(1.65, {
              rider: act.run(-0.151, -0.114),
              porter: act.lift(),
              hunter: act.handoff(),
              scout: act.gather(),
            }),
          ),
          ...play.phrase(
            play.beat(1.5, {
              rider: act.cast(),
              porter: act.guard(),
              hunter: act.pull(0.07, 0.015),
              scout: act.run(0.156, 0.123),
            }),
            play.beat(1.25, {
              rider: act.guard(),
              porter: act.point(),
              hunter: act.hit(0.192, -0.012),
              scout: act.hit(0.024, 0.19),
            }),
            play.beat(
              1.7,
              {
                rider: act.run(0.07, 0.015),
                porter: act.gather(0.156, 0.123),
                hunter: act.strike(0.024, 0.19),
                scout: act.hit(-0.148, 0.122),
              },
              { kind: 'slash', from: 'hunter', to: 'scout' },
            ),
          ),
          ...play.phrase(
            play.beat(
              1.3,
              {
                rider: act.strike(),
                porter: act.brace(),
                hunter: act.hit(0.156, 0.123),
                scout: act.run(-0.065, 0.032),
              },
              { kind: 'slash', from: 'rider', to: 'hunter' },
            ),
            play.beat(
              1.35,
              {
                rider: act.hit(-0.151, -0.114),
                porter: act.cast(),
                hunter: act.guard(),
                scout: act.strike(),
              },
              { kind: 'slash', from: 'scout', to: 'rider' },
            ),
            play.beat(
              1.65,
              {
                rider: act.run(0.07, 0.015),
                porter: act.run(0.156, 0.123),
                hunter: act.hit(0.024, 0.19),
                scout: act.brace(),
              },
              { kind: 'burst', from: 'porter', to: 'hunter' },
            ),
          ),
          ...play.phrase(
            play.beat(
              1.35,
              {
                rider: act.cast(),
                porter: act.gather(),
                hunter: act.run(0.39, 0.028),
                scout: act.hit(-0.195, 0.035),
              },
              { kind: 'burst', from: 'rider', to: 'scout' },
            ),
            play.beat(1.65, {
              rider: act.walk(-0.065, 0.032),
              porter: act.lift(),
              hunter: act.walk(0.3, -0.195),
              scout: act.run(-0.31, 0.19),
            }),
            play.beat(1.6, {
              rider: act.bow(),
              porter: act.walk(0.07, 0.015),
              hunter: act.run(0.39, 0.028),
              scout: act.walk(-0.4, 0.015),
            }),
          ),
          ...play.phrase(
            play.beat(2, {
              rider: act.walk(-0.195, 0.035),
              porter: act.walk(0.152, -0.121),
              hunter: act.walk(0.3, -0.195),
              scout: act.walk(-0.31, 0.19),
            }),
            play.beat(2.1, {
              rider: act.walk(-0.4, 0.015),
              porter: act.walk(0.39, 0.028),
              hunter: act.walk(0.04, -0.32),
              scout: act.walk(-0.025, 0.32),
            }),
          ),
        ]),
      ],
      [
        play.finale([
          ...play.phrase(
            play.beat(2.1, {
              rider: act.fly(-0.151, -0.114),
              porter: act.walk(-0.065, 0.032),
              hunter: act.down(0.07, 0.015),
              scout: act.walk(0.156, 0.123),
            }),
            play.beat(1.5, {
              rider: act.fly(0, -0.19),
              porter: act.kneel(0.07, 0.015),
              hunter: act.kneel(),
              scout: act.run(0.07, 0.015),
            }),
            play.beat(
              1.15,
              {
                rider: act.fly(0.152, -0.121),
                porter: act.hit(-0.04, -0.051),
                hunter: act.strike(-0.065, 0.032),
                scout: act.gather(),
              },
              { kind: 'slash', from: 'hunter', to: 'porter' },
            ),
          ),
          ...play.phrase(
            play.beat(1.5, {
              rider: act.fly(0.07, 0.015),
              porter: act.hit(-0.148, 0.122),
              hunter: act.run(0.192, -0.012),
              scout: act.run(-0.065, 0.032),
            }),
            play.beat(
              1.3,
              {
                rider: act.land(-0.065, 0.032),
                porter: act.guard(),
                hunter: act.guard(),
                scout: act.hit(0.07, 0.015),
              },
              { kind: 'slash', from: 'rider', to: 'scout' },
            ),
            play.beat(1.55, {
              rider: act.gather(),
              porter: act.run(-0.195, 0.035),
              hunter: act.strike(0.07, 0.015),
              scout: act.run(0, -0.19),
            }),
          ),
          ...play.phrase(
            play.beat(
              1.25,
              {
                rider: act.guard(),
                porter: act.kneel(),
                hunter: act.strike(-0.065, 0.032),
                scout: act.guard(),
              },
              { kind: 'slash', from: 'hunter', to: 'rider' },
            ),
            play.beat(
              1.35,
              {
                rider: act.cast(),
                porter: act.run(-0.065, 0.032),
                hunter: act.hit(0.192, -0.012),
                scout: act.run(0.07, 0.015),
              },
              { kind: 'burst', from: 'rider', to: 'hunter' },
            ),
            play.beat(
              1.8,
              {
                rider: act.hit(-0.151, -0.114),
                porter: act.brace(),
                hunter: act.walk(0.07, 0.015),
                scout: act.strike(),
              },
              { kind: 'slash', from: 'scout', to: 'rider' },
            ),
          ),
          ...play.phrase(
            play.beat(1.4, {
              rider: act.leap(-0.065, 0.032),
              porter: act.run(-0.195, 0.035),
              hunter: act.guard(),
              scout: act.run(0.192, -0.012),
            }),
            play.beat(
              1.4,
              {
                rider: act.land(0.07, 0.015),
                porter: act.guard(),
                hunter: act.hit(0.024, 0.19),
                scout: act.strike(0.192, -0.012),
              },
              { kind: 'slash', from: 'rider', to: 'hunter' },
            ),
            play.beat(
              1.5,
              {
                rider: act.cast(),
                porter: act.point(),
                hunter: act.run(0.156, 0.123),
                scout: act.hit(0.07, 0.015),
              },
              { kind: 'burst', from: 'rider', to: 'scout' },
            ),
          ),
          ...play.phrase(
            play.beat(1.4, {
              rider: act.lift(),
              porter: act.run(-0.065, 0.032),
              hunter: act.run(0.3, 0.205),
              scout: act.yield(-0.195, 0.035),
            }),
            play.beat(1.65, {
              rider: act.handoff(),
              porter: act.gather(),
              hunter: act.walk(0.39, 0.028),
              scout: act.run(-0.4, 0.015),
            }),
            play.beat(1.65, {
              rider: act.fly(0, -0.19),
              porter: act.lift(),
              hunter: act.run(0.39, 0.028),
              scout: act.walk(-0.31, 0.19),
            }),
          ),
          ...play.phrase(
            play.beat(2.1, {
              rider: act.fly(0.3, -0.195),
              porter: act.walk(-0.151, -0.114),
              hunter: act.walk(0.39, 0.028),
              scout: act.walk(-0.31, 0.19),
            }),
            play.beat(2, {
              rider: act.walk(0.152, -0.121),
              porter: act.walk(-0.4, 0.015),
              hunter: act.walk(0.3, -0.195),
              scout: act.walk(-0.4, 0.015),
            }),
          ),
        ]),
      ],
    ),
    rememberEncounter('The wounded escort draws a blade'),
  ],
};

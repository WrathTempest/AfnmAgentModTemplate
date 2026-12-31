import type { WorldScene } from '../../../../../types/worldScene';
import { swordThatRefusedArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident, wound } from '../shared/encounters';

const play = performance(
  'The sword chooses another hand',
  { roles: ['rider', 'porter', 'hunter'], equipment: 'rider' },
  swordThatRefusedArt,
);

export const swordThatRefusedScene: WorldScene = {
  id: 'sword-that-refused',
  inputs: {
    gathering: { range: 10, hostile: ['hunter'] },
    participants: { rider: resident, porter: resident, hunter: resident },
    weight: encounterWeight([callings.sword, callings.outlaw, callings.seeker], 2),
  },
  steps: [
    ...oneOf(
      [
        play.opening(
          [
            ...play.phrase(
              play.beat(1.9, {
                rider: act.walk(-0.065, 0.032),
                porter: act.walk(-0.148, 0.122),
                hunter: act.walk(0.192, -0.012),
              }),
              play.beat(1.45, {
                rider: act.lift(),
                porter: act.run(0.07, 0.015),
                hunter: act.beckon(),
              }),
              play.beat(1.45, {
                rider: act.cast(),
                porter: act.gather(),
                hunter: act.walk(0.152, -0.121),
              }),
            ),
            ...play.phrase(
              play.beat(1.5, {
                rider: act.hit(-0.195, 0.035),
                porter: act.search(),
                hunter: act.strike(0.07, 0.015),
              }),
              play.beat(1.35, {
                rider: act.leap(0, -0.19),
                porter: act.lift(),
                hunter: act.guard(),
              }),
              play.beat(1.55, {
                rider: act.land(-0.065, 0.032),
                porter: act.guard(),
                hunter: act.hit(0.192, -0.012),
              }),
            ),
            ...play.phrase(
              play.beat(
                1.35,
                {
                  rider: act.walk(-0.04, -0.051),
                  porter: act.strike(0.07, 0.015),
                  hunter: act.hit(0.152, -0.121),
                },
                { kind: 'slash', from: 'porter', to: 'hunter' },
              ),
              play.beat(1.4, {
                rider: act.guard(),
                porter: act.yield(-0.148, 0.122),
                hunter: act.run(0.192, -0.012),
              }),
              play.beat(1.6, {
                rider: act.run(0.07, 0.015),
                porter: act.guard(),
                hunter: act.cast(0.152, -0.121),
              }),
            ),
            ...play.phrase(
              play.beat(
                1.4,
                { rider: act.strike(), porter: act.guard(), hunter: act.hit(0.192, -0.012) },
                { kind: 'slash', from: 'rider', to: 'hunter' },
              ),
              play.beat(
                1.25,
                {
                  rider: act.hit(-0.195, 0.035),
                  porter: act.leap(-0.065, 0.032),
                  hunter: act.strike(0.07, 0.015),
                },
                { kind: 'slash', from: 'hunter', to: 'rider' },
              ),
              play.beat(1.7, {
                rider: act.kneel(),
                porter: act.land(-0.04, -0.051),
                hunter: act.run(0.152, -0.121),
              }),
            ),
            ...play.phrase(
              play.beat(
                1.4,
                { rider: act.guard(), porter: act.cast(), hunter: act.hit(0.192, -0.012) },
                { kind: 'burst', from: 'porter', to: 'hunter' },
              ),
              play.beat(1.6, {
                rider: act.walk(-0.065, 0.032),
                porter: act.lift(),
                hunter: act.yield(0.39, 0.028),
              }),
              play.beat(1.6, {
                rider: act.bow(),
                porter: act.guard(),
                hunter: act.walk(0.39, 0.028),
              }),
            ),
            ...play.phrase(
              play.beat(2, {
                rider: act.walk(-0.195, 0.035),
                porter: act.walk(0.152, -0.121),
                hunter: act.walk(0.3, -0.195),
              }),
              play.beat(2.1, {
                rider: act.walk(-0.4, 0.015),
                porter: act.walk(0.39, 0.028),
                hunter: act.walk(0.04, -0.32),
              }),
            ),
          ],
          wound('hunter', 'porter'),
        ),
      ],
      [
        play.alternative([
          ...play.phrase(
            play.beat(2, {
              rider: act.walk(-0.195, 0.035),
              porter: act.walk(-0.065, 0.032),
              hunter: act.walk(0.192, -0.012),
            }),
            play.beat(1.45, {
              rider: act.lift(),
              porter: act.beckon(),
              hunter: act.walk(0.07, 0.015),
            }),
            play.beat(1.4, { rider: act.handoff(), porter: act.point(), hunter: act.gather() }),
          ),
          ...play.phrase(
            play.beat(1.4, {
              rider: act.hit(-0.151, -0.114),
              porter: act.guard(),
              hunter: act.lift(),
            }),
            play.beat(1.3, {
              rider: act.run(-0.065, 0.032),
              porter: act.pull(),
              hunter: act.hit(0.192, -0.012),
            }),
            play.beat(1.65, {
              rider: act.brace(),
              porter: act.walk(-0.04, -0.051),
              hunter: act.run(0.152, -0.121),
            }),
          ),
          ...play.phrase(
            play.beat(1.4, {
              rider: act.lift(),
              porter: act.walk(-0.195, 0.035),
              hunter: act.cast(),
            }),
            play.beat(
              1.35,
              {
                rider: act.guard(),
                porter: act.hit(-0.148, 0.122),
                hunter: act.strike(-0.065, 0.032),
              },
              { kind: 'slash', from: 'hunter', to: 'porter' },
            ),
            play.beat(1.65, {
              rider: act.run(0.07, 0.015),
              porter: act.kneel(),
              hunter: act.guard(),
            }),
          ),
          ...play.phrase(
            play.beat(
              1.3,
              { rider: act.strike(), porter: act.lift(), hunter: act.hit(0.192, -0.012) },
              { kind: 'slash', from: 'rider', to: 'hunter' },
            ),
            play.beat(1.4, {
              rider: act.yield(-0.065, 0.032),
              porter: act.run(0.07, 0.015),
              hunter: act.cast(0.152, -0.121),
            }),
            play.beat(
              1.6,
              { rider: act.guard(), porter: act.strike(), hunter: act.hit(0.192, -0.012) },
              { kind: 'slash', from: 'porter', to: 'hunter' },
            ),
          ),
          ...play.phrase(
            play.beat(
              1.35,
              { rider: act.cast(), porter: act.guard(), hunter: act.hit(0.156, 0.123) },
              { kind: 'burst', from: 'rider', to: 'hunter' },
            ),
            play.beat(1.8, {
              rider: act.lift(),
              porter: act.run(-0.195, 0.035),
              hunter: act.run(0.39, 0.028),
            }),
            play.beat(1.55, { rider: act.bow(), porter: act.bow(), hunter: act.walk(0.3, 0.205) }),
          ),
          ...play.phrase(
            play.beat(2, {
              rider: act.walk(-0.32, -0.205),
              porter: act.walk(-0.4, 0.015),
              hunter: act.walk(0.3, 0.205),
            }),
            play.beat(2.1, {
              rider: act.walk(0.04, -0.32),
              porter: act.walk(-0.151, -0.114),
              hunter: act.walk(0.39, 0.028),
            }),
          ),
        ]),
      ],
      [
        play.finale([
          ...play.phrase(
            play.beat(2, {
              rider: act.walk(-0.065, 0.032),
              porter: act.walk(-0.195, 0.035),
              hunter: act.walk(0.152, -0.121),
            }),
            play.beat(1.4, { rider: act.pull(), porter: act.kneel(), hunter: act.point() }),
            play.beat(1.3, {
              rider: act.yield(-0.195, 0.035),
              porter: act.search(),
              hunter: act.gather(0.07, 0.015),
            }),
          ),
          ...play.phrase(
            play.beat(1.55, {
              rider: act.hit(-0.148, 0.122),
              porter: act.run(-0.065, 0.032),
              hunter: act.lift(),
            }),
            play.beat(1.35, {
              rider: act.guard(),
              porter: act.handoff(),
              hunter: act.strike(0.07, 0.015),
            }),
            play.beat(1.5, {
              rider: act.walk(-0.065, 0.032),
              porter: act.yield(-0.04, -0.051),
              hunter: act.run(0.192, -0.012),
            }),
          ),
          ...play.phrase(
            play.beat(
              1.45,
              { rider: act.hit(-0.195, 0.035), porter: act.leap(0.07, 0.015), hunter: act.cast() },
              { kind: 'burst', from: 'hunter', to: 'rider' },
            ),
            play.beat(1.5, {
              rider: act.kneel(),
              porter: act.lift(),
              hunter: act.hit(0.192, -0.012),
            }),
            play.beat(
              1.4,
              {
                rider: act.walk(-0.065, 0.032),
                porter: act.strike(0.07, 0.015),
                hunter: act.guard(),
              },
              { kind: 'slash', from: 'porter', to: 'hunter' },
            ),
          ),
          ...play.phrase(
            play.beat(
              1.3,
              {
                rider: act.hit(-0.148, 0.122),
                porter: act.guard(),
                hunter: act.strike(-0.065, 0.032),
              },
              { kind: 'slash', from: 'hunter', to: 'porter' },
            ),
            play.beat(1.65, {
              rider: act.kneel(),
              porter: act.leap(0, -0.19),
              hunter: act.run(0.152, -0.121),
            }),
            play.beat(1.5, {
              rider: act.walk(-0.065, 0.032),
              porter: act.land(0.07, 0.015),
              hunter: act.brace(),
            }),
          ),
          ...play.phrase(
            play.beat(
              1.4,
              { rider: act.point(), porter: act.cast(), hunter: act.hit(0.192, -0.012) },
              { kind: 'burst', from: 'porter', to: 'hunter' },
            ),
            play.beat(1.6, { rider: act.bow(), porter: act.lift(), hunter: act.run(0.39, 0.028) }),
            play.beat(1.55, {
              rider: act.handoff(),
              porter: act.gather(),
              hunter: act.walk(0.3, -0.195),
            }),
          ),
          ...play.phrase(
            play.beat(2, {
              rider: act.walk(-0.195, 0.035),
              porter: act.walk(0.152, -0.121),
              hunter: act.walk(0.39, 0.028),
            }),
            play.beat(2, {
              rider: act.walk(-0.32, -0.205),
              porter: act.walk(0.39, 0.028),
              hunter: act.walk(0.3, -0.195),
            }),
          ),
        ]),
      ],
    ),
    rememberEncounter('The sword chooses another hand'),
  ],
};

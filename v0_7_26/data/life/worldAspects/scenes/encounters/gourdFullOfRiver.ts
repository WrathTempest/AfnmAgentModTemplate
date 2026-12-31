import type { WorldScene } from '../../../../../types/worldScene';
import { gourdFullOfRiverArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { courier, encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'A river answers the gourd',
  {
    roles: ['porter', 'invoker', 'riverSpirit'],
    equipment: 'porter',
    looks: { riverSpirit: 'river-spirit' },
  },
  gourdFullOfRiverArt,
);

export const gourdFullOfRiverScene: WorldScene = {
  id: 'gourd-full-of-river',
  inputs: {
    gathering: { courier: true },
    participants: { porter: courier, invoker: resident },
    weight: encounterWeight([callings.courier, callings.seeker], 1.35),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...play.phrase(
            play.beat(2, {
              porter: act.walk(-0.065, 0.032),
              invoker: act.walk(0.192, -0.012),
              riverSpirit: act.idle(0, 0),
            }),
            play.beat(1.45, { porter: act.lift(), invoker: act.kneel(), riverSpirit: act.idle() }),
            play.beat(1.25, {
              porter: act.hit(-0.195, 0.035),
              invoker: act.run(0.07, 0.015),
              riverSpirit: act.idle(),
            }),
          ),
          ...play.phrase(
            play.beat(1.45, {
              porter: act.pull(),
              invoker: act.hit(0.192, -0.012),
              riverSpirit: act.rise(0, 0),
            }),
            play.beat(1.5, {
              porter: act.brace(),
              invoker: act.run(0.152, -0.121),
              riverSpirit: act.leap(0.07, 0.015),
            }),
            play.beat(1.45, {
              porter: act.yield(-0.148, 0.122),
              invoker: act.cast(),
              riverSpirit: act.circle(0, 0),
            }),
          ),
          ...play.phrase(
            play.beat(1.35, {
              porter: act.hit(-0.195, 0.035),
              invoker: act.guard(),
              riverSpirit: act.strike(-0.065, 0.032),
            }),
            play.beat(1.55, {
              porter: act.run(-0.065, 0.032),
              invoker: act.walk(0.152, -0.121),
              riverSpirit: act.circle(0.024, 0.19),
            }),
            play.beat(
              1.4,
              { porter: act.brace(), invoker: act.cast(), riverSpirit: act.hit(-0.04, -0.051) },
              { kind: 'burst', from: 'invoker', to: 'riverSpirit' },
            ),
          ),
          ...play.phrase(
            play.beat(1.65, {
              porter: act.pull(),
              invoker: act.lift(),
              riverSpirit: act.leap(0.07, 0.015),
            }),
            play.beat(1.35, {
              porter: act.hit(-0.148, 0.122),
              invoker: act.kneel(),
              riverSpirit: act.guard(),
            }),
            play.beat(1.65, {
              porter: act.run(-0.065, 0.032),
              invoker: act.cast(),
              riverSpirit: act.run(0, 0),
            }),
          ),
          ...play.phrase(
            play.beat(1.5, { porter: act.lift(), invoker: act.pull(), riverSpirit: act.kneel() }),
            play.beat(1.6, { porter: act.brace(), invoker: act.gather(), riverSpirit: act.down() }),
            play.beat(1.7, { porter: act.search(), invoker: act.bow(), riverSpirit: act.idle() }),
          ),
          ...play.phrase(
            play.beat(1.9, {
              porter: act.gather(),
              invoker: act.walk(0.152, -0.121),
              riverSpirit: act.idle(),
            }),
            play.beat(1.6, { porter: act.lift(), invoker: act.cast(), riverSpirit: act.idle() }),
            play.beat(1.9, {
              porter: act.walk(-0.4, 0.015),
              invoker: act.walk(0.39, 0.028),
              riverSpirit: act.idle(),
            }),
          ),
        ]),
      ],
      [
        play.alternative([
          ...play.phrase(
            play.beat(2, {
              porter: act.walk(-0.065, 0.032),
              invoker: act.walk(-0.148, 0.122),
              riverSpirit: act.idle(0.024, 0.19),
            }),
            play.beat(1.4, { porter: act.lift(), invoker: act.point(), riverSpirit: act.idle() }),
            play.beat(1.4, {
              porter: act.yield(-0.195, 0.035),
              invoker: act.run(0.07, 0.015),
              riverSpirit: act.idle(),
            }),
          ),
          ...play.phrase(
            play.beat(1.4, {
              porter: act.hit(-0.151, -0.114),
              invoker: act.brace(),
              riverSpirit: act.rise(0.024, 0.19),
            }),
            play.beat(1.5, {
              porter: act.run(-0.195, 0.035),
              invoker: act.hit(0.156, 0.123),
              riverSpirit: act.run(0.07, 0.015),
            }),
            play.beat(1.45, {
              porter: act.brace(),
              invoker: act.run(-0.065, 0.032),
              riverSpirit: act.circle(0.024, 0.19),
            }),
          ),
          ...play.phrase(
            play.beat(1.4, {
              porter: act.pull(),
              invoker: act.cast(),
              riverSpirit: act.run(0.152, -0.121),
            }),
            play.beat(1.35, {
              porter: act.hit(-0.195, 0.035),
              invoker: act.hit(0.192, -0.012),
              riverSpirit: act.strike(-0.065, 0.032),
            }),
            play.beat(1.65, {
              porter: act.run(-0.065, 0.032),
              invoker: act.kneel(),
              riverSpirit: act.leap(0.024, 0.19),
            }),
          ),
          ...play.phrase(
            play.beat(1.55, {
              porter: act.lift(),
              invoker: act.walk(0.07, 0.015),
              riverSpirit: act.guard(),
            }),
            play.beat(
              1.3,
              {
                porter: act.yield(-0.151, -0.114),
                invoker: act.cast(),
                riverSpirit: act.hit(-0.04, -0.051),
              },
              { kind: 'burst', from: 'invoker', to: 'riverSpirit' },
            ),
            play.beat(1.7, {
              porter: act.run(-0.065, 0.032),
              invoker: act.pull(),
              riverSpirit: act.kneel(0.024, 0.19),
            }),
          ),
          ...play.phrase(
            play.beat(1.5, {
              porter: act.brace(),
              invoker: act.gather(),
              riverSpirit: act.pull(0, 0),
            }),
            play.beat(1.55, { porter: act.lift(), invoker: act.cast(), riverSpirit: act.down() }),
            play.beat(1.55, { porter: act.bow(), invoker: act.kneel(), riverSpirit: act.idle() }),
          ),
          ...play.phrase(
            play.beat(1.95, {
              porter: act.gather(),
              invoker: act.handoff(),
              riverSpirit: act.idle(),
            }),
            play.beat(1.65, { porter: act.lift(), invoker: act.bow(), riverSpirit: act.idle() }),
            play.beat(1.9, {
              porter: act.walk(-0.32, -0.205),
              invoker: act.walk(0.39, 0.028),
              riverSpirit: act.idle(),
            }),
          ),
        ]),
      ],
      [
        play.finale([
          ...play.phrase(
            play.beat(2, {
              porter: act.walk(-0.065, 0.032),
              invoker: act.walk(0.192, -0.012),
              riverSpirit: act.idle(0, 0),
            }),
            play.beat(1.45, {
              porter: act.drink(),
              invoker: act.search(),
              riverSpirit: act.idle(),
            }),
            play.beat(1.3, {
              porter: act.hit(-0.148, 0.122),
              invoker: act.run(0.07, 0.015),
              riverSpirit: act.idle(),
            }),
          ),
          ...play.phrase(
            play.beat(1.45, {
              porter: act.guard(),
              invoker: act.cast(),
              riverSpirit: act.rise(0, 0),
            }),
            play.beat(1.5, {
              porter: act.run(-0.195, 0.035),
              invoker: act.yield(0.152, -0.121),
              riverSpirit: act.leap(0.07, 0.015),
            }),
            play.beat(1.4, {
              porter: act.lift(),
              invoker: act.run(0.07, 0.015),
              riverSpirit: act.bow(),
            }),
          ),
          ...play.phrase(
            play.beat(1.45, {
              porter: act.yield(-0.148, 0.122),
              invoker: act.cast(),
              riverSpirit: act.circle(0.156, 0.123),
            }),
            play.beat(1.3, {
              porter: act.kneel(),
              invoker: act.hit(0.152, -0.121),
              riverSpirit: act.strike(0.07, 0.015),
            }),
            play.beat(1.65, {
              porter: act.walk(-0.065, 0.032),
              invoker: act.brace(),
              riverSpirit: act.gather(-0.04, -0.051),
            }),
          ),
          ...play.phrase(
            play.beat(1.45, {
              porter: act.lift(),
              invoker: act.handoff(),
              riverSpirit: act.guard(),
            }),
            play.beat(1.45, { porter: act.bow(), invoker: act.cast(), riverSpirit: act.kneel() }),
            play.beat(1.65, {
              porter: act.pull(),
              invoker: act.run(0.152, -0.121),
              riverSpirit: act.leap(0, 0),
            }),
          ),
          ...play.phrase(
            play.beat(1.45, {
              porter: act.brace(),
              invoker: act.kneel(),
              riverSpirit: act.yield(),
            }),
            play.beat(1.55, { porter: act.lift(), invoker: act.bow(), riverSpirit: act.down() }),
            play.beat(1.65, {
              porter: act.kneel(),
              invoker: act.gather(),
              riverSpirit: act.idle(),
            }),
          ),
          ...play.phrase(
            play.beat(1.85, { porter: act.lift(), invoker: act.point(), riverSpirit: act.idle() }),
            play.beat(1.7, { porter: act.drink(), invoker: act.bow(), riverSpirit: act.idle() }),
            play.beat(1.9, {
              porter: act.walk(-0.4, 0.015),
              invoker: act.walk(0.3, -0.195),
              riverSpirit: act.idle(),
            }),
          ),
        ]),
      ],
    ),
    rememberEncounter('A river answers the gourd'),
  ],
};

import type { WorldScene } from '../../../../../types/worldScene';
import { brokenThreePartArrayArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'The gap in the sword ward',
  { roles: ['calligrapher', 'invoker', 'scout'], equipment: 'calligrapher' },
  brokenThreePartArrayArt,
);

export const brokenThreePartArrayScene: WorldScene = {
  id: 'broken-three-part-array',
  inputs: {
    participants: { calligrapher: resident, invoker: resident, scout: resident },
    location: (location) => !location.tags.has('road'),
    weight: encounterWeight([callings.scribe, callings.sword, callings.warden], 1.35),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...play.phrase(
            play.beat(2, {
              calligrapher: act.walk(-0.195, 0.035),
              invoker: act.walk(0.152, -0.121),
              scout: act.walk(0.156, 0.123),
            }),
            play.beat(1.4, { calligrapher: act.kneel(), invoker: act.lift(), scout: act.gather() }),
            play.beat(1.3, { calligrapher: act.cast(), invoker: act.kneel(), scout: act.point() }),
          ),
          ...play.phrase(
            play.beat(1.5, {
              calligrapher: act.walk(-0.04, -0.051),
              invoker: act.cast(),
              scout: act.walk(0.07, 0.015),
            }),
            play.beat(1.2, {
              calligrapher: act.point(),
              invoker: act.hit(0.192, -0.012),
              scout: act.search(),
            }),
            play.beat(1.7, {
              calligrapher: act.run(0.152, -0.121),
              invoker: act.guard(),
              scout: act.brace(0.156, 0.123),
            }),
          ),
          ...play.phrase(
            play.beat(1.35, {
              calligrapher: act.cast(),
              invoker: act.hit(0.192, -0.012),
              scout: act.leap(0.07, 0.015),
            }),
            play.beat(1.1, {
              calligrapher: act.hit(-0.151, -0.114),
              invoker: act.yield(0.152, -0.121),
              scout: act.guard(),
            }),
            play.beat(1.8, {
              calligrapher: act.run(0.152, -0.121),
              invoker: act.kneel(0.192, -0.012),
              scout: act.run(0.156, 0.123),
            }),
          ),
          ...play.phrase(
            play.beat(1.25, { calligrapher: act.kneel(), invoker: act.pull(), scout: act.brace() }),
            play.beat(1.55, {
              calligrapher: act.lift(),
              invoker: act.cast(),
              scout: act.leap(0.152, -0.121),
            }),
            play.beat(1.7, {
              calligrapher: act.cast(),
              invoker: act.run(0, 0),
              scout: act.land(0.07, 0.015),
            }),
          ),
          ...play.phrase(
            play.beat(1.35, {
              calligrapher: act.run(-0.065, 0.032),
              invoker: act.brace(),
              scout: act.guard(),
            }),
            play.beat(1.25, {
              calligrapher: act.cast(),
              invoker: act.guard(),
              scout: act.hit(-0.04, -0.051),
            }),
            play.beat(1.6, { calligrapher: act.lift(), invoker: act.cast(), scout: act.bow() }),
          ),
          ...play.phrase(
            play.beat(1.65, {
              calligrapher: act.run(-0.195, 0.035),
              invoker: act.walk(0.152, -0.121),
              scout: act.run(0.156, 0.123),
            }),
            play.beat(1.5, { calligrapher: act.gather(), invoker: act.kneel(), scout: act.lift() }),
            play.beat(1.9, {
              calligrapher: act.walk(-0.4, 0.015),
              invoker: act.walk(0.3, -0.195),
              scout: act.walk(0.3, 0.205),
            }),
          ),
        ]),
      ],
      [
        play.alternative([
          ...play.phrase(
            play.beat(1.9, {
              calligrapher: act.walk(-0.195, 0.035),
              invoker: act.walk(0.152, -0.121),
              scout: act.run(0.156, 0.123),
            }),
            play.beat(1.35, {
              calligrapher: act.lift(),
              invoker: act.gather(),
              scout: act.kneel(),
            }),
            play.beat(1.5, { calligrapher: act.cast(), invoker: act.point(), scout: act.cast() }),
          ),
          ...play.phrase(
            play.beat(1.5, {
              calligrapher: act.walk(-0.065, 0.032),
              invoker: act.run(-0.195, 0.035),
              scout: act.brace(0.07, 0.015),
            }),
            play.beat(1.3, {
              calligrapher: act.yield(-0.151, -0.114),
              invoker: act.search(),
              scout: act.gather(),
            }),
            play.beat(1.6, {
              calligrapher: act.hit(-0.195, 0.035),
              invoker: act.run(-0.04, -0.051),
              scout: act.leap(0.024, 0.19),
            }),
          ),
          ...play.phrase(
            play.beat(1.3, {
              calligrapher: act.hit(-0.148, 0.122),
              invoker: act.cast(),
              scout: act.brace(0.07, 0.015),
            }),
            play.beat(1.25, {
              calligrapher: act.kneel(),
              invoker: act.guard(),
              scout: act.yield(),
            }),
            play.beat(1.8, {
              calligrapher: act.walk(-0.195, 0.035),
              invoker: act.run(-0.151, -0.114),
              scout: act.run(-0.065, 0.032),
            }),
          ),
          ...play.phrase(
            play.beat(1.5, {
              calligrapher: act.handoff(),
              invoker: act.gather(),
              scout: act.cast(),
            }),
            play.beat(1.35, { calligrapher: act.brace(), invoker: act.pull(), scout: act.guard() }),
            play.beat(1.6, {
              calligrapher: act.run(-0.065, 0.032),
              invoker: act.walk(0, 0),
              scout: act.leap(0.07, 0.015),
            }),
          ),
          ...play.phrase(
            play.beat(1.35, { calligrapher: act.guard(), invoker: act.cast(), scout: act.guard() }),
            play.beat(1.2, {
              calligrapher: act.hit(-0.04, -0.051),
              invoker: act.lift(),
              scout: act.brace(),
            }),
            play.beat(1.8, {
              calligrapher: act.cast(),
              invoker: act.handoff(),
              scout: act.gather(),
            }),
          ),
          ...play.phrase(
            play.beat(1.7, {
              calligrapher: act.walk(-0.195, 0.035),
              invoker: act.run(0.152, -0.121),
              scout: act.run(0.156, 0.123),
            }),
            play.beat(1.45, {
              calligrapher: act.kneel(),
              invoker: act.lift(),
              scout: act.gather(),
            }),
            play.beat(2, {
              calligrapher: act.walk(-0.4, 0.015),
              invoker: act.walk(0.04, -0.32),
              scout: act.walk(0.39, 0.028),
            }),
          ),
        ]),
      ],
      [
        play.finale([
          ...play.phrase(
            play.beat(2, {
              calligrapher: act.walk(-0.195, 0.035),
              invoker: act.run(0.152, -0.121),
              scout: act.walk(0.156, 0.123),
            }),
            play.beat(1.55, {
              calligrapher: act.kneel(),
              invoker: act.cast(),
              scout: act.gather(),
            }),
            play.beat(1.25, {
              calligrapher: act.lift(),
              invoker: act.walk(0, -0.19),
              scout: act.point(),
            }),
          ),
          ...play.phrase(
            play.beat(1.45, {
              calligrapher: act.run(-0.065, 0.032),
              invoker: act.brace(),
              scout: act.run(0.156, 0.123),
            }),
            play.beat(1.25, {
              calligrapher: act.cast(),
              invoker: act.point(),
              scout: act.hit(0.024, 0.19),
            }),
            play.beat(1.7, {
              calligrapher: act.run(0.156, 0.123),
              invoker: act.walk(0.07, 0.015),
              scout: act.search(),
            }),
          ),
          ...play.phrase(
            play.beat(1.25, {
              calligrapher: act.brace(),
              invoker: act.cast(),
              scout: act.hit(0.156, 0.123),
            }),
            play.beat(1.3, {
              calligrapher: act.hit(-0.065, 0.032),
              invoker: act.leap(-0.04, -0.051),
              scout: act.down(),
            }),
            play.beat(1.85, {
              calligrapher: act.run(0.156, 0.123),
              invoker: act.cast(0.07, 0.015),
              scout: act.kneel(),
            }),
          ),
          ...play.phrase(
            play.beat(1.45, {
              calligrapher: act.handoff(),
              invoker: act.pull(),
              scout: act.lift(),
            }),
            play.beat(1.5, {
              calligrapher: act.run(-0.065, 0.032),
              invoker: act.gather(),
              scout: act.leap(0.156, 0.123),
            }),
            play.beat(1.65, {
              calligrapher: act.cast(),
              invoker: act.kneel(),
              scout: act.land(0.07, 0.015),
            }),
          ),
          ...play.phrase(
            play.beat(1.35, {
              calligrapher: act.brace(),
              invoker: act.pull(),
              scout: act.run(-0.04, -0.051),
            }),
            play.beat(1.25, {
              calligrapher: act.cast(),
              invoker: act.hit(0.07, 0.015),
              scout: act.guard(),
            }),
            play.beat(1.75, { calligrapher: act.kneel(), invoker: act.lift(), scout: act.bow() }),
          ),
          ...play.phrase(
            play.beat(1.55, {
              calligrapher: act.run(-0.195, 0.035),
              invoker: act.walk(0.152, -0.121),
              scout: act.walk(0.156, 0.123),
            }),
            play.beat(1.5, { calligrapher: act.lift(), invoker: act.gather(), scout: act.kneel() }),
            play.beat(1.95, {
              calligrapher: act.walk(-0.4, 0.015),
              invoker: act.walk(0.39, 0.028),
              scout: act.walk(0.3, 0.205),
            }),
          ),
        ]),
      ],
    ),
    rememberEncounter('The gap in the sword ward'),
  ],
};

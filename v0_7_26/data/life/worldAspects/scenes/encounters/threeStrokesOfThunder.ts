import type { WorldScene } from '../../../../../types/worldScene';
import { threeStrokesOfThunderArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'The third tribulation stroke',
  { roles: ['invoker', 'rider', 'sage'], equipment: 'rider' },
  threeStrokesOfThunderArt,
);

export const threeStrokesOfThunderScene: WorldScene = {
  id: 'three-strokes-of-thunder',
  inputs: {
    participants: { invoker: resident, rider: resident, sage: resident },
    weight: encounterWeight([callings.seeker, callings.healer, callings.sword], 2),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...play.phrase(
            play.beat(2.1, {
              invoker: act.walk(0, 0),
              rider: act.walk(-0.195, 0.035),
              sage: act.walk(0.192, -0.012),
            }),
            play.beat(1.4, {
              invoker: act.meditate(),
              rider: act.lift(),
              sage: act.walk(0.07, 0.015),
            }),
            play.beat(1.4, { invoker: act.hit(), rider: act.guard(), sage: act.point() }),
          ),
          ...play.phrase(
            play.beat(1.35, {
              invoker: act.hit(-0.195, 0.035),
              rider: act.leap(-0.065, 0.032),
              sage: act.brace(),
            }),
            play.beat(1.5, {
              invoker: act.kneel(),
              rider: act.land(-0.04, -0.051),
              sage: act.handoff(),
            }),
            play.beat(1.45, {
              invoker: act.walk(0, 0),
              rider: act.fly(-0.151, -0.114),
              sage: act.guard(),
            }),
          ),
          ...play.phrase(
            play.beat(1.55, {
              invoker: act.cast(),
              rider: act.fly(0, -0.19),
              sage: act.run(-0.195, 0.035),
            }),
            play.beat(1.15, {
              invoker: act.hit(-0.04, -0.051),
              rider: act.hit(0.152, -0.121),
              sage: act.brace(),
            }),
            play.beat(1.7, {
              invoker: act.kneel(),
              rider: act.land(0.07, 0.015),
              sage: act.run(-0.065, 0.032),
            }),
          ),
          ...play.phrase(
            play.beat(1.5, { invoker: act.gather(), rider: act.handoff(), sage: act.cast() }),
            play.beat(1.75, {
              invoker: act.meditate(),
              rider: act.run(0.192, -0.012),
              sage: act.run(-0.195, 0.035),
            }),
            play.beat(1.5, { invoker: act.lift(), rider: act.guard(), sage: act.guard() }),
          ),
          ...play.phrase(
            play.beat(1.35, { invoker: act.brace(), rider: act.cast(), sage: act.cast() }),
            play.beat(1.3, {
              invoker: act.hit(-0.04, -0.051),
              rider: act.hit(0.192, -0.012),
              sage: act.hit(-0.195, 0.035),
            }),
            play.beat(1.8, { invoker: act.cast(), rider: act.kneel(), sage: act.bow() }),
          ),
          ...play.phrase(
            play.beat(1.95, {
              invoker: act.fly(0, -0.19),
              rider: act.land(0.07, 0.015),
              sage: act.walk(-0.065, 0.032),
            }),
            play.beat(1.7, { invoker: act.land(-0.065, 0.032), rider: act.bow(), sage: act.bow() }),
            play.beat(1.7, {
              invoker: act.walk(0.04, -0.32),
              rider: act.walk(0.39, 0.028),
              sage: act.walk(-0.4, 0.015),
            }),
          ),
        ]),
      ],
      [
        play.alternative([
          ...play.phrase(
            play.beat(2, {
              invoker: act.walk(0, 0),
              rider: act.walk(-0.195, 0.035),
              sage: act.walk(0.192, -0.012),
            }),
            play.beat(1.5, {
              invoker: act.kneel(),
              rider: act.leap(-0.065, 0.032),
              sage: act.search(),
            }),
            play.beat(1.4, { invoker: act.cast(), rider: act.fly(0, -0.19), sage: act.point() }),
          ),
          ...play.phrase(
            play.beat(1.35, {
              invoker: act.guard(),
              rider: act.hit(0.192, -0.012),
              sage: act.run(0.07, 0.015),
            }),
            play.beat(1.6, {
              invoker: act.run(0.07, 0.015),
              rider: act.land(0.156, 0.123),
              sage: act.lift(),
            }),
            play.beat(1.5, { invoker: act.kneel(), rider: act.brace(), sage: act.handoff() }),
          ),
          ...play.phrase(
            play.beat(1.45, {
              invoker: act.walk(0, 0),
              rider: act.run(-0.195, 0.035),
              sage: act.guard(),
            }),
            play.beat(1.2, {
              invoker: act.hit(-0.148, 0.122),
              rider: act.cast(),
              sage: act.brace(),
            }),
            play.beat(1.7, {
              invoker: act.kneel(),
              rider: act.run(-0.065, 0.032),
              sage: act.gather(),
            }),
          ),
          ...play.phrase(
            play.beat(1.35, { invoker: act.lift(), rider: act.cast(), sage: act.pull() }),
            play.beat(1.7, {
              invoker: act.run(-0.151, -0.114),
              rider: act.fly(0, -0.19),
              sage: act.run(-0.195, 0.035),
            }),
            play.beat(1.5, {
              invoker: act.brace(),
              rider: act.land(-0.195, 0.035),
              sage: act.cast(),
            }),
          ),
          ...play.phrase(
            play.beat(1.35, { invoker: act.point(), rider: act.brace(), sage: act.cast() }),
            play.beat(1.4, {
              invoker: act.cast(),
              rider: act.hit(0.156, 0.123),
              sage: act.hit(-0.195, 0.035),
            }),
            play.beat(1.8, { invoker: act.lift(), rider: act.kneel(), sage: act.bow() }),
          ),
          ...play.phrase(
            play.beat(2, {
              invoker: act.walk(0.07, 0.015),
              rider: act.walk(-0.195, 0.035),
              sage: act.run(0, -0.19),
            }),
            play.beat(1.8, { invoker: act.bow(), rider: act.fly(0.152, -0.121), sage: act.bow() }),
            play.beat(1.8, {
              invoker: act.walk(0.39, 0.028),
              rider: act.fly(0.3, -0.195),
              sage: act.walk(0.04, -0.32),
            }),
          ),
        ]),
      ],
      [
        play.finale([
          ...play.phrase(
            play.beat(1.9, {
              invoker: act.walk(0, 0),
              rider: act.walk(-0.151, -0.114),
              sage: act.walk(0.156, 0.123),
            }),
            play.beat(1.55, { invoker: act.meditate(), rider: act.gather(), sage: act.lift() }),
            play.beat(1.45, { invoker: act.brace(), rider: act.fly(0, -0.19), sage: act.cast() }),
          ),
          ...play.phrase(
            play.beat(1.2, {
              invoker: act.hit(-0.148, 0.122),
              rider: act.fly(0.07, 0.015),
              sage: act.brace(),
            }),
            play.beat(1.65, {
              invoker: act.kneel(),
              rider: act.land(-0.065, 0.032),
              sage: act.run(0.07, 0.015),
            }),
            play.beat(1.5, { invoker: act.lift(), rider: act.handoff(), sage: act.point() }),
          ),
          ...play.phrase(
            play.beat(1.4, {
              invoker: act.run(0, 0),
              rider: act.run(0.156, 0.123),
              sage: act.brace(),
            }),
            play.beat(1.3, {
              invoker: act.hit(-0.04, -0.051),
              rider: act.hit(0.156, 0.123),
              sage: act.leap(0.07, 0.015),
            }),
            play.beat(1.8, {
              invoker: act.kneel(),
              rider: act.run(-0.065, 0.032),
              sage: act.land(0.041, 0.064),
            }),
          ),
          ...play.phrase(
            play.beat(1.5, { invoker: act.gather(), rider: act.cast(), sage: act.lift() }),
            play.beat(1.6, {
              invoker: act.brace(),
              rider: act.fly(-0.151, -0.114),
              sage: act.walk(0.07, 0.015),
            }),
            play.beat(1.5, {
              invoker: act.cast(),
              rider: act.land(-0.195, 0.035),
              sage: act.guard(),
            }),
          ),
          ...play.phrase(
            play.beat(1.2, {
              invoker: act.guard(),
              rider: act.cast(),
              sage: act.hit(0.192, -0.012),
            }),
            play.beat(1.5, {
              invoker: act.leap(0.07, 0.015),
              rider: act.brace(),
              sage: act.kneel(),
            }),
            play.beat(1.8, { invoker: act.cast(), rider: act.bow(), sage: act.lift() }),
          ),
          ...play.phrase(
            play.beat(1.85, {
              invoker: act.land(0.07, 0.015),
              rider: act.walk(0.152, -0.121),
              sage: act.gather(),
            }),
            play.beat(1.6, { invoker: act.handoff(), rider: act.fly(0, -0.19), sage: act.bow() }),
            play.beat(1.85, {
              invoker: act.walk(0.39, 0.028),
              rider: act.fly(0.04, -0.32),
              sage: act.walk(0.3, 0.205),
            }),
          ),
        ]),
      ],
    ),
    rememberEncounter('The third tribulation stroke'),
  ],
};

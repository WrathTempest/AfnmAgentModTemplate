import type { WorldScene } from '../../../../../types/worldScene';
import { elixirLeavesTheFurnaceArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'The pill leaps the furnace',
  { roles: ['forgemaster', 'rider', 'scribe'], equipment: 'forgemaster' },
  elixirLeavesTheFurnaceArt,
);

export const elixirLeavesTheFurnaceScene: WorldScene = {
  id: 'elixir-leaves-the-furnace',
  inputs: {
    participants: { forgemaster: resident, rider: resident, scribe: resident },
    weight: encounterWeight([callings.healer, callings.smith], 1),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...play.phrase(
            play.beat(2, {
              forgemaster: act.walk(-0.065, 0.032),
              rider: act.walk(0.152, -0.121),
              scribe: act.walk(0.192, -0.012),
            }),
            play.beat(1.5, {
              forgemaster: act.kneel(0, 0),
              rider: act.cast(),
              scribe: act.gather(),
            }),
            play.beat(1.3, {
              forgemaster: act.lift(),
              rider: act.run(0.07, 0.015),
              scribe: act.search(),
            }),
          ),
          ...play.phrase(
            play.beat(1.4, {
              forgemaster: act.hit(-0.195, 0.035),
              rider: act.leap(0, -0.19),
              scribe: act.hit(0.192, -0.012),
            }),
            play.beat(1.6, {
              forgemaster: act.run(0, -0.19),
              rider: act.fly(0.152, -0.121),
              scribe: act.run(0.07, 0.015),
            }),
            play.beat(1.3, {
              forgemaster: act.point(),
              rider: act.fly(0.192, -0.012),
              scribe: act.guard(),
            }),
          ),
          ...play.phrase(
            play.beat(1.6, {
              forgemaster: act.run(-0.148, 0.122),
              rider: act.fly(0.192, -0.012),
              scribe: act.run(0.152, -0.121),
            }),
            play.beat(1.2, {
              forgemaster: act.brace(),
              rider: act.hit(0.07, 0.015),
              scribe: act.yield(-0.151, -0.114),
            }),
            play.beat(1.7, {
              forgemaster: act.run(0.024, 0.19),
              rider: act.land(0.07, 0.015),
              scribe: act.kneel(0.152, -0.121),
            }),
          ),
          ...play.phrase(
            play.beat(1.55, {
              forgemaster: act.lift(),
              rider: act.run(0.024, 0.19),
              scribe: act.search(),
            }),
            play.beat(1.3, {
              forgemaster: act.hit(-0.151, -0.114),
              rider: act.leap(-0.065, 0.032),
              scribe: act.run(0.07, 0.015),
            }),
            play.beat(1.7, {
              forgemaster: act.beckon(),
              rider: act.fly(0, -0.19),
              scribe: act.lift(),
            }),
          ),
          ...play.phrase(
            play.beat(1.55, {
              forgemaster: act.run(0.152, -0.121),
              rider: act.fly(0.192, -0.012),
              scribe: act.run(0.07, 0.015),
            }),
            play.beat(1.45, {
              forgemaster: act.gather(),
              rider: act.land(0.07, 0.015),
              scribe: act.lift(),
            }),
            play.beat(1.6, { forgemaster: act.bow(), rider: act.handoff(), scribe: act.cast() }),
          ),
          ...play.phrase(
            play.beat(1.6, {
              forgemaster: act.kneel(0, 0),
              rider: act.walk(-0.195, 0.035),
              scribe: act.gather(),
            }),
            play.beat(1.8, {
              forgemaster: act.lift(),
              rider: act.bow(),
              scribe: act.walk(0.152, -0.121),
            }),
            play.beat(2, {
              forgemaster: act.walk(-0.4, 0.015),
              rider: act.walk(-0.32, -0.205),
              scribe: act.walk(0.39, 0.028),
            }),
          ),
        ]),
      ],
      [
        play.alternative([
          ...play.phrase(
            play.beat(2, {
              forgemaster: act.walk(-0.065, 0.032),
              rider: act.fly(0.152, -0.121),
              scribe: act.walk(0.192, -0.012),
            }),
            play.beat(1.5, {
              forgemaster: act.gather(0, 0),
              rider: act.land(0.07, 0.015),
              scribe: act.kneel(),
            }),
            play.beat(1.3, { forgemaster: act.cast(), rider: act.brace(), scribe: act.search() }),
          ),
          ...play.phrase(
            play.beat(1.55, {
              forgemaster: act.hit(-0.195, 0.035),
              rider: act.run(0.07, 0.015),
              scribe: act.leap(0.152, -0.121),
            }),
            play.beat(1.3, {
              forgemaster: act.run(0.192, -0.012),
              rider: act.leap(0, -0.19),
              scribe: act.lift(),
            }),
            play.beat(1.65, {
              forgemaster: act.search(),
              rider: act.fly(0.152, -0.121),
              scribe: act.run(0.07, 0.015),
            }),
          ),
          ...play.phrase(
            play.beat(1.5, {
              forgemaster: act.run(-0.151, -0.114),
              rider: act.fly(0, -0.19),
              scribe: act.gather(),
            }),
            play.beat(1.35, {
              forgemaster: act.point(),
              rider: act.land(-0.065, 0.032),
              scribe: act.hit(-0.195, 0.035),
            }),
            play.beat(1.6, {
              forgemaster: act.run(-0.195, 0.035),
              rider: act.search(-0.04, -0.051),
              scribe: act.kneel(-0.195, 0.035),
            }),
          ),
          ...play.phrase(
            play.beat(1.5, {
              forgemaster: act.kneel(),
              rider: act.leap(0, -0.19),
              scribe: act.brace(),
            }),
            play.beat(1.4, {
              forgemaster: act.hit(-0.148, 0.122),
              rider: act.fly(0.152, -0.121),
              scribe: act.point(),
            }),
            play.beat(1.7, {
              forgemaster: act.run(0.192, -0.012),
              rider: act.fly(0.192, -0.012),
              scribe: act.handoff(0.07, 0.015),
            }),
          ),
          ...play.phrase(
            play.beat(1.5, {
              forgemaster: act.guard(),
              rider: act.land(0.07, 0.015),
              scribe: act.pull(),
            }),
            play.beat(1.5, { forgemaster: act.run(0, 0), rider: act.lift(), scribe: act.search() }),
            play.beat(1.65, { forgemaster: act.kneel(), rider: act.handoff(), scribe: act.bow() }),
          ),
          ...play.phrase(
            play.beat(1.75, {
              forgemaster: act.gather(),
              rider: act.walk(-0.195, 0.035),
              scribe: act.walk(0.07, 0.015),
            }),
            play.beat(1.6, {
              forgemaster: act.lift(),
              rider: act.fly(-0.151, -0.114),
              scribe: act.bow(),
            }),
            play.beat(1.8, {
              forgemaster: act.walk(-0.4, 0.015),
              rider: act.fly(-0.32, -0.205),
              scribe: act.walk(0.39, 0.028),
            }),
          ),
        ]),
      ],
      [
        play.finale([
          ...play.phrase(
            play.beat(2, {
              forgemaster: act.walk(0, 0),
              rider: act.walk(-0.151, -0.114),
              scribe: act.walk(0.156, 0.123),
            }),
            play.beat(1.35, { forgemaster: act.kneel(), rider: act.point(), scribe: act.lift() }),
            play.beat(1.45, {
              forgemaster: act.cast(),
              rider: act.run(-0.195, 0.035),
              scribe: act.gather(),
            }),
          ),
          ...play.phrase(
            play.beat(1.5, {
              forgemaster: act.hit(-0.065, 0.032),
              rider: act.fly(0, -0.19),
              scribe: act.hit(0.192, -0.012),
            }),
            play.beat(1.55, {
              forgemaster: act.run(0.152, -0.121),
              rider: act.fly(0.07, 0.015),
              scribe: act.run(0.192, -0.012),
            }),
            play.beat(1.3, {
              forgemaster: act.guard(),
              rider: act.land(0.07, 0.015),
              scribe: act.lift(),
            }),
          ),
          ...play.phrase(
            play.beat(1.6, {
              forgemaster: act.gather(),
              rider: act.hit(0.156, 0.123),
              scribe: act.run(0.07, 0.015),
            }),
            play.beat(1.25, {
              forgemaster: act.run(-0.065, 0.032),
              rider: act.leap(0, -0.19),
              scribe: act.cast(),
            }),
            play.beat(1.6, {
              forgemaster: act.run(-0.148, 0.122),
              rider: act.fly(0.192, -0.012),
              scribe: act.hit(-0.151, -0.114),
            }),
          ),
          ...play.phrase(
            play.beat(1.3, {
              forgemaster: act.point(),
              rider: act.fly(0.152, -0.121),
              scribe: act.run(-0.195, 0.035),
            }),
            play.beat(1.5, {
              forgemaster: act.gather(),
              rider: act.land(0.07, 0.015),
              scribe: act.leap(0, -0.19),
            }),
            play.beat(1.6, {
              forgemaster: act.run(-0.151, -0.114),
              rider: act.pull(),
              scribe: act.land(-0.195, 0.035),
            }),
          ),
          ...play.phrase(
            play.beat(1.35, { forgemaster: act.guard(), rider: act.brace(), scribe: act.lift() }),
            play.beat(1.65, {
              forgemaster: act.kneel(0, 0),
              rider: act.handoff(),
              scribe: act.gather(),
            }),
            play.beat(1.6, { forgemaster: act.lift(), rider: act.point(), scribe: act.cast() }),
          ),
          ...play.phrase(
            play.beat(1.75, {
              forgemaster: act.gather(),
              rider: act.run(0.192, -0.012),
              scribe: act.walk(-0.065, 0.032),
            }),
            play.beat(1.6, {
              forgemaster: act.bow(),
              rider: act.fly(0, -0.19),
              scribe: act.guard(),
            }),
            play.beat(1.9, {
              forgemaster: act.walk(-0.4, 0.015),
              rider: act.fly(0.3, -0.195),
              scribe: act.walk(-0.32, -0.205),
            }),
          ),
        ]),
      ],
    ),
    rememberEncounter('The pill leaps the furnace'),
  ],
};

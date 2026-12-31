import type { WorldScene } from '../../../../../types/worldScene';
import { bestialBrushstrokeArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'The last stroke grows claws',
  { roles: ['calligrapher', 'hunter', 'beast'], equipment: 'calligrapher' },
  bestialBrushstrokeArt,
);

export const bestialBrushstrokeScene: WorldScene = {
  id: 'bestial-brushstroke',
  inputs: {
    participants: { calligrapher: resident, hunter: resident },
    weight: encounterWeight([callings.scribe, callings.warden], 1.35),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...play.phrase(
            play.beat(2.2, {
              calligrapher: act.walk(-0.065, 0.032),
              hunter: act.walk(0.192, -0.012),
              beast: act.idle(0, 0),
            }),
            play.beat(1.4, {
              calligrapher: act.kneel(),
              hunter: act.run(0.07, 0.015),
              beast: act.idle(),
            }),
            play.beat(1.45, { calligrapher: act.cast(), hunter: act.search(), beast: act.idle() }),
          ),
          ...play.phrase(
            play.beat(1.35, {
              calligrapher: act.hit(-0.195, 0.035),
              hunter: act.guard(),
              beast: act.leap(-0.04, -0.051),
            }),
            play.beat(
              1.4,
              {
                calligrapher: act.run(-0.065, 0.032),
                hunter: act.hit(0.192, -0.012),
                beast: act.strike(0.07, 0.015),
              },
              { kind: 'slash', from: 'beast', to: 'hunter' },
            ),
            play.beat(1.6, {
              calligrapher: act.cast(),
              hunter: act.run(0.152, -0.121),
              beast: act.run(0.192, -0.012),
            }),
          ),
          ...play.phrase(
            play.beat(
              1.2,
              {
                calligrapher: act.hit(-0.148, 0.122),
                hunter: act.strike(-0.065, 0.032),
                beast: act.circle(0.024, 0.19),
              },
              { kind: 'slash', from: 'hunter', to: 'beast' },
            ),
            play.beat(1.55, {
              calligrapher: act.run(0, -0.19),
              hunter: act.brace(),
              beast: act.leap(0.152, -0.121),
            }),
            play.beat(
              1.6,
              {
                calligrapher: act.cast(),
                hunter: act.hit(-0.195, 0.035),
                beast: act.strike(-0.065, 0.032),
              },
              { kind: 'slash', from: 'beast', to: 'hunter' },
            ),
          ),
          ...play.phrase(
            play.beat(1.4, {
              calligrapher: act.run(-0.065, 0.032),
              hunter: act.run(0.07, 0.015),
              beast: act.guard(),
            }),
            play.beat(
              1.25,
              { calligrapher: act.point(), hunter: act.strike(), beast: act.hit(-0.04, -0.051) },
              { kind: 'slash', from: 'hunter', to: 'beast' },
            ),
            play.beat(1.7, { calligrapher: act.cast(), hunter: act.pull(), beast: act.run(0, 0) }),
          ),
          ...play.phrase(
            play.beat(1.45, {
              calligrapher: act.pull(),
              hunter: act.guard(),
              beast: act.hit(0, 0),
            }),
            play.beat(1.5, { calligrapher: act.kneel(), hunter: act.gather(), beast: act.down() }),
            play.beat(1.7, { calligrapher: act.lift(), hunter: act.bow(), beast: act.idle() }),
          ),
          ...play.phrase(
            play.beat(1.9, { calligrapher: act.gather(), hunter: act.guard(), beast: act.idle() }),
            play.beat(2.2, {
              calligrapher: act.walk(-0.4, 0.015),
              hunter: act.walk(0.39, 0.028),
              beast: act.idle(),
            }),
          ),
        ]),
      ],
      [
        play.alternative([
          ...play.phrase(
            play.beat(2, {
              calligrapher: act.walk(-0.065, 0.032),
              hunter: act.run(0.07, 0.015),
              beast: act.idle(0, 0),
            }),
            play.beat(1.45, { calligrapher: act.lift(), hunter: act.strike(), beast: act.idle() }),
            play.beat(1.6, { calligrapher: act.cast(), hunter: act.search(), beast: act.idle() }),
          ),
          ...play.phrase(
            play.beat(1.3, {
              calligrapher: act.guard(),
              hunter: act.hit(0.192, -0.012),
              beast: act.leap(0.07, 0.015),
            }),
            play.beat(
              1.4,
              {
                calligrapher: act.run(-0.195, 0.035),
                hunter: act.strike(-0.04, -0.051),
                beast: act.guard(),
              },
              { kind: 'slash', from: 'hunter', to: 'beast' },
            ),
            play.beat(1.65, {
              calligrapher: act.beckon(),
              hunter: act.run(0.152, -0.121),
              beast: act.run(0.192, -0.012),
            }),
          ),
          ...play.phrase(
            play.beat(
              1.25,
              {
                calligrapher: act.hit(-0.148, 0.122),
                hunter: act.guard(),
                beast: act.strike(-0.065, 0.032),
              },
              { kind: 'slash', from: 'beast', to: 'calligrapher' },
            ),
            play.beat(
              1.55,
              {
                calligrapher: act.kneel(),
                hunter: act.run(-0.065, 0.032),
                beast: act.hit(0.07, 0.015),
              },
              { kind: 'slash', from: 'hunter', to: 'beast' },
            ),
            play.beat(1.55, {
              calligrapher: act.walk(-0.065, 0.032),
              hunter: act.circle(-0.151, -0.114),
              beast: act.run(0.024, 0.19),
            }),
          ),
          ...play.phrase(
            play.beat(
              1.35,
              { calligrapher: act.strike(), hunter: act.guard(), beast: act.hit(-0.04, -0.051) },
              { kind: 'burst', from: 'calligrapher', to: 'beast' },
            ),
            play.beat(1.5, {
              calligrapher: act.run(0.07, 0.015),
              hunter: act.kneel(),
              beast: act.leap(0, -0.19),
            }),
            play.beat(1.7, { calligrapher: act.cast(), hunter: act.pull(), beast: act.land(0, 0) }),
          ),
          ...play.phrase(
            play.beat(1.5, {
              calligrapher: act.handoff(),
              hunter: act.gather(),
              beast: act.kneel(),
            }),
            play.beat(1.55, { calligrapher: act.cast(), hunter: act.bow(), beast: act.down() }),
            play.beat(1.65, { calligrapher: act.kneel(), hunter: act.lift(), beast: act.idle() }),
          ),
          ...play.phrase(
            play.beat(1.9, {
              calligrapher: act.lift(),
              hunter: act.walk(-0.195, 0.035),
              beast: act.idle(),
            }),
            play.beat(2, {
              calligrapher: act.walk(-0.32, -0.205),
              hunter: act.walk(-0.4, 0.015),
              beast: act.idle(),
            }),
          ),
        ]),
      ],
      [
        play.finale([
          ...play.phrase(
            play.beat(1.95, {
              calligrapher: act.walk(-0.065, 0.032),
              hunter: act.walk(0.192, -0.012),
              beast: act.idle(0, 0),
            }),
            play.beat(1.4, { calligrapher: act.kneel(), hunter: act.point(), beast: act.idle() }),
            play.beat(1.5, {
              calligrapher: act.cast(),
              hunter: act.run(0.07, 0.015),
              beast: act.idle(),
            }),
          ),
          ...play.phrase(
            play.beat(1.4, {
              calligrapher: act.hit(-0.195, 0.035),
              hunter: act.search(),
              beast: act.leap(-0.04, -0.051),
            }),
            play.beat(1.5, {
              calligrapher: act.run(-0.148, 0.122),
              hunter: act.run(0.152, -0.121),
              beast: act.run(0.192, -0.012),
            }),
            play.beat(
              1.3,
              {
                calligrapher: act.kneel(),
                hunter: act.hit(0.192, -0.012),
                beast: act.strike(0.07, 0.015),
              },
              { kind: 'slash', from: 'beast', to: 'hunter' },
            ),
          ),
          ...play.phrase(
            play.beat(1.55, {
              calligrapher: act.cast(),
              hunter: act.guard(),
              beast: act.circle(0.152, -0.121),
            }),
            play.beat(
              1.25,
              { calligrapher: act.run(0.07, 0.015), hunter: act.strike(), beast: act.guard() },
              { kind: 'slash', from: 'hunter', to: 'beast' },
            ),
            play.beat(1.65, {
              calligrapher: act.point(),
              hunter: act.leap(-0.151, -0.114),
              beast: act.leap(0, -0.19),
            }),
          ),
          ...play.phrase(
            play.beat(1.45, {
              calligrapher: act.cast(),
              hunter: act.land(-0.065, 0.032),
              beast: act.land(0.07, 0.015),
            }),
            play.beat(
              1.35,
              { calligrapher: act.point(), hunter: act.guard(), beast: act.strike(-0.065, 0.032) },
              { kind: 'slash', from: 'beast', to: 'hunter' },
            ),
            play.beat(
              1.6,
              {
                calligrapher: act.gather(),
                hunter: act.yield(-0.148, 0.122),
                beast: act.hit(0, 0),
              },
              { kind: 'burst', from: 'calligrapher', to: 'beast' },
            ),
          ),
          ...play.phrase(
            play.beat(1.65, { calligrapher: act.pull(), hunter: act.guard(), beast: act.kneel() }),
            play.beat(1.45, { calligrapher: act.kneel(), hunter: act.gather(), beast: act.down() }),
            play.beat(1.6, { calligrapher: act.lift(), hunter: act.bow(), beast: act.idle() }),
          ),
          ...play.phrase(
            play.beat(1.8, { calligrapher: act.cast(), hunter: act.point(), beast: act.idle() }),
            play.beat(2, {
              calligrapher: act.walk(-0.32, -0.205),
              hunter: act.walk(0.39, 0.028),
              beast: act.idle(),
            }),
          ),
        ]),
      ],
    ),
    rememberEncounter('The last stroke grows claws'),
  ],
};

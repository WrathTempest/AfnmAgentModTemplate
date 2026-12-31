import type { WorldScene } from '../../../../../types/worldScene';
import { twinMirrorEscapeArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'The thief in the second mirror',
  { roles: ['hunter', 'scout', 'mirror'], equipment: 'hunter', echoes: { mirror: 'scout' } },
  twinMirrorEscapeArt,
);

export const twinMirrorEscapeScene: WorldScene = {
  id: 'twin-mirror-escape',
  inputs: {
    gathering: { range: 10 },
    participants: { hunter: resident, scout: resident },
    weight: encounterWeight([callings.outlaw, callings.warden], 2),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...play.phrase(
            play.beat(2, {
              hunter: act.walk(-0.195, 0.035),
              scout: act.walk(0.192, -0.012),
              mirror: act.idle(0.192, -0.012),
            }),
            play.beat(1.55, { hunter: act.kneel(), scout: act.kneel(), mirror: act.idle() }),
            play.beat(1.55, { hunter: act.point(), scout: act.cast(), mirror: act.idle() }),
          ),
          ...play.phrase(
            play.beat(1.3, {
              hunter: act.run(-0.065, 0.032),
              scout: act.leap(-0.195, 0.035),
              mirror: act.rise(0.192, -0.012),
            }),
            play.beat(1.45, {
              hunter: act.hit(-0.151, -0.114),
              scout: act.land(-0.195, 0.035),
              mirror: act.run(0.192, -0.012),
            }),
            play.beat(1.55, {
              hunter: act.run(0.07, 0.015),
              scout: act.run(-0.151, -0.114),
              mirror: act.circle(0.156, 0.123),
            }),
          ),
          ...play.phrase(
            play.beat(
              1.3,
              {
                hunter: act.strike(),
                scout: act.run(-0.195, 0.035),
                mirror: act.hit(0.192, -0.012),
              },
              { kind: 'slash', from: 'hunter', to: 'mirror' },
            ),
            play.beat(1.5, {
              hunter: act.run(0.192, -0.012),
              scout: act.cast(-0.065, 0.032),
              mirror: act.run(-0.195, 0.035),
            }),
            play.beat(1.6, {
              hunter: act.yield(0.152, -0.121),
              scout: act.leap(0.192, -0.012),
              mirror: act.hit(-0.195, 0.035),
            }),
          ),
          ...play.phrase(
            play.beat(1.45, {
              hunter: act.run(0.192, -0.012),
              scout: act.land(0.07, 0.015),
              mirror: act.run(-0.148, 0.122),
            }),
            play.beat(
              1.2,
              { hunter: act.strike(), scout: act.guard(), mirror: act.hit(-0.065, 0.032) },
              { kind: 'slash', from: 'hunter', to: 'mirror' },
            ),
            play.beat(1.65, {
              hunter: act.cast(),
              scout: act.run(0.192, -0.012),
              mirror: act.leap(-0.195, 0.035),
            }),
          ),
          ...play.phrase(
            play.beat(1.45, {
              hunter: act.run(-0.195, 0.035),
              scout: act.guard(),
              mirror: act.hit(0.192, -0.012),
            }),
            play.beat(1.55, {
              hunter: act.cast(),
              scout: act.yield(0.156, 0.123),
              mirror: act.down(0.192, -0.012),
            }),
            play.beat(1.65, {
              hunter: act.kneel(-0.195, 0.035),
              scout: act.kneel(0.192, -0.012),
              mirror: act.idle(),
            }),
          ),
          ...play.phrase(
            play.beat(2.1, { hunter: act.lift(), scout: act.gather(), mirror: act.idle() }),
            play.beat(2, {
              hunter: act.walk(-0.32, -0.205),
              scout: act.walk(0.39, 0.028),
              mirror: act.idle(),
            }),
          ),
        ]),
      ],
      [
        play.alternative([
          ...play.phrase(
            play.beat(2, {
              hunter: act.walk(-0.195, 0.035),
              scout: act.walk(0.192, -0.012),
              mirror: act.idle(0.192, -0.012),
            }),
            play.beat(1.5, { hunter: act.lift(), scout: act.gather(), mirror: act.idle() }),
            play.beat(1.5, {
              hunter: act.run(-0.065, 0.032),
              scout: act.cast(),
              mirror: act.idle(),
            }),
          ),
          ...play.phrase(
            play.beat(
              1.4,
              {
                hunter: act.strike(0.07, 0.015),
                scout: act.hit(0.192, -0.012),
                mirror: act.leap(-0.195, 0.035),
              },
              { kind: 'slash', from: 'hunter', to: 'scout' },
            ),
            play.beat(1.4, {
              hunter: act.guard(),
              scout: act.run(-0.148, 0.122),
              mirror: act.run(0.152, -0.121),
            }),
            play.beat(1.65, {
              hunter: act.run(-0.195, 0.035),
              scout: act.circle(0.024, 0.19),
              mirror: act.run(0, -0.19),
            }),
          ),
          ...play.phrase(
            play.beat(
              1.35,
              { hunter: act.strike(), scout: act.guard(), mirror: act.hit(-0.195, 0.035) },
              { kind: 'slash', from: 'hunter', to: 'mirror' },
            ),
            play.beat(
              1.45,
              {
                hunter: act.hit(-0.151, -0.114),
                scout: act.strike(-0.065, 0.032),
                mirror: act.leap(0.192, -0.012),
              },
              { kind: 'slash', from: 'scout', to: 'hunter' },
            ),
            play.beat(1.7, {
              hunter: act.run(0.152, -0.121),
              scout: act.run(0.192, -0.012),
              mirror: act.guard(-0.195, 0.035),
            }),
          ),
          ...play.phrase(
            play.beat(
              1.3,
              { hunter: act.cast(), scout: act.hit(0.192, -0.012), mirror: act.run(0.024, 0.19) },
              { kind: 'burst', from: 'hunter', to: 'scout' },
            ),
            play.beat(1.6, {
              hunter: act.leap(-0.195, 0.035),
              scout: act.kneel(0.192, -0.012),
              mirror: act.run(-0.195, 0.035),
            }),
            play.beat(1.65, {
              hunter: act.land(-0.195, 0.035),
              scout: act.cast(),
              mirror: act.leap(0.192, -0.012),
            }),
          ),
          ...play.phrase(
            play.beat(1.55, {
              hunter: act.run(-0.065, 0.032),
              scout: act.guard(),
              mirror: act.hit(0.192, -0.012),
            }),
            play.beat(1.65, {
              hunter: act.handoff(),
              scout: act.yield(0.156, 0.123),
              mirror: act.down(),
            }),
            play.beat(1.55, {
              hunter: act.walk(-0.195, 0.035),
              scout: act.walk(0.192, -0.012),
              mirror: act.idle(),
            }),
          ),
          ...play.phrase(
            play.beat(1.9, { hunter: act.lift(), scout: act.gather(), mirror: act.idle() }),
            play.beat(2, {
              hunter: act.walk(-0.32, -0.205),
              scout: act.walk(0.3, 0.205),
              mirror: act.idle(),
            }),
          ),
        ]),
      ],
      [
        play.finale([
          ...play.phrase(
            play.beat(1.95, {
              hunter: act.walk(-0.195, 0.035),
              scout: act.walk(0.192, -0.012),
              mirror: act.idle(-0.195, 0.035),
            }),
            play.beat(1.55, { hunter: act.gather(), scout: act.cast(), mirror: act.idle() }),
            play.beat(1.55, { hunter: act.search(), scout: act.lift(), mirror: act.idle() }),
          ),
          ...play.phrase(
            play.beat(1.4, {
              hunter: act.run(-0.195, 0.035),
              scout: act.leap(0.192, -0.012),
              mirror: act.rise(-0.195, 0.035),
            }),
            play.beat(1.4, {
              hunter: act.guard(),
              scout: act.land(0.156, 0.123),
              mirror: act.run(-0.151, -0.114),
            }),
            play.beat(1.7, {
              hunter: act.run(-0.151, -0.114),
              scout: act.run(0.192, -0.012),
              mirror: act.run(-0.195, 0.035),
            }),
          ),
          ...play.phrase(
            play.beat(
              1.35,
              { hunter: act.strike(), scout: act.hit(-0.151, -0.114), mirror: act.guard() },
              { kind: 'slash', from: 'hunter', to: 'mirror' },
            ),
            play.beat(1.45, {
              hunter: act.run(0.024, 0.19),
              scout: act.guard(0.192, -0.012),
              mirror: act.leap(0.07, 0.015),
            }),
            play.beat(1.65, {
              hunter: act.guard(),
              scout: act.leap(-0.195, 0.035),
              mirror: act.hit(0.192, -0.012),
            }),
          ),
          ...play.phrase(
            play.beat(1.4, {
              hunter: act.run(-0.195, 0.035),
              scout: act.land(0.07, 0.015),
              mirror: act.run(-0.148, 0.122),
            }),
            play.beat(
              1.35,
              {
                hunter: act.hit(-0.151, -0.114),
                scout: act.strike(),
                mirror: act.guard(-0.065, 0.032),
              },
              { kind: 'slash', from: 'scout', to: 'hunter' },
            ),
            play.beat(
              1.65,
              {
                hunter: act.cast(),
                scout: act.hit(0.192, -0.012),
                mirror: act.leap(-0.195, 0.035),
              },
              { kind: 'burst', from: 'hunter', to: 'scout' },
            ),
          ),
          ...play.phrase(
            play.beat(1.5, {
              hunter: act.run(-0.195, 0.035),
              scout: act.guard(),
              mirror: act.hit(-0.195, 0.035),
            }),
            play.beat(1.55, {
              hunter: act.cast(),
              scout: act.kneel(0.192, -0.012),
              mirror: act.down(-0.195, 0.035),
            }),
            play.beat(1.6, {
              hunter: act.gather(-0.195, 0.035),
              scout: act.handoff(),
              mirror: act.idle(),
            }),
          ),
          ...play.phrase(
            play.beat(1.9, { hunter: act.lift(), scout: act.gather(), mirror: act.idle() }),
            play.beat(2, {
              hunter: act.walk(-0.4, 0.015),
              scout: act.walk(0.3, 0.205),
              mirror: act.idle(),
            }),
          ),
        ]),
      ],
    ),
    rememberEncounter('The thief in the second mirror'),
  ],
};

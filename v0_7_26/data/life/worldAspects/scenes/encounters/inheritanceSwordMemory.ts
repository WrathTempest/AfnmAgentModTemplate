import type { WorldScene } from '../../../../../types/worldScene';
import { inheritanceSwordMemoryArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'The sword master in the broken tally',
  { roles: ['scout', 'elder', 'rider'], equipment: 'scout', summons: ['rider'] },
  inheritanceSwordMemoryArt,
);

export const inheritanceSwordMemoryScene: WorldScene = {
  id: 'inheritance-sword-memory',
  inputs: {
    participants: { scout: resident, elder: resident },
    location: (location) => !location.tags.has('road'),
    weight: encounterWeight([callings.sword, callings.seeker, callings.scribe], 2),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...play.phrase(
            play.beat(2.3, {
              scout: act.walk(-0.065, 0.032),
              elder: act.walk(0.192, -0.012),
              rider: act.idle(0, 0),
            }),
            play.beat(1.7, { scout: act.kneel(), elder: act.point(), rider: act.idle() }),
          ),
          ...play.phrase(
            play.beat(1.3, { scout: act.gather(), elder: act.run(0.07, 0.015), rider: act.idle() }),
            play.beat(1.6, {
              scout: act.hit(-0.195, 0.035),
              elder: act.brace(),
              rider: act.rise(0, 0),
            }),
            play.beat(1.6, {
              scout: act.guard(),
              elder: act.kneel(),
              rider: act.bow(-0.04, -0.051),
            }),
          ),
          ...play.phrase(
            play.beat(
              1.4,
              { scout: act.strike(-0.065, 0.032), elder: act.guard(), rider: act.guard() },
              { kind: 'slash', from: 'scout', to: 'rider' },
            ),
            play.beat(
              1.25,
              { scout: act.hit(-0.148, 0.122), elder: act.cast(), rider: act.strike() },
              { kind: 'slash', from: 'rider', to: 'scout' },
            ),
            play.beat(1.7, {
              scout: act.run(-0.195, 0.035),
              elder: act.walk(0.07, 0.015),
              rider: act.circle(0, -0.19),
            }),
          ),
          ...play.phrase(
            play.beat(1.55, {
              scout: act.leap(-0.04, -0.051),
              elder: act.hit(0.192, -0.012),
              rider: act.guard(),
            }),
            play.beat(
              1.2,
              { scout: act.strike(), elder: act.guard(), rider: act.guard() },
              { kind: 'slash', from: 'scout', to: 'rider' },
            ),
            play.beat(
              1.8,
              { scout: act.guard(), elder: act.point(), rider: act.hit(0.152, -0.121) },
              { kind: 'slash', from: 'scout', to: 'rider' },
            ),
          ),
          ...play.phrase(
            play.beat(1.9, {
              scout: act.kneel(-0.065, 0.032),
              elder: act.walk(0.07, 0.015),
              rider: act.bow(0, 0),
            }),
            play.beat(1.75, { scout: act.lift(), elder: act.gather(), rider: act.cast() }),
            play.beat(1.5, { scout: act.guard(), elder: act.bow(), rider: act.kneel() }),
          ),
          ...play.phrase(
            play.beat(2, {
              scout: act.leap(-0.151, -0.114),
              elder: act.walk(-0.195, 0.035),
              rider: act.idle(),
            }),
            play.beat(1.6, { scout: act.land(-0.195, 0.035), elder: act.bow(), rider: act.idle() }),
            play.beat(2, {
              scout: act.walk(-0.4, 0.015),
              elder: act.walk(-0.151, -0.114),
              rider: act.idle(),
            }),
          ),
        ]),
      ],
      [
        play.alternative([
          ...play.phrase(
            play.beat(2, {
              scout: act.walk(-0.065, 0.032),
              elder: act.walk(0.07, 0.015),
              rider: act.idle(0, 0),
            }),
            play.beat(2, { scout: act.gather(), elder: act.kneel(), rider: act.idle() }),
          ),
          ...play.phrase(
            play.beat(1.4, { scout: act.point(), elder: act.cast(), rider: act.idle() }),
            play.beat(1.8, {
              scout: act.hit(-0.195, 0.035),
              elder: act.brace(),
              rider: act.rise(0, 0),
            }),
            play.beat(1.4, {
              scout: act.walk(-0.065, 0.032),
              elder: act.lift(),
              rider: act.guard(-0.04, -0.051),
            }),
          ),
          ...play.phrase(
            play.beat(
              1.4,
              { scout: act.strike(), elder: act.guard(), rider: act.guard() },
              { kind: 'slash', from: 'scout', to: 'rider' },
            ),
            play.beat(
              1.25,
              { scout: act.hit(-0.148, 0.122), elder: act.guard(), rider: act.strike() },
              { kind: 'slash', from: 'rider', to: 'scout' },
            ),
            play.beat(1.7, {
              scout: act.down(),
              elder: act.run(-0.065, 0.032),
              rider: act.walk(0.07, 0.015),
            }),
          ),
          ...play.phrase(
            play.beat(
              1.35,
              { scout: act.kneel(), elder: act.guard(), rider: act.strike() },
              { kind: 'slash', from: 'rider', to: 'elder' },
            ),
            play.beat(
              1.4,
              { scout: act.gather(), elder: act.strike(), rider: act.hit(0.152, -0.121) },
              { kind: 'slash', from: 'elder', to: 'rider' },
            ),
            play.beat(1.75, {
              scout: act.walk(-0.195, 0.035),
              elder: act.brace(),
              rider: act.bow(),
            }),
          ),
          ...play.phrase(
            play.beat(2.1, {
              scout: act.bow(),
              elder: act.walk(0.07, 0.015),
              rider: act.kneel(0, 0),
            }),
            play.beat(1.7, { scout: act.point(), elder: act.lift(), rider: act.cast() }),
            play.beat(1.5, { scout: act.guard(), elder: act.cast(), rider: act.kneel() }),
          ),
          ...play.phrase(
            play.beat(1.9, {
              scout: act.walk(-0.151, -0.114),
              elder: act.leap(0, -0.19),
              rider: act.idle(),
            }),
            play.beat(1.7, { scout: act.bow(), elder: act.land(0.07, 0.015), rider: act.idle() }),
            play.beat(2, {
              scout: act.walk(-0.4, 0.015),
              elder: act.walk(0.39, 0.028),
              rider: act.idle(),
            }),
          ),
        ]),
      ],
      [
        play.finale([
          ...play.phrase(
            play.beat(1.95, {
              scout: act.walk(-0.065, 0.032),
              elder: act.walk(0.192, -0.012),
              rider: act.idle(0, 0),
            }),
            play.beat(1.75, { scout: act.lift(), elder: act.run(0.07, 0.015), rider: act.idle() }),
          ),
          ...play.phrase(
            play.beat(1.4, { scout: act.kneel(), elder: act.search(), rider: act.idle() }),
            play.beat(1.7, {
              scout: act.hit(-0.195, 0.035),
              elder: act.gather(),
              rider: act.rise(0, 0),
            }),
            play.beat(
              1.55,
              {
                scout: act.run(-0.065, 0.032),
                elder: act.hit(0.192, -0.012),
                rider: act.strike(0.07, 0.015),
              },
              { kind: 'slash', from: 'rider', to: 'elder' },
            ),
          ),
          ...play.phrase(
            play.beat(
              1.35,
              { scout: act.guard(), elder: act.down(), rider: act.strike() },
              { kind: 'slash', from: 'rider', to: 'scout' },
            ),
            play.beat(1.65, {
              scout: act.yield(-0.148, 0.122),
              elder: act.kneel(),
              rider: act.guard(-0.065, 0.032),
            }),
            play.beat(1.65, {
              scout: act.run(-0.04, -0.051),
              elder: act.gather(),
              rider: act.walk(0.07, 0.015),
            }),
          ),
          ...play.phrase(
            play.beat(
              1.4,
              { scout: act.strike(), elder: act.brace(), rider: act.hit(0.152, -0.121) },
              { kind: 'slash', from: 'scout', to: 'rider' },
            ),
            play.beat(
              1.75,
              { scout: act.guard(), elder: act.run(-0.065, 0.032), rider: act.strike() },
              { kind: 'slash', from: 'rider', to: 'scout' },
            ),
            play.beat(1.6, {
              scout: act.bow(),
              elder: act.handoff(),
              rider: act.bow(-0.04, -0.051),
            }),
          ),
          ...play.phrase(
            play.beat(1.9, { scout: act.lift(), elder: act.gather(), rider: act.kneel(0, 0) }),
            play.beat(1.6, { scout: act.cast(), elder: act.bow(), rider: act.cast() }),
            play.beat(1.6, { scout: act.guard(), elder: act.search(), rider: act.kneel() }),
          ),
          ...play.phrase(
            play.beat(2, {
              scout: act.run(-0.195, 0.035),
              elder: act.walk(-0.151, -0.114),
              rider: act.idle(),
            }),
            play.beat(
              1.7,
              { scout: act.strike(), elder: act.bow(), rider: act.idle() },
              { kind: 'trail', from: 'scout', to: 'scout' },
            ),
            play.beat(2, {
              scout: act.walk(-0.32, -0.205),
              elder: act.walk(-0.4, 0.015),
              rider: act.idle(),
            }),
          ),
        ]),
      ],
    ),
    rememberEncounter('The sword master in the broken tally'),
  ],
};

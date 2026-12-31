import type { WorldScene } from '../../../../../types/worldScene';
import { bladeUnderBlueIceArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'The sword that refuses its sheath',
  { roles: ['hunter', 'elder', 'scout'], equipment: 'hunter' },
  bladeUnderBlueIceArt,
);

export const bladeUnderBlueIceScene: WorldScene = {
  id: 'cultivation-blade-under-blue-ice',
  inputs: {
    site: play.site,
    participants: { hunter: resident, elder: resident, scout: resident },
    location: (location) =>
      !location.tags.has('road') && ['blueIce'].some((tag) => location.tags.has(tag)),
    weight: encounterWeight([callings.sword, callings.smith], 1.35),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          play.beat(2.1, {
            hunter: act.search(-0.074, 0.024),
            elder: act.walk(-0.15, -0.14),
            scout: act.walk(0.17, 0.015),
          }),
          play.beat(2.1, {
            hunter: act.kneel(-0.074, 0.024),
            elder: act.gather(-0.15, -0.14),
            scout: act.gather(0.074, -0.024),
          }),
          play.beat(2, {
            hunter: act.pull(-0.074, 0.024),
            elder: act.cast(-0.034, 0.009),
            scout: act.brace(0.074, -0.024),
          }),
          play.beat(1.65, {
            hunter: act.hit(-0.17, 0.015),
            elder: act.guard(-0.034, 0.009),
            scout: act.guard(0.074, -0.024),
          }),
          play.beat(
            1.55,
            {
              hunter: act.strike(-0.074, 0.024),
              elder: act.hit(-0.15, -0.14),
              scout: act.guard(0.035, -0.011),
            },
            { kind: 'slash', from: 'hunter', to: 'elder' },
          ),
          play.beat(2.2, {
            hunter: act.circle(-0.17, 0.015),
            elder: act.cast(-0.034, 0.009),
            scout: act.walk(0.17, 0.015),
          }),
          play.beat(
            1.55,
            {
              hunter: act.guard(-0.074, 0.024),
              elder: act.cast(-0.15, -0.14),
              scout: act.hit(0.074, -0.024),
            },
            { kind: 'burst', from: 'elder', to: 'scout' },
          ),
          play.beat(2.2, {
            hunter: act.kneel(-0.074, 0.024),
            elder: act.guard(-0.15, -0.14),
            scout: act.handoff(0.074, -0.024),
          }),
          play.beat(2.3, {
            hunter: act.lift(-0.034, 0.009),
            elder: act.gather(-0.074, 0.024),
            scout: act.handoff(0.035, -0.011),
          }),
          play.beat(2.4, {
            hunter: act.walk(-0.17, 0.015),
            elder: act.walk(-0.15, -0.14),
            scout: act.walk(0.17, 0.015),
          }),
        ]),
      ],
      [
        play.alternative([
          play.beat(2.2, {
            hunter: act.walk(-0.074, 0.024),
            elder: act.walk(-0.15, -0.14),
            scout: act.walk(0.17, 0.015),
          }),
          play.beat(2, {
            hunter: act.search(-0.074, 0.024),
            elder: act.kneel(-0.034, 0.009),
            scout: act.gather(0.074, -0.024),
          }),
          play.beat(2.2, {
            hunter: act.lift(-0.074, 0.024),
            elder: act.cast(-0.034, 0.009),
            scout: act.brace(0.074, -0.024),
          }),
          play.beat(1.6, {
            hunter: act.hit(-0.15, 0.13),
            elder: act.cast(-0.034, 0.009),
            scout: act.guard(0.074, -0.024),
          }),
          play.beat(
            1.6,
            {
              hunter: act.guard(-0.074, 0.024),
              elder: act.hit(-0.15, -0.14),
              scout: act.strike(0.035, -0.011),
            },
            { kind: 'slash', from: 'scout', to: 'elder' },
          ),
          play.beat(2, {
            hunter: act.walk(-0.17, 0.015),
            elder: act.pull(-0.034, 0.009),
            scout: act.circle(0.17, 0.015),
          }),
          play.beat(
            1.6,
            {
              hunter: act.cast(-0.074, 0.024),
              elder: act.guard(-0.15, -0.14),
              scout: act.hit(0.074, -0.024),
            },
            { kind: 'burst', from: 'hunter', to: 'scout' },
          ),
          play.beat(2.4, {
            hunter: act.pull(-0.074, 0.024),
            elder: act.cast(-0.034, 0.009),
            scout: act.kneel(0.074, -0.024),
          }),
          play.beat(2.4, {
            hunter: act.handoff(-0.034, 0.009),
            elder: act.lift(-0.074, 0.024),
            scout: act.guard(0.074, -0.024),
          }),
          play.beat(2.3, {
            hunter: act.walk(-0.17, 0.015),
            elder: act.walk(-0.15, -0.14),
            scout: act.walk(0.17, 0.015),
          }),
        ]),
      ],
      [
        play.finale([
          play.beat(2, {
            hunter: act.walk(-0.074, 0.024),
            elder: act.walk(-0.15, -0.14),
            scout: act.walk(0.17, 0.015),
          }),
          play.beat(2.2, {
            hunter: act.kneel(-0.074, 0.024),
            elder: act.cast(-0.034, 0.009),
            scout: act.gather(0.074, -0.024),
          }),
          play.beat(2.2, {
            hunter: act.pull(-0.074, 0.024),
            elder: act.guard(-0.15, -0.14),
            scout: act.brace(0.074, -0.024),
          }),
          play.beat(1.65, {
            hunter: act.hit(-0.17, 0.015),
            elder: act.guard(-0.15, -0.14),
            scout: act.lift(0.074, -0.024),
          }),
          play.beat(
            1.6,
            {
              hunter: act.guard(-0.074, 0.024),
              elder: act.cast(-0.15, -0.14),
              scout: act.hit(0.074, -0.024),
            },
            { kind: 'burst', from: 'elder', to: 'scout' },
          ),
          play.beat(2.2, {
            hunter: act.circle(-0.17, 0.015),
            elder: act.kneel(-0.034, 0.009),
            scout: act.walk(0.17, 0.015),
          }),
          play.beat(
            1.55,
            {
              hunter: act.cast(-0.074, 0.024),
              elder: act.guard(-0.15, -0.14),
              scout: act.hit(0.074, -0.024),
            },
            { kind: 'burst', from: 'hunter', to: 'scout' },
          ),
          play.beat(2.3, {
            hunter: act.pull(-0.074, 0.024),
            elder: act.gather(-0.034, 0.009),
            scout: act.kneel(0.074, -0.024),
          }),
          play.beat(2.2, {
            hunter: act.lift(-0.074, 0.024),
            elder: act.bow(-0.15, -0.14),
            scout: act.handoff(0.074, -0.024),
          }),
          play.beat(2.4, {
            hunter: act.walk(-0.17, 0.015),
            elder: act.walk(-0.15, -0.14),
            scout: act.walk(0.17, 0.015),
          }),
        ]),
      ],
    ),
    rememberEncounter('The sword that refuses its sheath'),
  ],
};

import type { WorldScene } from '../../../../../types/worldScene';
import { forbiddenMirrorFormArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'The last page learns to parry',
  { roles: ['scribe', 'hunter', 'mirror'], equipment: 'scribe', summons: ['mirror'] },
  forbiddenMirrorFormArt,
);

export const forbiddenMirrorFormScene: WorldScene = {
  id: 'cultivation-forbidden-mirror-form',
  inputs: {
    site: play.site,
    participants: { scribe: resident, hunter: resident },
    location: (location) => ['plain'].some((tag) => location.tags.has(tag)),
    weight: encounterWeight([callings.scribe, callings.sword, callings.outlaw], 2),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          play.beat(2.1, {
            scribe: act.walk(-0.074, 0.024),
            hunter: act.walk(0.16, -0.14),
            mirror: act.idle(-0.074, 0.024),
          }),
          play.beat(2.2, {
            scribe: act.kneel(-0.074, 0.024),
            hunter: act.search(0.074, -0.024),
            mirror: act.idle(-0.074, 0.024),
          }),
          play.beat(1.8, {
            scribe: act.lift(-0.034, 0.009),
            hunter: act.guard(0.074, -0.024),
            mirror: act.cast(-0.074, 0.024),
          }),
          play.beat(1.55, {
            scribe: act.hit(-0.17, 0.015),
            hunter: act.guard(0.074, -0.024),
            mirror: act.leap(0.035, -0.011),
          }),
          play.beat(
            1.65,
            {
              scribe: act.guard(-0.074, 0.024),
              hunter: act.strike(0.17, 0.015),
              mirror: act.guard(0.074, -0.024),
            },
            { kind: 'slash', from: 'hunter', to: 'mirror' },
          ),
          play.beat(
            1.5,
            {
              scribe: act.kneel(-0.074, 0.024),
              hunter: act.hit(0.17, 0.015),
              mirror: act.strike(0.074, -0.024),
            },
            { kind: 'slash', from: 'mirror', to: 'hunter' },
          ),
          play.beat(2.1, {
            scribe: act.gather(-0.074, 0.024),
            hunter: act.circle(0.16, -0.14),
            mirror: act.walk(0.17, 0.015),
          }),
          play.beat(
            1.6,
            {
              scribe: act.cast(-0.034, 0.009),
              hunter: act.strike(0.16, -0.14),
              mirror: act.hit(0.074, -0.024),
            },
            { kind: 'burst', from: 'scribe', to: 'mirror' },
          ),
          play.beat(2.5, {
            scribe: act.pull(-0.074, 0.024),
            hunter: act.brace(0.074, -0.024),
            mirror: act.walk(-0.034, 0.009),
          }),
          play.beat(2.2, {
            scribe: act.gather(-0.074, 0.024),
            hunter: act.bow(0.16, -0.14),
            mirror: act.kneel(-0.074, 0.024),
          }),
          play.beat(2.4, {
            scribe: act.lift(-0.17, 0.015),
            hunter: act.walk(0.17, 0.015),
            mirror: act.idle(-0.074, 0.024),
          }),
        ]),
      ],
      [
        play.alternative([
          play.beat(2.2, {
            scribe: act.walk(-0.15, -0.14),
            hunter: act.walk(0.17, 0.015),
            mirror: act.idle(-0.074, 0.024),
          }),
          play.beat(2.1, {
            scribe: act.kneel(-0.074, 0.024),
            hunter: act.guard(0.074, -0.024),
            mirror: act.idle(-0.074, 0.024),
          }),
          play.beat(1.9, {
            scribe: act.cast(-0.034, 0.009),
            hunter: act.point(0.074, -0.024),
            mirror: act.cast(-0.074, 0.024),
          }),
          play.beat(1.5, {
            scribe: act.hit(-0.17, 0.015),
            hunter: act.brace(0.074, -0.024),
            mirror: act.leap(-0.074, 0.024),
          }),
          play.beat(
            1.6,
            {
              scribe: act.hit(-0.15, 0.13),
              hunter: act.guard(0.074, -0.024),
              mirror: act.strike(-0.034, 0.009),
            },
            { kind: 'slash', from: 'mirror', to: 'scribe' },
          ),
          play.beat(
            1.5,
            {
              scribe: act.gather(-0.074, 0.024),
              hunter: act.strike(0.074, -0.024),
              mirror: act.hit(0.035, -0.011),
            },
            { kind: 'slash', from: 'hunter', to: 'mirror' },
          ),
          play.beat(2.4, {
            scribe: act.search(-0.074, 0.024),
            hunter: act.guard(0.16, -0.14),
            mirror: act.cast(0.17, 0.015),
          }),
          play.beat(
            1.6,
            {
              scribe: act.cast(-0.034, 0.009),
              hunter: act.hit(0.16, -0.14),
              mirror: act.guard(0.17, 0.015),
            },
            { kind: 'burst', from: 'mirror', to: 'hunter' },
          ),
          play.beat(2.6, {
            scribe: act.pull(-0.074, 0.024),
            hunter: act.gather(0.074, -0.024),
            mirror: act.walk(-0.034, 0.009),
          }),
          play.beat(2.2, {
            scribe: act.handoff(-0.034, 0.009),
            hunter: act.gather(0.035, -0.011),
            mirror: act.kneel(-0.074, 0.024),
          }),
          play.beat(2.4, {
            scribe: act.walk(-0.17, 0.015),
            hunter: act.lift(0.17, 0.015),
            mirror: act.idle(-0.074, 0.024),
          }),
        ]),
      ],
      [
        play.finale([
          play.beat(2.4, {
            scribe: act.walk(-0.074, 0.024),
            hunter: act.walk(0.16, -0.14),
            mirror: act.idle(-0.074, 0.024),
          }),
          play.beat(2.2, {
            scribe: act.kneel(-0.074, 0.024),
            hunter: act.guard(0.074, -0.024),
            mirror: act.idle(-0.074, 0.024),
          }),
          play.beat(1.8, {
            scribe: act.lift(-0.074, 0.024),
            hunter: act.guard(0.074, -0.024),
            mirror: act.cast(-0.034, 0.009),
          }),
          play.beat(1.5, {
            scribe: act.brace(-0.17, 0.015),
            hunter: act.hit(0.17, 0.015),
            mirror: act.leap(0.035, -0.011),
          }),
          play.beat(
            1.6,
            {
              scribe: act.guard(-0.074, 0.024),
              hunter: act.strike(0.074, -0.024),
              mirror: act.guard(0.035, -0.011),
            },
            { kind: 'slash', from: 'hunter', to: 'mirror' },
          ),
          play.beat(
            1.5,
            {
              scribe: act.kneel(-0.074, 0.024),
              hunter: act.guard(0.074, -0.024),
              mirror: act.strike(0.035, -0.011),
            },
            { kind: 'slash', from: 'mirror', to: 'hunter' },
          ),
          play.beat(2.3, {
            scribe: act.handoff(-0.034, 0.009),
            hunter: act.kneel(0.074, -0.024),
            mirror: act.bow(0.035, -0.011),
          }),
          play.beat(
            1.6,
            {
              scribe: act.cast(-0.034, 0.009),
              hunter: act.guard(0.074, -0.024),
              mirror: act.hit(0.035, -0.011),
            },
            { kind: 'burst', from: 'scribe', to: 'mirror' },
          ),
          play.beat(2.5, {
            scribe: act.kneel(-0.074, 0.024),
            hunter: act.handoff(0.074, -0.024),
            mirror: act.walk(-0.034, 0.009),
          }),
          play.beat(2.1, {
            scribe: act.gather(-0.074, 0.024),
            hunter: act.bow(0.074, -0.024),
            mirror: act.kneel(-0.074, 0.024),
          }),
          play.beat(2.3, {
            scribe: act.lift(-0.17, 0.015),
            hunter: act.walk(0.17, 0.015),
            mirror: act.idle(-0.074, 0.024),
          }),
        ]),
      ],
    ),
    rememberEncounter('The last page learns to parry'),
  ],
};

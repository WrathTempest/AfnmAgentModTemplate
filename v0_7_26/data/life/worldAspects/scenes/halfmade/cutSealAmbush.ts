import type { WorldScene } from '../../../../../types/worldScene';
import { cutSealAmbushArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import {
  courier,
  encounterWeight,
  oneOf,
  rememberEncounter,
  resident,
  wound,
} from '../shared/encounters';

const play = performance(
  'The courier and the stolen command seal',
  { roles: ['porter', 'hunter', 'scout'], equipment: 'porter' },
  cutSealAmbushArt,
);

export const cutSealAmbushScene: WorldScene = {
  id: 'cultivation-cut-seal-ambush',
  inputs: {
    gathering: { courier: true, hostile: ['hunter'] },
    site: play.site,
    participants: { porter: courier, hunter: resident, scout: resident },
    features: {
      landmark: (feature) =>
        ['unfinishedScarp', 'forest'].some(
          (tag) => feature.tags.has(tag) || feature.cell.terrain === tag,
        ),
    },
    weight: encounterWeight([callings.outlaw, callings.courier, callings.warden], 1.35),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          play.beat(2.3, {
            porter: act.walk(-0.15, 0.13),
            hunter: act.walk(0.16, -0.14),
            scout: act.walk(-0.17, 0.015),
          }),
          play.beat(2, {
            porter: act.walk(-0.074, 0.024),
            hunter: act.walk(0.17, 0.015),
            scout: act.walk(-0.15, -0.14),
          }),
          play.beat(
            1.6,
            {
              porter: act.brace(-0.034, 0.009),
              hunter: act.strike(0.074, -0.024),
              scout: act.guard(-0.17, 0.015),
            },
            { kind: 'slash', from: 'hunter', to: 'porter' },
          ),
          play.beat(
            1.5,
            {
              porter: act.hit(-0.15, 0.13),
              hunter: act.gather(0.074, -0.024),
              scout: act.strike(-0.074, 0.024),
            },
            { kind: 'slash', from: 'scout', to: 'hunter' },
          ),
          play.beat(2.1, {
            porter: act.run(-0.17, 0.015),
            hunter: act.run(0.16, -0.14),
            scout: act.gather(-0.034, 0.009),
          }),
          play.beat(
            1.6,
            {
              porter: act.point(-0.074, 0.024),
              hunter: act.strike(0.17, 0.015),
              scout: act.hit(0.074, -0.024),
            },
            { kind: 'slash', from: 'hunter', to: 'scout' },
          ),
          play.beat(1.9, {
            porter: act.kneel(-0.074, 0.024),
            hunter: act.brace(0.16, -0.14),
            scout: act.pull(0.074, -0.024),
          }),
          play.beat(
            1.6,
            {
              porter: act.guard(-0.074, 0.024),
              hunter: act.hit(0.16, -0.14),
              scout: act.strike(0.074, -0.024),
            },
            { kind: 'slash', from: 'scout', to: 'hunter' },
          ),
          play.beat(2.5, {
            porter: act.lift(-0.034, 0.009),
            hunter: act.walk(0.28, -0.25),
            scout: act.handoff(0.035, -0.011),
          }),
          play.beat(2.2, {
            porter: act.walk(-0.17, 0.015),
            hunter: act.walk(0.17, 0.015),
            scout: act.bow(0.074, -0.024),
          }),
        ]),
      ],
      [
        play.alternative([
          play.beat(2.2, {
            porter: act.walk(-0.15, 0.13),
            hunter: act.walk(0.16, -0.14),
            scout: act.walk(-0.15, -0.14),
          }),
          play.beat(2.2, {
            porter: act.walk(-0.074, 0.024),
            hunter: act.walk(0.17, 0.015),
            scout: act.guard(-0.17, 0.015),
          }),
          play.beat(
            1.6,
            {
              porter: act.hit(-0.15, 0.13),
              hunter: act.strike(0.074, -0.024),
              scout: act.cast(-0.074, 0.024),
            },
            { kind: 'slash', from: 'hunter', to: 'porter' },
          ),
          play.beat(
            1.6,
            {
              porter: act.brace(-0.17, 0.015),
              hunter: act.hit(0.16, -0.14),
              scout: act.strike(0.035, -0.011),
            },
            { kind: 'slash', from: 'scout', to: 'hunter' },
          ),
          play.beat(2.2, {
            porter: act.gather(-0.074, 0.024),
            hunter: act.run(0.17, 0.015),
            scout: act.kneel(0.074, -0.024),
          }),
          play.beat(
            1.55,
            {
              porter: act.hit(-0.17, 0.015),
              hunter: act.cast(0.17, 0.015),
              scout: act.guard(0.074, -0.024),
            },
            { kind: 'burst', from: 'hunter', to: 'porter' },
          ),
          play.beat(2.2, {
            porter: act.run(-0.15, 0.13),
            hunter: act.gather(0.16, -0.14),
            scout: act.run(0.17, 0.015),
          }),
          play.beat(
            1.6,
            {
              porter: act.guard(-0.17, 0.015),
              hunter: act.hit(0.16, -0.14),
              scout: act.strike(0.17, 0.015),
            },
            { kind: 'slash', from: 'scout', to: 'hunter' },
          ),
          play.beat(2.4, {
            porter: act.kneel(-0.034, 0.009),
            hunter: act.run(0.28, -0.25),
            scout: act.handoff(0.035, -0.011),
          }),
          play.beat(2.4, {
            porter: act.lift(-0.17, 0.015),
            hunter: act.walk(0.17, 0.015),
            scout: act.bow(0.074, -0.024),
          }),
        ]),
      ],
      [
        play.finale(
          [
            play.beat(2.2, {
              porter: act.walk(-0.15, 0.13),
              hunter: act.walk(0.16, -0.14),
              scout: act.walk(-0.17, 0.015),
            }),
            play.beat(2.3, {
              porter: act.walk(-0.074, 0.024),
              hunter: act.walk(0.17, 0.015),
              scout: act.walk(-0.15, -0.14),
            }),
            play.beat(
              1.55,
              {
                porter: act.guard(-0.074, 0.024),
                hunter: act.strike(0.074, -0.024),
                scout: act.hit(-0.15, -0.14),
              },
              { kind: 'slash', from: 'hunter', to: 'scout' },
            ),
            play.beat(
              1.5,
              {
                porter: act.cast(-0.074, 0.024),
                hunter: act.hit(0.16, -0.14),
                scout: act.guard(-0.15, -0.14),
              },
              { kind: 'burst', from: 'porter', to: 'hunter' },
            ),
            play.beat(2.1, {
              porter: act.run(0.15, 0.15),
              hunter: act.gather(0.074, -0.024),
              scout: act.walk(-0.074, 0.024),
            }),
            play.beat(
              1.6,
              {
                porter: act.hit(0.15, 0.15),
                hunter: act.strike(0.074, -0.024),
                scout: act.guard(0.035, -0.011),
              },
              { kind: 'slash', from: 'hunter', to: 'porter' },
            ),
            play.beat(2.2, {
              porter: act.gather(0.15, 0.15),
              hunter: act.brace(0.17, 0.015),
              scout: act.pull(0.035, -0.011),
            }),
            play.beat(
              1.6,
              {
                porter: act.cast(0.15, 0.15),
                hunter: act.hit(0.17, 0.015),
                scout: act.guard(0.035, -0.011),
              },
              { kind: 'burst', from: 'porter', to: 'hunter' },
            ),
            play.beat(2.4, {
              porter: act.lift(0.074, -0.024),
              hunter: act.walk(0.28, -0.25),
              scout: act.kneel(0.035, -0.011),
            }),
            play.beat(2.3, {
              porter: act.walk(-0.17, 0.015),
              hunter: act.walk(0.17, 0.015),
              scout: act.walk(-0.15, -0.14),
            }),
          ],
          wound('hunter', 'porter'),
        ),
      ],
    ),
    rememberEncounter('The courier and the stolen command seal'),
  ],
};

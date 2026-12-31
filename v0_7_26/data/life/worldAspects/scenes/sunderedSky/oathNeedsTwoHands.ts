import type { WorldScene } from '../../../../../types/worldScene';
import { oathNeedsTwoHandsArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'Two enemies restore a broken oath',
  { roles: ['hunter', 'invoker', 'weaver'], equipment: 'hunter' },
  oathNeedsTwoHandsArt,
);
const opening = [
  play.beat(2.5, {
    hunter: act.walk(-0.17, 0.015),
    invoker: act.walk(0.17, 0.015),
    weaver: act.walk(-0.15, -0.14),
  }),
  play.beat(2.5, {
    hunter: act.gather(-0.074, 0.024),
    invoker: act.kneel(0.074, -0.024),
    weaver: act.pull(-0.034, 0.009),
  }),
  play.beat(2.4, {
    hunter: act.cast(-0.074, 0.024),
    invoker: act.cast(0.074, -0.024),
    weaver: act.guard(-0.15, -0.14),
  }),
];
const closing = [
  play.beat(2.4, {
    hunter: act.walk(-0.17, 0.015),
    invoker: act.walk(0.17, 0.015),
    weaver: act.walk(-0.15, -0.14),
  }),
];

export const oathNeedsTwoHandsScene: WorldScene = {
  id: 'cultivation-oath-needs-two-hands',
  inputs: {
    gathering: { range: 10 },
    site: play.site,
    participants: { hunter: resident, invoker: resident, weaver: resident },
    location: (location) => ['ruinCourt'].some((tag) => location.tags.has(tag)),
    weight: encounterWeight([callings.warden, callings.outlaw, callings.scribe], 1),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(
            2.1,
            {
              hunter: act.hit(-0.17, 0.015),
              invoker: act.guard(0.074, -0.024),
              weaver: act.cast(-0.034, 0.009),
            },
            { kind: 'burst', from: 'invoker', to: 'hunter' },
          ),
          play.beat(
            2.4,
            {
              hunter: act.run(-0.074, 0.024),
              invoker: act.hit(0.17, 0.015),
              weaver: act.guard(-0.15, -0.14),
            },
            { kind: 'slash', from: 'hunter', to: 'invoker' },
          ),
          play.beat(2.6, {
            hunter: act.kneel(-0.074, 0.024),
            invoker: act.handoff(0.074, -0.024),
            weaver: act.pull(-0.034, 0.009),
          }),
          play.beat(2.5, {
            hunter: act.cast(-0.034, 0.009),
            invoker: act.cast(0.035, -0.011),
            weaver: act.brace(-0.15, -0.14),
          }),
          play.beat(2.6, {
            hunter: act.bow(-0.074, 0.024),
            invoker: act.bow(0.074, -0.024),
            weaver: act.lift(-0.034, 0.009),
          }),
          play.beat(2.4, {
            hunter: act.gather(-0.074, 0.024),
            invoker: act.handoff(0.074, -0.024),
            weaver: act.handoff(-0.034, 0.009),
          }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(
            2.1,
            {
              hunter: act.guard(-0.074, 0.024),
              invoker: act.hit(0.17, 0.015),
              weaver: act.cast(-0.034, 0.009),
            },
            { kind: 'burst', from: 'hunter', to: 'invoker' },
          ),
          play.beat(
            2.4,
            {
              hunter: act.hit(-0.17, 0.015),
              invoker: act.run(0.074, -0.024),
              weaver: act.guard(-0.15, -0.14),
            },
            { kind: 'slash', from: 'invoker', to: 'hunter' },
          ),
          play.beat(2.6, {
            hunter: act.kneel(-0.074, 0.024),
            invoker: act.handoff(0.074, -0.024),
            weaver: act.pull(-0.034, 0.009),
          }),
          play.beat(2.5, {
            hunter: act.cast(-0.034, 0.009),
            invoker: act.guard(0.035, -0.011),
            weaver: act.cast(-0.15, -0.14),
          }),
          play.beat(2.6, {
            hunter: act.bow(-0.074, 0.024),
            invoker: act.bow(0.074, -0.024),
            weaver: act.lift(-0.034, 0.009),
          }),
          play.beat(2.4, {
            hunter: act.handoff(-0.074, 0.024),
            invoker: act.lift(0.074, -0.024),
            weaver: act.handoff(-0.034, 0.009),
          }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(
            2.1,
            {
              hunter: act.cast(-0.074, 0.024),
              invoker: act.guard(0.074, -0.024),
              weaver: act.hit(-0.15, -0.14),
            },
            { kind: 'burst', from: 'hunter', to: 'weaver' },
          ),
          play.beat(
            2.4,
            {
              hunter: act.hit(-0.17, 0.015),
              invoker: act.guard(0.074, -0.024),
              weaver: act.cast(-0.034, 0.009),
            },
            { kind: 'burst', from: 'weaver', to: 'hunter' },
          ),
          play.beat(2.6, {
            hunter: act.pull(-0.074, 0.024),
            invoker: act.gather(0.074, -0.024),
            weaver: act.handoff(-0.034, 0.009),
          }),
          play.beat(2.5, {
            hunter: act.guard(-0.074, 0.024),
            invoker: act.cast(0.074, -0.024),
            weaver: act.cast(-0.034, 0.009),
          }),
          play.beat(2.6, {
            hunter: act.bow(-0.074, 0.024),
            invoker: act.bow(0.074, -0.024),
            weaver: act.lift(-0.034, 0.009),
          }),
          play.beat(2.4, {
            hunter: act.gather(-0.074, 0.024),
            invoker: act.handoff(0.074, -0.024),
            weaver: act.handoff(-0.034, 0.009),
          }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('Two enemies restore a broken oath'),
  ],
};

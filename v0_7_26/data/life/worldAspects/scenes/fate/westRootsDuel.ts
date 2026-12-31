import type { WorldScene } from '../../../../../types/worldScene';
import { westRootsDuelArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'The grove turns two companions against each other',
  { roles: ['hunter', 'rider', 'weaver'], equipment: 'hunter' },
  westRootsDuelArt,
);
const opening = [
  play.beat(2.7, {
    hunter: act.walk(-0.15, 0.018),
    rider: act.walk(0.16, 0.032),
    weaver: act.walk(-0.015, 0.3),
  }),
  play.beat(2.5, {
    hunter: act.kneel(-0.15, 0.018),
    rider: act.gather(0.16, 0.032),
    weaver: act.search(-0.015, 0.3),
  }),
  play.beat(2.4, {
    hunter: act.hit(-0.15, 0.018),
    rider: act.hit(0.16, 0.032),
    weaver: act.point(-0.015, 0.3),
  }),
  play.beat(
    2.8,
    { hunter: act.strike(-0.065, 0.007), rider: act.guard(0.063, 0.025), weaver: act.run(0, 0) },
    { kind: 'slash', from: 'hunter', to: 'rider' },
  ),
];
const closing = [
  play.beat(2.8, {
    hunter: act.pull(-0.15, 0.018),
    rider: act.brace(0.16, 0.032),
    weaver: act.walk(0.3, -0.23),
  }),
  play.beat(
    2.5,
    {
      hunter: act.strike(-0.065, 0.007),
      rider: act.guard(0.063, 0.025),
      weaver: act.cast(0.3, -0.23),
    },
    { kind: 'slash', from: 'hunter', to: 'rider' },
  ),
  play.beat(2.7, {
    hunter: act.hit(-0.15, 0.018),
    rider: act.hit(0.16, 0.032),
    weaver: act.strike(0.3, -0.23),
  }),
  play.beat(3, {
    hunter: act.bow(-0.15, 0.018),
    rider: act.kneel(0.16, 0.032),
    weaver: act.gather(0.3, -0.23),
  }),
  play.beat(2.5, {
    hunter: act.gather(-0.15, 0.018),
    rider: act.lift(0.16, 0.032),
    weaver: act.walk(-0.015, 0.3),
  }),
];

export const westRootsDuelScene: WorldScene = {
  id: 'west-roots-duel',
  inputs: {
    gathering: { range: 10 },
    site: play.site,
    participants: { hunter: resident, rider: resident, weaver: resident },
    features: {
      landmark: (feature) =>
        ['fateThorn'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.sword, callings.warden, callings.outlaw], 1.35),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(
            2.3,
            {
              hunter: act.hit(-0.15, 0.018),
              rider: act.strike(0.063, 0.025),
              weaver: act.guard(0, -0.28),
            },
            { kind: 'slash', from: 'rider', to: 'hunter' },
          ),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(
            2.3,
            {
              hunter: act.guard(-0.15, 0.018),
              rider: act.strike(0.063, 0.025),
              weaver: act.guard(0, -0.28),
            },
            { kind: 'slash', from: 'rider', to: 'hunter' },
          ),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(
            2.3,
            {
              hunter: act.strike(-0.065, 0.007),
              rider: act.hit(0.16, 0.032),
              weaver: act.leap(0, -0.28),
            },
            { kind: 'slash', from: 'hunter', to: 'rider' },
          ),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('The grove turns two companions against each other'),
  ],
};

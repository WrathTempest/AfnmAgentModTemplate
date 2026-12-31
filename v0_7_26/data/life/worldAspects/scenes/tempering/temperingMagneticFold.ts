import type { WorldScene } from '../../../../../types/worldScene';
import { temperingMagneticFoldArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'The ridge strips the blades from two duellists',
  { roles: ['hunter', 'rider'], equipment: 'hunter' },
  temperingMagneticFoldArt,
);
const opening = [
  play.beat(2.85, { hunter: act.walk(-0.15, 0.018), rider: act.walk(0.16, 0.032) }),
  play.beat(2.55, { hunter: act.lift(-0.065, 0.007), rider: act.guard(0.063, 0.025) }),
  play.beat(
    2.45,
    { hunter: act.strike(-0.065, 0.007), rider: act.guard(0.063, 0.025) },
    { kind: 'slash', from: 'hunter', to: 'rider' },
  ),
];
const closing = [
  play.beat(2.6, { hunter: act.guard(-0.15, 0.018), rider: act.gather(0.16, 0.032) }),
  play.beat(2.7, { hunter: act.handoff(-0.065, 0.007), rider: act.handoff(0.063, 0.025) }),
  play.beat(2.95, { hunter: act.walk(-0.29, 0.05), rider: act.walk(0.29, 0.06) }),
];

export const temperingMagneticFoldScene: WorldScene = {
  id: 'tempering-magnetic-fold',
  inputs: {
    gathering: { range: 10 },
    site: play.site,
    participants: { hunter: resident, rider: resident },
    features: {
      landmark: (feature) =>
        ['temperingIron'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.sword, callings.smith], 1.35),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(2.7, { hunter: act.hit(-0.15, 0.018), rider: act.hit(0.29, 0.06) }),
          play.beat(2.6, { hunter: act.pull(-0.065, 0.007), rider: act.pull(0.16, 0.032) }),
          play.beat(2.65, { hunter: act.yield(-0.15, 0.018), rider: act.leap(0.063, 0.025) }),
          play.beat(2.55, { hunter: act.lift(-0.065, 0.007), rider: act.pull(0.063, 0.025) }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(2.7, { hunter: act.guard(-0.15, 0.018), rider: act.hit(0.16, 0.032) }),
          play.beat(2.6, { hunter: act.kneel(-0.15, 0.018), rider: act.cast(0.16, 0.032) }),
          play.beat(2.65, { hunter: act.strike(-0.065, 0.007), rider: act.guard(0.063, 0.025) }),
          play.beat(2.55, { hunter: act.pull(-0.065, 0.007), rider: act.lift(0.16, 0.032) }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2.7, { hunter: act.hit(-0.29, 0.05), rider: act.guard(0.063, 0.025) }),
          play.beat(2.6, { hunter: act.cast(-0.065, 0.007), rider: act.pull(0.063, 0.025) }),
          play.beat(2.65, { hunter: act.brace(-0.15, 0.018), rider: act.fly(0.16, 0.032) }),
          play.beat(2.55, { hunter: act.cast(-0.15, 0.018), rider: act.land(0.063, 0.025) }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('The ridge strips the blades from two duellists'),
  ],
};

import type { WorldScene } from '../../../../../types/worldScene';
import { enlightenmentSheathedArchDuelArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'Two sword riders wager their scabbards on the arch',
  { roles: ['hunter', 'rider'], equipment: 'hunter' },
  enlightenmentSheathedArchDuelArt,
);
const opening = [
  play.beat(2.85, { hunter: act.walk(-0.15, 0.018), rider: act.walk(0.16, 0.032) }),
  play.beat(2.55, { hunter: act.lift(-0.065, 0.007), rider: act.bow(0.063, 0.025) }),
  play.beat(2.45, { hunter: act.guard(-0.15, 0.018), rider: act.guard(0.16, 0.032) }),
];
const closing = [
  play.beat(2.7, { hunter: act.handoff(-0.065, 0.007), rider: act.handoff(0.063, 0.025) }),
  play.beat(2.95, { hunter: act.walk(-0.29, 0.05), rider: act.walk(0.29, 0.06) }),
];

export const enlightenmentSheathedArchDuelScene: WorldScene = {
  id: 'enlightenment-sheathed-arch-duel',
  inputs: {
    gathering: { range: 10 },
    site: play.site,
    participants: { hunter: resident, rider: resident },
    features: {
      landmark: (feature) =>
        ['skyChasm'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.sword, callings.outlaw], 1.35),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(
            2.7,
            { hunter: act.strike(-0.065, 0.007), rider: act.hit(0.29, 0.06) },
            { kind: 'slash', from: 'hunter', to: 'rider' },
          ),
          play.beat(
            2.6,
            { hunter: act.hit(-0.29, 0.05), rider: act.strike(0.063, 0.025) },
            { kind: 'slash', from: 'rider', to: 'hunter' },
          ),
          play.beat(2.65, { hunter: act.leap(-0.15, 0.018), rider: act.leap(0.16, 0.032) }),
          play.beat(
            2.55,
            { hunter: act.strike(-0.065, 0.007), rider: act.guard(0.063, 0.025) },
            { kind: 'slash', from: 'hunter', to: 'rider' },
          ),
          play.beat(2.6, { hunter: act.gather(-0.15, 0.018), rider: act.kneel(0.16, 0.032) }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(
            2.7,
            { hunter: act.hit(-0.29, 0.05), rider: act.strike(0.063, 0.025) },
            { kind: 'slash', from: 'rider', to: 'hunter' },
          ),
          play.beat(
            2.6,
            { hunter: act.strike(-0.065, 0.007), rider: act.guard(0.16, 0.032) },
            { kind: 'slash', from: 'hunter', to: 'rider' },
          ),
          play.beat(2.65, { hunter: act.fly(0.3, -0.23), rider: act.cast(0.16, 0.032) }),
          play.beat(
            2.55,
            { hunter: act.land(-0.15, 0.018), rider: act.strike(0.063, 0.025) },
            { kind: 'slash', from: 'rider', to: 'hunter' },
          ),
          play.beat(2.6, { hunter: act.bow(-0.15, 0.018), rider: act.gather(0.16, 0.032) }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2.7, { hunter: act.fly(0.3, -0.23), rider: act.guard(0.063, 0.025) }),
          play.beat(
            2.6,
            { hunter: act.strike(-0.065, 0.007), rider: act.hit(0.29, 0.06) },
            { kind: 'slash', from: 'hunter', to: 'rider' },
          ),
          play.beat(2.65, { hunter: act.cast(-0.15, 0.018), rider: act.fly(0.32, 0.23) }),
          play.beat(2.55, { hunter: act.guard(-0.065, 0.007), rider: act.land(0.063, 0.025) }),
          play.beat(2.6, { hunter: act.gather(-0.065, 0.007), rider: act.bow(0.063, 0.025) }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('Two sword riders wager their scabbards on the arch'),
  ],
};

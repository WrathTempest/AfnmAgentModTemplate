import type { WorldScene } from '../../../../../types/worldScene';
import { enlightenmentSwordBelowTheSpanArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'The lost sword answers a bell below the bridge',
  { roles: ['scribe', 'rider'], equipment: 'scribe' },
  enlightenmentSwordBelowTheSpanArt,
);
const opening = [
  play.beat(2.85, { scribe: act.walk(-0.15, 0.018), rider: act.walk(0.16, 0.032) }),
  play.beat(2.55, { scribe: act.kneel(-0.065, 0.007), rider: act.lift(0.16, 0.032) }),
  play.beat(2.45, { scribe: act.lift(-0.065, 0.007), rider: act.search(0.29, 0.06) }),
];
const closing = [
  play.beat(2.6, { scribe: act.bow(-0.065, 0.007), rider: act.land(0.16, 0.032) }),
  play.beat(2.7, { scribe: act.handoff(-0.065, 0.007), rider: act.lift(0.16, 0.032) }),
  play.beat(2.95, { scribe: act.walk(-0.29, 0.05), rider: act.walk(0.29, 0.06) }),
];

export const enlightenmentSwordBelowTheSpanScene: WorldScene = {
  id: 'enlightenment-sword-below-the-span',
  inputs: {
    site: play.site,
    participants: { scribe: resident, rider: resident },
    features: {
      landmark: (feature) =>
        ['skyChasm'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.sword, callings.smith, callings.scribe], 1.35),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(2.7, { scribe: act.hit(-0.15, 0.018), rider: act.fly(0.3, -0.23) }),
          play.beat(2.6, { scribe: act.pull(-0.065, 0.007), rider: act.fly(0.32, 0.23) }),
          play.beat(2.65, { scribe: act.cast(-0.15, 0.018), rider: act.strike(0.063, 0.025) }),
          play.beat(2.55, { scribe: act.lift(-0.15, 0.018), rider: act.gather(0.063, 0.025) }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(2.7, { scribe: act.guard(-0.15, 0.018), rider: act.fly(0.063, 0.025) }),
          play.beat(2.6, { scribe: act.lift(-0.065, 0.007), rider: act.hit(0.29, 0.06) }),
          play.beat(2.65, { scribe: act.pull(-0.065, 0.007), rider: act.fly(0.16, 0.032) }),
          play.beat(2.55, { scribe: act.cast(-0.065, 0.007), rider: act.land(0.16, 0.032) }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2.7, { scribe: act.cast(-0.065, 0.007), rider: act.leap(0.16, 0.032) }),
          play.beat(2.6, { scribe: act.kneel(-0.15, 0.018), rider: act.fly(0.3, -0.23) }),
          play.beat(2.65, { scribe: act.lift(-0.065, 0.007), rider: act.fly(0.063, 0.025) }),
          play.beat(2.55, { scribe: act.brace(-0.15, 0.018), rider: act.gather(0.063, 0.025) }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('The lost sword answers a bell below the bridge'),
  ],
};

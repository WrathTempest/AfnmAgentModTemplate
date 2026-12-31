import type { WorldScene } from '../../../../../types/worldScene';
import { westMountainHoldsItsBreathArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'A formation catches a falling rock',
  { roles: ['forgemaster', 'traveller'], equipment: 'forgemaster' },
  westMountainHoldsItsBreathArt,
);
const opening = [
  play.beat(2.7, { forgemaster: act.walk(-0.15, 0.018), traveller: act.walk(0.29, 0.06) }),
  play.beat(2.7, { forgemaster: act.strike(-0.065, 0.007), traveller: act.point(0.29, 0.06) }),
  play.beat(2.7, { forgemaster: act.hit(-0.15, 0.018), traveller: act.leap(0.16, 0.032) }),
  play.beat(2.7, { forgemaster: act.cast(-0.15, 0.018), traveller: act.brace(0.16, 0.032) }),
];
const closing = [
  play.beat(2.8, { forgemaster: act.kneel(-0.065, 0.007), traveller: act.lift(0.16, 0.032) }),
  play.beat(2.8, { forgemaster: act.lift(-0.065, 0.007), traveller: act.hit(0.16, 0.032) }),
  play.beat(3, { forgemaster: act.brace(-0.15, 0.018), traveller: act.pull(0.16, 0.032) }),
  play.beat(3, { forgemaster: act.gather(-0.15, 0.018), traveller: act.bow(0.16, 0.032) }),
];

export const westMountainHoldsItsBreathScene: WorldScene = {
  id: 'west-mountain-holds-its-breath',
  inputs: {
    site: play.site,
    participants: { forgemaster: resident, traveller: resident },
    location: (location) => !location.tags.has('road'),
    features: {
      landmark: (feature) =>
        ['ridge'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.smith, callings.scribe, callings.warden], 1.35),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(3, { forgemaster: act.pull(-0.15, 0.018), traveller: act.leap(0.3, -0.23) }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(3, { forgemaster: act.guard(-0.065, 0.007), traveller: act.run(0, -0.28) }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(3, { forgemaster: act.brace(-0.15, 0.018), traveller: act.leap(0.32, 0.23) }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('A formation catches a falling rock'),
  ],
};

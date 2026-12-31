import type { WorldScene } from '../../../../../types/worldScene';
import { westSwordInTheScreeArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'Three buried swords answer one hammer',
  { roles: ['forgemaster', 'rider'], equipment: 'forgemaster' },
  westSwordInTheScreeArt,
);
const opening = [
  play.beat(2.8, { forgemaster: act.walk(-0.15, 0.018), rider: act.walk(0.16, 0.032) }),
  play.beat(2.6, { forgemaster: act.strike(-0.065, 0.007), rider: act.guard(0.16, 0.032) }),
  play.beat(2.7, { forgemaster: act.kneel(-0.065, 0.007), rider: act.point(0.16, 0.032) }),
  play.beat(2.6, { forgemaster: act.hit(-0.15, 0.018), rider: act.leap(0.063, 0.025) }),
];
const closing = [
  play.beat(2.9, { forgemaster: act.pull(-0.15, 0.018), rider: act.guard(0.29, 0.06) }),
  play.beat(3, { forgemaster: act.bow(-0.15, 0.018), rider: act.lift(0.16, 0.032) }),
  play.beat(2.8, { forgemaster: act.gather(-0.15, 0.018), rider: act.handoff(0.16, 0.032) }),
  play.beat(2.7, { forgemaster: act.walk(-0.15, 0.018), rider: act.bow(0.16, 0.032) }),
];

export const westSwordInTheScreeScene: WorldScene = {
  id: 'west-sword-in-the-scree',
  inputs: {
    site: play.site,
    participants: { forgemaster: resident, rider: resident },
    location: (location) => !location.tags.has('road'),
    features: {
      landmark: (feature) =>
        ['ridge'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.smith, callings.sword], 1.35),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(2.8, { forgemaster: act.guard(-0.15, 0.018), rider: act.strike(0.16, 0.032) }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(2.8, { forgemaster: act.cast(-0.15, 0.018), rider: act.brace(0.16, 0.032) }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2.8, { forgemaster: act.point(-0.15, 0.018), rider: act.strike(0.063, 0.025) }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('Three buried swords answer one hammer'),
  ],
};

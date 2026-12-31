import type { WorldScene } from '../../../../../types/worldScene';
import { westSingingSplinterArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'A crystal splinter sings its way home',
  { roles: ['weaver', 'forgemaster'], equipment: 'weaver' },
  westSingingSplinterArt,
);
const opening = [
  play.beat(2.8, { weaver: act.walk(-0.15, 0.018), forgemaster: act.walk(0.16, 0.032) }),
  play.beat(2.7, { weaver: act.kneel(-0.065, 0.007), forgemaster: act.strike(0.16, 0.032) }),
  play.beat(2.6, { weaver: act.hit(-0.15, 0.018), forgemaster: act.guard(0.16, 0.032) }),
  play.beat(2.8, { weaver: act.lift(-0.15, 0.018), forgemaster: act.cast(0.063, 0.025) }),
];
const closing = [
  play.beat(2.6, { weaver: act.lift(-0.15, 0.018), forgemaster: act.strike(0.16, 0.032) }),
  play.beat(3, { weaver: act.gather(-0.065, 0.007), forgemaster: act.pull(0.16, 0.032) }),
  play.beat(2.7, { weaver: act.handoff(-0.15, 0.018), forgemaster: act.bow(0.16, 0.032) }),
  play.beat(2.6, { weaver: act.walk(-0.15, 0.018), forgemaster: act.lift(0.16, 0.032) }),
];

export const westSingingSplinterScene: WorldScene = {
  id: 'west-singing-splinter',
  inputs: {
    site: play.site,
    participants: { weaver: resident, forgemaster: resident },
    location: (location) => !location.tags.has('road'),
    features: {
      landmark: (feature) =>
        ['crystal'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.smith, callings.seeker], 1.35),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(2.8, { weaver: act.pull(-0.29, 0.05), forgemaster: act.brace(0.16, 0.032) }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(2.8, { weaver: act.guard(-0.15, 0.018), forgemaster: act.lift(0.16, 0.032) }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2.8, { weaver: act.brace(-0.15, 0.018), forgemaster: act.guard(0.063, 0.025) }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('A crystal splinter sings its way home'),
  ],
};

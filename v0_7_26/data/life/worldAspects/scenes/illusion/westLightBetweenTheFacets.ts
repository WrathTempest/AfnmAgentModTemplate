import type { WorldScene } from '../../../../../types/worldScene';
import { westLightBetweenTheFacetsArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'The fan admits only one colour',
  { roles: ['sage', 'weaver'], equipment: 'sage' },
  westLightBetweenTheFacetsArt,
);
const opening = [
  play.beat(2.6, { sage: act.walk(-0.15, 0.018), weaver: act.walk(0.29, 0.06) }),
  play.beat(2.8, { sage: act.lift(-0.15, 0.018), weaver: act.kneel(0.29, 0.06) }),
  play.beat(2.6, { sage: act.guard(-0.15, 0.018), weaver: act.gather(0.16, 0.032) }),
  play.beat(2.9, { sage: act.hit(-0.29, 0.05), weaver: act.brace(0.16, 0.032) }),
];
const closing = [
  play.beat(2.7, { sage: act.cast(-0.065, 0.007), weaver: act.pull(0.063, 0.025) }),
  play.beat(3.1, { sage: act.point(-0.15, 0.018), weaver: act.handoff(0.16, 0.032) }),
  play.beat(2.6, { sage: act.bow(-0.15, 0.018), weaver: act.lift(0.16, 0.032) }),
  play.beat(2.7, { sage: act.gather(-0.15, 0.018), weaver: act.walk(0.29, 0.06) }),
];

export const westLightBetweenTheFacetsScene: WorldScene = {
  id: 'west-light-between-the-facets',
  inputs: {
    site: play.site,
    participants: { sage: resident, weaver: resident },
    location: (location) => !location.tags.has('road'),
    features: {
      landmark: (feature) =>
        ['crystal'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.scribe, callings.seeker], 1.35),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(2.9, { sage: act.guard(-0.15, 0.018), weaver: act.lift(0.063, 0.025) }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(2.9, { sage: act.kneel(-0.15, 0.018), weaver: act.cast(0.16, 0.032) }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2.9, { sage: act.guard(-0.15, 0.018), weaver: act.leap(0.063, 0.025) }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('The fan admits only one colour'),
  ],
};

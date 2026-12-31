import type { WorldScene } from '../../../../../types/worldScene';
import { westSecondPanArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'The chasm claims the heavier future',
  { roles: ['sage', 'scribe'], equipment: 'sage' },
  westSecondPanArt,
);
const opening = [
  play.beat(2.7, { sage: act.walk(-0.15, 0.018), scribe: act.walk(0.16, 0.032) }),
  play.beat(2.8, { sage: act.kneel(-0.065, 0.007), scribe: act.lift(0.16, 0.032) }),
  play.beat(2.6, { sage: act.lift(-0.15, 0.018), scribe: act.handoff(0.063, 0.025) }),
  play.beat(2.9, { sage: act.hit(-0.15, 0.018), scribe: act.pull(0.16, 0.032) }),
];
const closing = [
  play.beat(2.8, { sage: act.handoff(-0.065, 0.007), scribe: act.lift(0.063, 0.025) }),
  play.beat(2.9, { sage: act.gather(-0.15, 0.018), scribe: act.guard(0.16, 0.032) }),
  play.beat(2.9, { sage: act.bow(-0.15, 0.018), scribe: act.lift(0.16, 0.032) }),
  play.beat(2.6, { sage: act.walk(-0.15, 0.018), scribe: act.bow(0.16, 0.032) }),
];

export const westSecondPanScene: WorldScene = {
  id: 'west-second-pan',
  inputs: {
    site: play.site,
    participants: { sage: resident, scribe: resident },
    location: (location) => !location.tags.has('road'),
    features: {
      landmark: (feature) =>
        ['fateChasm'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.seeker, callings.scribe], 1.35),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(2.8, { sage: act.guard(-0.15, 0.018), scribe: act.kneel(0.16, 0.032) }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(2.8, { sage: act.pull(-0.065, 0.007), scribe: act.hit(0.16, 0.032) }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2.8, { sage: act.kneel(-0.065, 0.007), scribe: act.brace(0.16, 0.032) }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('The chasm claims the heavier future'),
  ],
};

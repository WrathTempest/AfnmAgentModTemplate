import type { WorldScene } from '../../../../../types/worldScene';
import { westBentArrowArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'A crystal turns an arrow back on its archer',
  { roles: ['hunter', 'rider'], equipment: 'hunter' },
  westBentArrowArt,
);
const opening = [
  play.beat(2.7, { hunter: act.walk(-0.15, 0.018), rider: act.walk(0.16, 0.032) }),
  play.beat(2.8, { hunter: act.lift(-0.15, 0.018), rider: act.kneel(0.16, 0.032) }),
  play.beat(2.7, { hunter: act.strike(-0.15, 0.018), rider: act.guard(0.16, 0.032) }),
  play.beat(2.3, { hunter: act.hit(-0.29, 0.05), rider: act.leap(0.063, 0.025) }),
];
const closing = [
  play.beat(2.8, { hunter: act.pull(-0.15, 0.018), rider: act.handoff(0.16, 0.032) }),
  play.beat(3, { hunter: act.gather(-0.065, 0.007), rider: act.lift(0.16, 0.032) }),
  play.beat(2.8, { hunter: act.bow(-0.15, 0.018), rider: act.handoff(0.16, 0.032) }),
  play.beat(2.6, { hunter: act.walk(-0.15, 0.018), rider: act.bow(0.16, 0.032) }),
];

export const westBentArrowScene: WorldScene = {
  id: 'west-bent-arrow',
  inputs: {
    site: play.site,
    participants: { hunter: resident, rider: resident },
    location: (location) => !location.tags.has('road'),
    features: {
      landmark: (feature) =>
        ['crystal'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.warden, callings.outlaw], 1.35),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(2.8, { hunter: act.guard(-0.15, 0.018), rider: act.guard(0.063, 0.025) }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(2.8, { hunter: act.leap(0, -0.28), rider: act.strike(0.16, 0.032) }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2.8, { hunter: act.hit(-0.15, 0.018), rider: act.brace(0.16, 0.032) }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('A crystal turns an arrow back on its archer'),
  ],
};

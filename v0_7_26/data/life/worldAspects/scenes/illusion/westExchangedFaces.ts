import type { WorldScene } from '../../../../../types/worldScene';
import { westExchangedFacesArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'Two disciples exchange faces in the mirror',
  { roles: ['forgemaster', 'sage'], equipment: 'forgemaster' },
  westExchangedFacesArt,
);
const opening = [
  play.beat(2.7, { forgemaster: act.walk(-0.15, 0.018), sage: act.walk(0.16, 0.032) }),
  play.beat(2.7, { forgemaster: act.lift(-0.065, 0.007), sage: act.bow(0.063, 0.025) }),
  play.beat(2.6, { forgemaster: act.kneel(-0.065, 0.007), sage: act.kneel(0.063, 0.025) }),
  play.beat(2.7, { forgemaster: act.hit(-0.15, 0.018), sage: act.hit(0.16, 0.032) }),
];
const closing = [
  play.beat(2.6, { forgemaster: act.circle(0, -0.28), sage: act.walk(0.063, 0.025) }),
  play.beat(3, { forgemaster: act.lift(-0.065, 0.007), sage: act.handoff(0.063, 0.025) }),
  play.beat(2.7, { forgemaster: act.bow(-0.15, 0.018), sage: act.lift(0.16, 0.032) }),
  play.beat(2.8, { forgemaster: act.gather(-0.15, 0.018), sage: act.walk(0.16, 0.032) }),
];

export const westExchangedFacesScene: WorldScene = {
  id: 'west-exchanged-faces',
  inputs: {
    gathering: { range: 10 },
    site: play.site,
    participants: { forgemaster: resident, sage: resident },
    location: (location) => !location.tags.has('road'),
    features: {
      landmark: (feature) =>
        ['mirror'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.outlaw, callings.seeker], 1.35),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(3.1, { forgemaster: act.point(-0.15, 0.018), sage: act.guard(0.16, 0.032) }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(3.1, { forgemaster: act.guard(-0.15, 0.018), sage: act.point(0.16, 0.032) }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(3.1, { forgemaster: act.bow(-0.15, 0.018), sage: act.hit(0.16, 0.032) }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('Two disciples exchange faces in the mirror'),
  ],
};

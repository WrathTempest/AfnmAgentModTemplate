import type { WorldScene } from '../../../../../types/worldScene';
import { goldSeamSurgeryArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'Pulling a broken needle out of the conducting seam',
  { roles: ['sage', 'scribe'], equipment: 'sage' },
  goldSeamSurgeryArt,
);
const opening = [
  play.beat(2.5, { sage: act.walk(-0.074, 0.024), scribe: act.walk(0.17, 0.015) }),
  play.beat(2.5, { sage: act.search(-0.034, 0.009), scribe: act.kneel(0.074, -0.024) }),
];
const closing = [
  play.beat(2.5, { sage: act.lift(-0.074, 0.024), scribe: act.handoff(0.074, -0.024) }),
  play.beat(2.4, { sage: act.walk(-0.17, 0.015), scribe: act.walk(0.16, -0.14) }),
];

export const goldSeamSurgeryScene: WorldScene = {
  id: 'cultivation-gold-seam-surgery',
  inputs: {
    site: play.site,
    participants: { sage: resident, scribe: resident },
    features: {
      landmark: (feature) =>
        ['goldPillar'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.healer, callings.smith], 1),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(2.6, { sage: act.pull(-0.074, 0.024), scribe: act.kneel(0.074, -0.024) }),
          play.beat(2, { sage: act.hit(-0.17, 0.015), scribe: act.gather(0.16, -0.14) }),
          play.beat(2.5, { sage: act.guard(-0.074, 0.024), scribe: act.cast(0.16, -0.14) }),
          play.beat(2.4, { sage: act.pull(-0.034, 0.009), scribe: act.brace(0.074, -0.024) }),
          play.beat(2.4, { sage: act.lift(-0.074, 0.024), scribe: act.handoff(0.074, -0.024) }),
          play.beat(2.5, { sage: act.bow(-0.074, 0.024), scribe: act.lift(0.074, -0.024) }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(2.6, { sage: act.gather(-0.034, 0.009), scribe: act.cast(0.074, -0.024) }),
          play.beat(2, { sage: act.guard(-0.074, 0.024), scribe: act.hit(0.17, 0.015) }),
          play.beat(2.5, { sage: act.kneel(-0.074, 0.024), scribe: act.gather(0.17, 0.015) }),
          play.beat(2.4, { sage: act.cast(-0.034, 0.009), scribe: act.pull(0.074, -0.024) }),
          play.beat(2.4, { sage: act.kneel(-0.074, 0.024), scribe: act.lift(0.074, -0.024) }),
          play.beat(2.5, { sage: act.handoff(-0.074, 0.024), scribe: act.bow(0.074, -0.024) }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2.6, { sage: act.pull(-0.034, 0.009), scribe: act.guard(0.074, -0.024) }),
          play.beat(2, { sage: act.hit(-0.15, 0.13), scribe: act.cast(0.074, -0.024) }),
          play.beat(2.5, { sage: act.gather(-0.074, 0.024), scribe: act.strike(0.16, -0.14) }),
          play.beat(2.4, { sage: act.brace(-0.074, 0.024), scribe: act.pull(0.074, -0.024) }),
          play.beat(2.4, { sage: act.cast(-0.034, 0.009), scribe: act.hit(0.16, -0.14) }),
          play.beat(2.5, { sage: act.kneel(-0.074, 0.024), scribe: act.gather(0.074, -0.024) }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('Pulling a broken needle out of the conducting seam'),
  ],
};

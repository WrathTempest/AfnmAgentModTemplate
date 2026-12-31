import type { WorldScene } from '../../../../../types/worldScene';
import { breathBeneathTheAshArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'The ash closes over a breathing aperture',
  { roles: ['sage', 'scout'], equipment: 'sage' },
  breathBeneathTheAshArt,
);
const opening = [
  play.beat(2.5, { sage: act.walk(-0.074, 0.024), scout: act.walk(0.16, -0.14) }),
  play.beat(2.5, { sage: act.search(-0.034, 0.009), scout: act.kneel(0.074, -0.024) }),
];
const closing = [
  play.beat(2.5, { sage: act.gather(-0.074, 0.024), scout: act.lift(0.074, -0.024) }),
  play.beat(2.4, { sage: act.walk(-0.17, 0.015), scout: act.walk(0.17, 0.015) }),
];

export const breathBeneathTheAshScene: WorldScene = {
  id: 'cultivation-breath-beneath-the-ash',
  inputs: {
    site: play.site,
    participants: { sage: resident, scout: resident },
    features: {
      landmark: (feature) =>
        ['cinderRidge'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.healer, callings.seeker], 1),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(2.6, { sage: act.meditate(-0.074, 0.024), scout: act.search(0.074, -0.024) }),
          play.beat(2, { sage: act.hit(-0.15, 0.13), scout: act.brace(0.17, 0.015) }),
          play.beat(2.5, { sage: act.kneel(-0.15, 0.13), scout: act.gather(0.074, -0.024) }),
          play.beat(2.4, { sage: act.pull(-0.074, 0.024), scout: act.cast(0.074, -0.024) }),
          play.beat(2.4, { sage: act.meditate(-0.074, 0.024), scout: act.lift(0.17, 0.015) }),
          play.beat(2.5, { sage: act.drink(-0.074, 0.024), scout: act.bow(0.074, -0.024) }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(2.6, { sage: act.meditate(-0.074, 0.024), scout: act.gather(0.074, -0.024) }),
          play.beat(2, { sage: act.brace(-0.15, 0.13), scout: act.hit(0.17, 0.015) }),
          play.beat(2.5, { sage: act.cast(-0.034, 0.009), scout: act.kneel(0.17, 0.015) }),
          play.beat(2.4, { sage: act.guard(-0.074, 0.024), scout: act.pull(0.16, -0.14) }),
          play.beat(2.4, { sage: act.cast(-0.034, 0.009), scout: act.kneel(0.074, -0.024) }),
          play.beat(2.5, { sage: act.handoff(-0.074, 0.024), scout: act.drink(0.074, -0.024) }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2.6, { sage: act.meditate(-0.074, 0.024), scout: act.brace(0.074, -0.024) }),
          play.beat(2, { sage: act.down(-0.15, 0.13), scout: act.cast(0.17, 0.015) }),
          play.beat(2.5, { sage: act.kneel(-0.15, 0.13), scout: act.cast(0.074, -0.024) }),
          play.beat(2.4, { sage: act.pull(-0.074, 0.024), scout: act.lift(0.074, -0.024) }),
          play.beat(2.4, { sage: act.meditate(-0.074, 0.024), scout: act.handoff(0.035, -0.011) }),
          play.beat(2.5, { sage: act.bow(-0.074, 0.024), scout: act.cast(0.17, 0.015) }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('The ash closes over a breathing aperture'),
  ],
};

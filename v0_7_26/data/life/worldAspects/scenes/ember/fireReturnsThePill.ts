import type { WorldScene } from '../../../../../types/worldScene';
import { fireReturnsThePillArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'The fire returns the pill',
  { roles: ['sage', 'scout'], equipment: 'sage' },
  fireReturnsThePillArt,
);
const opening = [
  play.beat(2.4, { sage: act.walk(-0.074, 0.024), scout: act.walk(0.16, -0.14) }),
  play.beat(2.7, { sage: act.gather(-0.074, 0.024), scout: act.kneel(0.074, -0.024) }),
  play.beat(2.4, { sage: act.cast(-0.034, 0.009), scout: act.lift(0.074, -0.024) }),
];
const closing = [play.beat(2.4, { sage: act.walk(-0.17, 0.015), scout: act.walk(0.16, -0.14) })];

export const fireReturnsThePillScene: WorldScene = {
  id: 'cultivation-fire-returns-the-pill',
  inputs: {
    site: play.site,
    participants: { sage: resident, scout: resident },
    features: {
      landmark: (feature) =>
        ['fireLake'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.healer, callings.smith], 1),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(2.2, { sage: act.hit(-0.17, 0.015), scout: act.brace(0.074, -0.024) }),
          play.beat(2.4, { sage: act.kneel(-0.17, 0.015), scout: act.pull(0.074, -0.024) }),
          play.beat(2.2, { sage: act.lift(-0.074, 0.024), scout: act.gather(0.035, -0.011) }),
          play.beat(2.5, { sage: act.cast(-0.074, 0.024), scout: act.handoff(0.074, -0.024) }),
          play.beat(2.3, { sage: act.drink(-0.074, 0.024), scout: act.bow(0.17, 0.015) }),
          play.beat(2.5, { sage: act.kneel(-0.074, 0.024), scout: act.lift(0.17, 0.015) }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(2.2, { sage: act.brace(-0.074, 0.024), scout: act.hit(0.16, -0.14) }),
          play.beat(2.4, { sage: act.cast(-0.034, 0.009), scout: act.run(0.17, 0.015) }),
          play.beat(2.2, { sage: act.guard(-0.074, 0.024), scout: act.gather(0.074, -0.024) }),
          play.beat(2.5, { sage: act.pull(-0.074, 0.024), scout: act.cast(0.074, -0.024) }),
          play.beat(2.3, { sage: act.handoff(-0.034, 0.009), scout: act.gather(0.074, -0.024) }),
          play.beat(2.5, { sage: act.gather(-0.074, 0.024), scout: act.lift(0.17, 0.015) }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2.2, { sage: act.leap(-0.15, 0.13), scout: act.guard(0.074, -0.024) }),
          play.beat(2.4, { sage: act.point(-0.074, 0.024), scout: act.fly(0.16, -0.14) }),
          play.beat(2.2, { sage: act.kneel(-0.034, 0.009), scout: act.fly(0.17, 0.015) }),
          play.beat(2.5, { sage: act.guard(-0.074, 0.024), scout: act.land(0.074, -0.024) }),
          play.beat(2.3, { sage: act.meditate(-0.074, 0.024), scout: act.cast(0.074, -0.024) }),
          play.beat(2.5, { sage: act.lift(-0.074, 0.024), scout: act.handoff(0.035, -0.011) }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('The fire returns the pill'),
  ],
};

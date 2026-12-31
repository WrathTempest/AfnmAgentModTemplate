import type { WorldScene } from '../../../../../types/worldScene';
import { ridgeAnswersTheBellArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'A buried bell answers the ridge',
  { roles: ['elder', 'hunter'], equipment: 'elder' },
  ridgeAnswersTheBellArt,
);
const opening = [
  play.beat(2.5, { elder: act.walk(-0.074, 0.024), hunter: act.walk(0.17, 0.015) }),
  play.beat(2.5, { elder: act.lift(-0.074, 0.024), hunter: act.search(0.074, -0.024) }),
];
const closing = [
  play.beat(2.5, { elder: act.gather(-0.074, 0.024), hunter: act.lift(0.17, 0.015) }),
  play.beat(2.4, { elder: act.walk(-0.17, 0.015), hunter: act.walk(0.16, -0.14) }),
];

export const ridgeAnswersTheBellScene: WorldScene = {
  id: 'cultivation-ridge-answers-the-bell',
  inputs: {
    site: play.site,
    participants: { elder: resident, hunter: resident },
    features: {
      landmark: (feature) =>
        ['cinderRidge'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.smith, callings.seeker], 1),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(2.6, { elder: act.cast(-0.074, 0.024), hunter: act.gather(0.074, -0.024) }),
          play.beat(2, { elder: act.guard(-0.074, 0.024), hunter: act.hit(0.16, -0.14) }),
          play.beat(2.5, { elder: act.point(-0.034, 0.009), hunter: act.run(0.16, -0.14) }),
          play.beat(2.4, { elder: act.strike(-0.034, 0.009), hunter: act.kneel(0.16, -0.14) }),
          play.beat(2.4, { elder: act.pull(-0.074, 0.024), hunter: act.lift(0.074, -0.024) }),
          play.beat(2.5, { elder: act.handoff(-0.034, 0.009), hunter: act.bow(0.17, 0.015) }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(2.6, { elder: act.cast(-0.074, 0.024), hunter: act.point(0.074, -0.024) }),
          play.beat(2, { elder: act.hit(-0.17, 0.015), hunter: act.guard(0.17, 0.015) }),
          play.beat(2.5, { elder: act.kneel(-0.15, 0.13), hunter: act.cast(0.074, -0.024) }),
          play.beat(2.4, { elder: act.lift(-0.074, 0.024), hunter: act.strike(0.074, -0.024) }),
          play.beat(2.4, { elder: act.brace(-0.074, 0.024), hunter: act.gather(0.074, -0.024) }),
          play.beat(2.5, { elder: act.bow(-0.074, 0.024), hunter: act.handoff(0.074, -0.024) }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2.6, { elder: act.lift(-0.074, 0.024), hunter: act.kneel(0.074, -0.024) }),
          play.beat(2, { elder: act.brace(-0.034, 0.009), hunter: act.hit(0.17, 0.015) }),
          play.beat(2.5, { elder: act.cast(-0.074, 0.024), hunter: act.run(0.16, -0.14) }),
          play.beat(2.4, { elder: act.gather(-0.074, 0.024), hunter: act.strike(0.16, -0.14) }),
          play.beat(2.4, { elder: act.pull(-0.034, 0.009), hunter: act.guard(0.17, 0.015) }),
          play.beat(2.5, { elder: act.lift(-0.074, 0.024), hunter: act.bow(0.074, -0.024) }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('A buried bell answers the ridge'),
  ],
};

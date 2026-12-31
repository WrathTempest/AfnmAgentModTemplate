import type { WorldScene } from '../../../../../types/worldScene';
import { pillarThatStealsSwordsArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'The pillar takes the swordsman’s blade',
  { roles: ['hunter', 'invoker'], equipment: 'hunter' },
  pillarThatStealsSwordsArt,
);
const opening = [
  play.beat(2.4, { hunter: act.walk(-0.074, 0.024), invoker: act.walk(0.16, -0.14) }),
  play.beat(2.2, { hunter: act.guard(-0.034, 0.009), invoker: act.kneel(0.074, -0.024) }),
  play.beat(2.4, { hunter: act.pull(-0.074, 0.024), invoker: act.point(0.074, -0.024) }),
  play.beat(2.2, { hunter: act.hit(-0.17, 0.015), invoker: act.brace(0.035, -0.011) }),
];
const closing = [
  play.beat(2.3, { hunter: act.walk(-0.17, 0.015), invoker: act.walk(0.16, -0.14) }),
];

export const pillarThatStealsSwordsScene: WorldScene = {
  id: 'cultivation-pillar-that-steals-swords',
  inputs: {
    site: play.site,
    participants: { hunter: resident, invoker: resident },
    features: {
      landmark: (feature) =>
        ['goldPillar'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.sword, callings.smith], 1),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(2.5, { hunter: act.run(-0.15, -0.14), invoker: act.cast(0.074, -0.024) }),
          play.beat(2.2, { hunter: act.fly(0.16, -0.14), invoker: act.pull(0.074, -0.024) }),
          play.beat(2.3, { hunter: act.strike(0.16, -0.14), invoker: act.guard(0.074, -0.024) }),
          play.beat(2.5, { hunter: act.land(0.17, 0.015), invoker: act.gather(0.074, -0.024) }),
          play.beat(2.4, { hunter: act.handoff(0.074, -0.024), invoker: act.lift(0.035, -0.011) }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(2.5, { hunter: act.kneel(-0.15, 0.13), invoker: act.lift(0.074, -0.024) }),
          play.beat(2.2, { hunter: act.cast(-0.074, 0.024), invoker: act.hit(0.17, 0.015) }),
          play.beat(2.3, { hunter: act.guard(-0.034, 0.009), invoker: act.cast(0.16, -0.14) }),
          play.beat(2.5, { hunter: act.lift(-0.074, 0.024), invoker: act.gather(0.16, -0.14) }),
          play.beat(2.4, { hunter: act.bow(-0.074, 0.024), invoker: act.guard(0.16, -0.14) }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2.5, { hunter: act.guard(-0.17, 0.015), invoker: act.strike(0.074, -0.024) }),
          play.beat(2.2, { hunter: act.strike(-0.074, 0.024), invoker: act.cast(0.17, 0.015) }),
          play.beat(2.3, { hunter: act.leap(0.17, 0.015), invoker: act.pull(0.074, -0.024) }),
          play.beat(2.5, { hunter: act.gather(0.17, 0.015), invoker: act.kneel(0.035, -0.011) }),
          play.beat(2.4, { hunter: act.lift(0.17, 0.015), invoker: act.handoff(0.074, -0.024) }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('The pillar takes the swordsman’s blade'),
  ],
};

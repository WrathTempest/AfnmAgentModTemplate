import type { WorldScene } from '../../../../../types/worldScene';
import { groundThePillarChainArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'The loose end of a lightning chain',
  { roles: ['forgemaster', 'scout'], equipment: 'forgemaster' },
  groundThePillarChainArt,
);
const opening = [
  play.beat(2.5, { forgemaster: act.walk(-0.074, 0.024), scout: act.walk(0.16, -0.14) }),
  play.beat(2.5, { forgemaster: act.kneel(-0.034, 0.009), scout: act.lift(0.074, -0.024) }),
];
const closing = [
  play.beat(2.5, { forgemaster: act.gather(-0.074, 0.024), scout: act.handoff(0.074, -0.024) }),
  play.beat(2.4, { forgemaster: act.walk(-0.17, 0.015), scout: act.walk(0.16, -0.14) }),
];

export const groundThePillarChainScene: WorldScene = {
  id: 'cultivation-ground-the-pillar-chain',
  inputs: {
    site: play.site,
    participants: { forgemaster: resident, scout: resident },
    features: {
      landmark: (feature) =>
        ['goldPillar'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.smith, callings.warden], 1),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(2.6, { forgemaster: act.pull(-0.074, 0.024), scout: act.cast(0.074, -0.024) }),
          play.beat(2, { forgemaster: act.hit(-0.15, 0.13), scout: act.guard(0.074, -0.024) }),
          play.beat(2.5, { forgemaster: act.kneel(-0.15, 0.13), scout: act.run(0.16, -0.14) }),
          play.beat(2.4, { forgemaster: act.pull(-0.074, 0.024), scout: act.gather(0.16, -0.14) }),
          play.beat(2.4, { forgemaster: act.brace(-0.034, 0.009), scout: act.kneel(0.16, -0.14) }),
          play.beat(2.5, { forgemaster: act.lift(-0.074, 0.024), scout: act.bow(0.074, -0.024) }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(2.6, { forgemaster: act.strike(-0.034, 0.009), scout: act.guard(0.16, -0.14) }),
          play.beat(2, { forgemaster: act.guard(-0.074, 0.024), scout: act.hit(0.17, 0.015) }),
          play.beat(2.5, { forgemaster: act.run(-0.15, -0.14), scout: act.guard(0.17, 0.015) }),
          play.beat(2.4, { forgemaster: act.pull(-0.074, 0.024), scout: act.lift(0.17, 0.015) }),
          play.beat(2.4, { forgemaster: act.kneel(-0.074, 0.024), scout: act.cast(0.074, -0.024) }),
          play.beat(2.5, { forgemaster: act.bow(-0.074, 0.024), scout: act.lift(0.074, -0.024) }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2.6, { forgemaster: act.gather(-0.034, 0.009), scout: act.kneel(0.16, -0.14) }),
          play.beat(2, { forgemaster: act.hit(-0.17, 0.015), scout: act.brace(0.16, -0.14) }),
          play.beat(2.5, { forgemaster: act.walk(-0.074, 0.024), scout: act.run(0.17, 0.015) }),
          play.beat(2.4, { forgemaster: act.cast(-0.034, 0.009), scout: act.lift(0.17, 0.015) }),
          play.beat(2.4, { forgemaster: act.guard(-0.074, 0.024), scout: act.pull(0.074, -0.024) }),
          play.beat(2.5, { forgemaster: act.lift(-0.074, 0.024), scout: act.bow(0.17, 0.015) }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('The loose end of a lightning chain'),
  ],
};

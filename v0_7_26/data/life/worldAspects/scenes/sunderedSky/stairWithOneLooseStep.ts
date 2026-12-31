import type { WorldScene } from '../../../../../types/worldScene';
import { stairWithOneLooseStepArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'A loose stair falls out of its formation',
  { roles: ['scout', 'forgemaster'], equipment: 'scout' },
  stairWithOneLooseStepArt,
);
const opening = [
  play.beat(2.4, { scout: act.walk(-0.17, 0.015), forgemaster: act.walk(0.17, 0.015) }),
  play.beat(2.5, { scout: act.kneel(-0.074, 0.024), forgemaster: act.gather(0.074, -0.024) }),
  play.beat(2.6, { scout: act.walk(-0.034, 0.009), forgemaster: act.cast(0.074, -0.024) }),
];
const closing = [
  play.beat(2.5, { scout: act.lift(-0.074, 0.024), forgemaster: act.handoff(0.074, -0.024) }),
  play.beat(2.4, { scout: act.walk(-0.17, 0.015), forgemaster: act.walk(0.17, 0.015) }),
];

export const stairWithOneLooseStepScene: WorldScene = {
  id: 'cultivation-stair-with-one-loose-step',
  inputs: {
    site: play.site,
    participants: { scout: resident, forgemaster: resident },
    features: {
      landmark: (feature) =>
        ['openSky'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.smith, callings.scribe, callings.courier], 1.35),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(2, { scout: act.hit(-0.15, 0.13), forgemaster: act.pull(0.074, -0.024) }),
          play.beat(2.5, { scout: act.fly(-0.074, 0.024), forgemaster: act.cast(0.074, -0.024) }),
          play.beat(2.5, {
            scout: act.guard(-0.034, 0.009),
            forgemaster: act.strike(0.074, -0.024),
          }),
          play.beat(2.7, { scout: act.land(-0.074, 0.024), forgemaster: act.pull(0.035, -0.011) }),
          play.beat(2.5, {
            scout: act.gather(-0.034, 0.009),
            forgemaster: act.lift(0.074, -0.024),
          }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(2, { scout: act.hit(-0.17, 0.015), forgemaster: act.brace(0.074, -0.024) }),
          play.beat(2.5, { scout: act.fly(-0.15, -0.14), forgemaster: act.cast(0.074, -0.024) }),
          play.beat(2.5, { scout: act.fly(0.16, -0.14), forgemaster: act.hit(0.17, 0.015) }),
          play.beat(2.7, { scout: act.land(-0.034, 0.009), forgemaster: act.cast(0.074, -0.024) }),
          play.beat(2.5, {
            scout: act.lift(-0.034, 0.009),
            forgemaster: act.gather(0.035, -0.011),
          }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2, { scout: act.brace(-0.034, 0.009), forgemaster: act.hit(0.17, 0.015) }),
          play.beat(2.5, { scout: act.fly(0, -0.16), forgemaster: act.pull(0.074, -0.024) }),
          play.beat(2.5, { scout: act.fly(-0.074, 0.024), forgemaster: act.cast(-0.034, 0.009) }),
          play.beat(2.7, { scout: act.land(-0.074, 0.024), forgemaster: act.brace(0.074, -0.024) }),
          play.beat(2.5, {
            scout: act.gather(-0.074, 0.024),
            forgemaster: act.lift(0.035, -0.011),
          }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('A loose stair falls out of its formation'),
  ],
};

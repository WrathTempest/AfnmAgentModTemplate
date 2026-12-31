import type { WorldScene } from '../../../../../types/worldScene';
import { enlightenmentDropBeforeTheFallArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'The last droplet climbs back into the cup',
  { roles: ['sage', 'scout'], equipment: 'sage' },
  enlightenmentDropBeforeTheFallArt,
);
const opening = [
  play.beat(2.85, { sage: act.walk(-0.15, 0.018), scout: act.walk(0.16, 0.032) }),
  play.beat(2.55, { sage: act.lift(-0.065, 0.007), scout: act.search(0.063, 0.025) }),
  play.beat(2.45, { sage: act.kneel(-0.065, 0.007), scout: act.lift(0.16, 0.032) }),
];
const closing = [
  play.beat(2.6, { sage: act.kneel(-0.15, 0.018), scout: act.cast(0.063, 0.025) }),
  play.beat(2.7, { sage: act.lift(-0.065, 0.007), scout: act.bow(0.16, 0.032) }),
  play.beat(2.95, { sage: act.walk(-0.29, 0.05), scout: act.walk(0.29, 0.06) }),
];

export const enlightenmentDropBeforeTheFallScene: WorldScene = {
  id: 'enlightenment-drop-before-the-fall',
  inputs: {
    site: play.site,
    participants: { sage: resident, scout: resident },
    features: {
      landmark: (feature) =>
        ['isleWater'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.healer, callings.seeker], 1.35),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(2.7, { sage: act.hit(-0.15, 0.018), scout: act.run(0.29, 0.06) }),
          play.beat(2.6, { sage: act.pull(-0.065, 0.007), scout: act.gather(0.063, 0.025) }),
          play.beat(2.65, { sage: act.cast(-0.15, 0.018), scout: act.leap(0.063, 0.025) }),
          play.beat(2.55, { sage: act.gather(-0.065, 0.007), scout: act.lift(0.063, 0.025) }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(2.7, { sage: act.brace(-0.065, 0.007), scout: act.fly(0.3, -0.23) }),
          play.beat(2.6, { sage: act.lift(-0.15, 0.018), scout: act.fly(0.16, 0.032) }),
          play.beat(2.65, { sage: act.guard(-0.15, 0.018), scout: act.land(0.29, 0.06) }),
          play.beat(2.55, { sage: act.lift(-0.065, 0.007), scout: act.handoff(0.063, 0.025) }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2.7, { sage: act.cast(-0.15, 0.018), scout: act.hit(0.16, 0.032) }),
          play.beat(2.6, { sage: act.guard(-0.065, 0.007), scout: act.kneel(0.063, 0.025) }),
          play.beat(2.65, { sage: act.pull(-0.065, 0.007), scout: act.cast(0.16, 0.032) }),
          play.beat(2.55, { sage: act.bow(-0.15, 0.018), scout: act.gather(0.063, 0.025) }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('The last droplet climbs back into the cup'),
  ],
};

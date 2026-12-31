import type { WorldScene } from '../../../../../types/worldScene';
import { enlightenmentLotusBeneathTheIslandArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'The cloud lotus opens below the island',
  { roles: ['rider', 'invoker'], equipment: 'rider' },
  enlightenmentLotusBeneathTheIslandArt,
);
const opening = [
  play.beat(2.85, { rider: act.walk(-0.15, 0.018), invoker: act.walk(0.16, 0.032) }),
  play.beat(2.55, { rider: act.point(-0.065, 0.007), invoker: act.lift(0.16, 0.032) }),
  play.beat(2.45, { rider: act.fly(0.063, 0.025), invoker: act.cast(0.16, 0.032) }),
];
const closing = [
  play.beat(2.6, { rider: act.handoff(-0.065, 0.007), invoker: act.gather(0.063, 0.025) }),
  play.beat(2.7, { rider: act.kneel(-0.15, 0.018), invoker: act.bow(0.16, 0.032) }),
  play.beat(2.95, { rider: act.walk(-0.29, 0.05), invoker: act.walk(0.29, 0.06) }),
];

export const enlightenmentLotusBeneathTheIslandScene: WorldScene = {
  id: 'enlightenment-lotus-beneath-the-island',
  inputs: {
    site: play.site,
    participants: { rider: resident, invoker: resident },
    features: {
      landmark: (feature) =>
        ['skyChasm'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.healer, callings.seeker], 1.35),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(2.7, { rider: act.fly(0.32, 0.23), invoker: act.pull(0.063, 0.025) }),
          play.beat(2.6, { rider: act.pull(0.063, 0.025), invoker: act.brace(0.16, 0.032) }),
          play.beat(2.65, { rider: act.fly(0.16, 0.032), invoker: act.lift(0.063, 0.025) }),
          play.beat(2.55, { rider: act.land(-0.15, 0.018), invoker: act.gather(0.063, 0.025) }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(2.7, { rider: act.hit(0.063, 0.025), invoker: act.guard(0.16, 0.032) }),
          play.beat(2.6, { rider: act.fly(0.3, -0.23), invoker: act.cast(0.16, 0.032) }),
          play.beat(2.65, { rider: act.gather(0.063, 0.025), invoker: act.pull(0.16, 0.032) }),
          play.beat(2.55, { rider: act.land(0.063, 0.025), invoker: act.lift(0.16, 0.032) }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2.7, { rider: act.fly(0.3, -0.23), invoker: act.lift(0.063, 0.025) }),
          play.beat(2.6, { rider: act.hit(0.063, 0.025), invoker: act.pull(0.16, 0.032) }),
          play.beat(2.65, { rider: act.fly(0.32, 0.23), invoker: act.cast(0.16, 0.032) }),
          play.beat(2.55, { rider: act.land(-0.15, 0.018), invoker: act.cast(0.16, 0.032) }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('The cloud lotus opens below the island'),
  ],
};

import type { WorldScene } from '../../../../../types/worldScene';
import { westGinsengChoosesABasketArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'A spirit root runs from the gathering knife',
  { roles: ['elder', 'scout'], equipment: 'elder' },
  westGinsengChoosesABasketArt,
);
const opening = [
  play.beat(2.8, { elder: act.walk(-0.15, 0.018), scout: act.walk(0.16, 0.032) }),
  play.beat(2.7, { elder: act.kneel(-0.065, 0.007), scout: act.search(0.16, 0.032) }),
  play.beat(2.6, { elder: act.hit(-0.15, 0.018), scout: act.point(0.16, 0.032) }),
  play.beat(2.6, { elder: act.run(-0.29, 0.05), scout: act.walk(0.063, 0.025) }),
];
const closing = [
  play.beat(3, { elder: act.lift(-0.15, 0.018), scout: act.gather(0.29, 0.06) }),
  play.beat(2.9, { elder: act.bow(-0.15, 0.018), scout: act.kneel(0.16, 0.032) }),
  play.beat(2.9, { elder: act.handoff(-0.065, 0.007), scout: act.lift(0.063, 0.025) }),
  play.beat(2.8, { elder: act.bow(-0.15, 0.018), scout: act.walk(0.16, 0.032) }),
];

export const westGinsengChoosesABasketScene: WorldScene = {
  id: 'west-ginseng-chooses-a-basket',
  inputs: {
    site: play.site,
    participants: { elder: resident, scout: resident },
    location: (location) => !location.tags.has('road'),
    features: {
      landmark: (feature) =>
        ['forest'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.healer, callings.seeker], 1.35),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(2.8, { elder: act.leap(0, -0.28), scout: act.hit(0.16, 0.032) }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(2.8, { elder: act.bow(-0.29, 0.05), scout: act.guard(0.16, 0.032) }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2.8, { elder: act.kneel(-0.15, 0.018), scout: act.leap(0, -0.28) }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('A spirit root runs from the gathering knife'),
  ],
};

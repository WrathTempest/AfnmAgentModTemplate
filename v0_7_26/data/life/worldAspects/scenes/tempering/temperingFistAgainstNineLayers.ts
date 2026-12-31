import type { WorldScene } from '../../../../../types/worldScene';
import { temperingFistAgainstNineLayersArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'A disciple breaks the iron scale around a sealed fist',
  { roles: ['scout', 'elder'], equipment: 'scout' },
  temperingFistAgainstNineLayersArt,
);
const opening = [
  play.beat(2.85, { scout: act.walk(-0.15, 0.018), elder: act.walk(0.16, 0.032) }),
  play.beat(2.55, { scout: act.guard(-0.065, 0.007), elder: act.point(0.063, 0.025) }),
  play.beat(2.45, { scout: act.strike(-0.065, 0.007), elder: act.lift(0.063, 0.025) }),
];
const closing = [
  play.beat(2.6, { scout: act.lift(-0.065, 0.007), elder: act.bow(0.063, 0.025) }),
  play.beat(2.7, { scout: act.bow(-0.15, 0.018), elder: act.handoff(0.063, 0.025) }),
  play.beat(2.95, { scout: act.walk(-0.29, 0.05), elder: act.walk(0.29, 0.06) }),
];

export const temperingFistAgainstNineLayersScene: WorldScene = {
  id: 'tempering-fist-against-nine-layers',
  inputs: {
    site: play.site,
    participants: { scout: resident, elder: resident },
    features: {
      landmark: (feature) =>
        ['temperingIron'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.warden, callings.seeker], 1.35),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(2.7, { scout: act.hit(-0.15, 0.018), elder: act.brace(0.16, 0.032) }),
          play.beat(2.6, { scout: act.lift(-0.065, 0.007), elder: act.guard(0.063, 0.025) }),
          play.beat(2.65, { scout: act.strike(-0.065, 0.007), elder: act.kneel(0.063, 0.025) }),
          play.beat(2.55, { scout: act.hit(-0.15, 0.018), elder: act.cast(0.16, 0.032) }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(2.7, { scout: act.kneel(-0.15, 0.018), elder: act.cast(0.063, 0.025) }),
          play.beat(2.6, { scout: act.guard(-0.15, 0.018), elder: act.lift(0.16, 0.032) }),
          play.beat(2.65, { scout: act.pull(-0.065, 0.007), elder: act.lift(0.063, 0.025) }),
          play.beat(2.55, { scout: act.strike(-0.065, 0.007), elder: act.brace(0.063, 0.025) }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2.7, { scout: act.yield(-0.15, 0.018), elder: act.point(0.16, 0.032) }),
          play.beat(2.6, { scout: act.strike(-0.065, 0.007), elder: act.guard(0.16, 0.032) }),
          play.beat(2.65, { scout: act.guard(-0.15, 0.018), elder: act.cast(0.063, 0.025) }),
          play.beat(2.55, { scout: act.strike(-0.065, 0.007), elder: act.lift(0.063, 0.025) }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('A disciple breaks the iron scale around a sealed fist'),
  ],
};

import type { WorldScene } from '../../../../../types/worldScene';
import { westLotusFerryArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'A water lotus carries the apprentice',
  { roles: ['weaver', 'scout'], equipment: 'weaver' },
  westLotusFerryArt,
);
const opening = [
  play.beat(3, { weaver: act.walk(-0.15, 0.018), scout: act.walk(0.16, 0.032) }),
  play.beat(3, { weaver: act.kneel(-0.15, 0.018), scout: act.lift(0.16, 0.032) }),
  play.beat(3, { weaver: act.cast(-0.065, 0.007), scout: act.leap(0.063, 0.025) }),
  play.beat(3, { weaver: act.pull(-0.15, 0.018), scout: act.brace(0.063, 0.025) }),
];
const closing = [
  play.beat(3, { weaver: act.gather(-0.15, 0.018), scout: act.leap(0.16, 0.032) }),
  play.beat(3, { weaver: act.bow(-0.15, 0.018), scout: act.lift(0.16, 0.032) }),
  play.beat(3, { weaver: act.handoff(-0.15, 0.018), scout: act.gather(0.16, 0.032) }),
];

export const westLotusFerryScene: WorldScene = {
  id: 'west-lotus-ferry',
  inputs: {
    shoreline: true,
    site: play.site,
    participants: { weaver: resident, scout: resident },
    location: (location) => !location.tags.has('road'),
    features: {
      landmark: (feature) =>
        ['river', 'lake'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag) &&
        feature.tags.has('bank'),
    },
    weight: encounterWeight([callings.courier, callings.healer], 1.35),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(3, { weaver: act.guard(-0.15, 0.018), scout: act.hit(0.063, 0.025) }),
          play.beat(3, { weaver: act.walk(-0.29, 0.05), scout: act.guard(0.16, 0.032) }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(3, { weaver: act.lift(-0.15, 0.018), scout: act.leap(0.063, 0.025) }),
          play.beat(3, { weaver: act.cast(-0.065, 0.007), scout: act.brace(0.16, 0.032) }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(3, { weaver: act.pull(-0.15, 0.018), scout: act.kneel(0.063, 0.025) }),
          play.beat(3, { weaver: act.walk(-0.15, 0.018), scout: act.guard(0.063, 0.025) }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('A water lotus carries the apprentice'),
  ],
};

import type { WorldScene } from '../../../../../types/worldScene';
import { stitchworkMovingKeywayArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'The keyhole travels ahead of its key',
  { roles: ['calligrapher', 'scout'], equipment: 'calligrapher' },
  stitchworkMovingKeywayArt,
);
const opening = [
  play.beat(2.85, { calligrapher: act.walk(-0.15, 0.018), scout: act.walk(0.16, 0.032) }),
  play.beat(2.55, { calligrapher: act.search(-0.065, 0.007), scout: act.kneel(0.063, 0.025) }),
  play.beat(2.45, { calligrapher: act.lift(-0.065, 0.007), scout: act.point(0.16, 0.032) }),
];
const closing = [
  play.beat(2.6, { calligrapher: act.gather(-0.15, 0.018), scout: act.lift(0.063, 0.025) }),
  play.beat(2.7, { calligrapher: act.bow(-0.15, 0.018), scout: act.handoff(0.16, 0.032) }),
  play.beat(2.95, { calligrapher: act.walk(-0.29, 0.05), scout: act.walk(0.29, 0.06) }),
];

export const stitchworkMovingKeywayScene: WorldScene = {
  id: 'stitchwork-moving-keyway',
  inputs: {
    site: play.site,
    participants: { calligrapher: resident, scout: resident },
    features: {
      landmark: (feature) =>
        ['slateShelf'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.outlaw, callings.scribe, callings.seeker], 1.35),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(2.7, { calligrapher: act.hit(-0.15, 0.018), scout: act.run(0.29, 0.06) }),
          play.beat(2.6, { calligrapher: act.run(0.29, 0.06), scout: act.pull(0.063, 0.025) }),
          play.beat(2.65, { calligrapher: act.pull(-0.065, 0.007), scout: act.hit(0.29, 0.06) }),
          play.beat(2.55, {
            calligrapher: act.handoff(-0.065, 0.007),
            scout: act.gather(0.063, 0.025),
          }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(2.7, { calligrapher: act.run(-0.29, 0.05), scout: act.cast(0.16, 0.032) }),
          play.beat(2.6, { calligrapher: act.guard(-0.15, 0.018), scout: act.leap(0.16, 0.032) }),
          play.beat(2.65, { calligrapher: act.lift(-0.065, 0.007), scout: act.land(0.063, 0.025) }),
          play.beat(2.55, {
            calligrapher: act.cast(-0.065, 0.007),
            scout: act.gather(0.16, 0.032),
          }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2.7, { calligrapher: act.cast(-0.065, 0.007), scout: act.hit(0.29, 0.06) }),
          play.beat(2.6, { calligrapher: act.run(-0.15, 0.018), scout: act.guard(0.063, 0.025) }),
          play.beat(2.65, { calligrapher: act.cast(-0.15, 0.018), scout: act.kneel(0.16, 0.032) }),
          play.beat(2.55, { calligrapher: act.lift(-0.15, 0.018), scout: act.pull(0.063, 0.025) }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('The keyhole travels ahead of its key'),
  ],
};

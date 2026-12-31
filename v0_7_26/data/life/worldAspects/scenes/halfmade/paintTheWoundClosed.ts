import type { WorldScene } from '../../../../../types/worldScene';
import { paintTheWoundClosedArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'Stitching the split in the unfinished ledge',
  { roles: ['invoker', 'scout'], equipment: 'invoker' },
  paintTheWoundClosedArt,
);
const opening = [
  play.beat(2.5, { invoker: act.walk(-0.074, 0.024), scout: act.walk(0.17, 0.015) }),
  play.beat(2.5, { invoker: act.search(-0.034, 0.009), scout: act.kneel(0.074, -0.024) }),
];
const closing = [
  play.beat(2.5, { invoker: act.gather(-0.074, 0.024), scout: act.handoff(0.074, -0.024) }),
  play.beat(2.4, { invoker: act.walk(-0.17, 0.015), scout: act.walk(0.16, -0.14) }),
];

export const paintTheWoundClosedScene: WorldScene = {
  id: 'cultivation-paint-the-wound-closed',
  inputs: {
    site: play.site,
    participants: { invoker: resident, scout: resident },
    features: {
      landmark: (feature) =>
        ['unfinishedScarp'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.scribe, callings.healer], 1),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(2.6, { invoker: act.cast(-0.034, 0.009), scout: act.pull(0.074, -0.024) }),
          play.beat(2, { invoker: act.hit(-0.17, 0.015), scout: act.brace(0.17, 0.015) }),
          play.beat(2.5, { invoker: act.kneel(-0.074, 0.024), scout: act.leap(0.16, -0.14) }),
          play.beat(2.4, { invoker: act.pull(-0.074, 0.024), scout: act.kneel(0.16, -0.14) }),
          play.beat(2.4, { invoker: act.cast(-0.034, 0.009), scout: act.lift(0.16, -0.14) }),
          play.beat(2.5, { invoker: act.bow(-0.074, 0.024), scout: act.gather(0.074, -0.024) }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(2.6, { invoker: act.lift(-0.034, 0.009), scout: act.cast(0.074, -0.024) }),
          play.beat(2, { invoker: act.brace(-0.074, 0.024), scout: act.hit(0.17, 0.015) }),
          play.beat(2.5, { invoker: act.run(-0.15, -0.14), scout: act.guard(0.17, 0.015) }),
          play.beat(2.4, { invoker: act.cast(-0.074, 0.024), scout: act.pull(0.074, -0.024) }),
          play.beat(2.4, { invoker: act.gather(-0.074, 0.024), scout: act.lift(0.16, -0.14) }),
          play.beat(2.5, { invoker: act.handoff(-0.074, 0.024), scout: act.bow(0.074, -0.024) }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2.6, { invoker: act.cast(-0.034, 0.009), scout: act.gather(0.074, -0.024) }),
          play.beat(2, { invoker: act.hit(-0.15, 0.13), scout: act.guard(0.16, -0.14) }),
          play.beat(2.5, { invoker: act.kneel(-0.074, 0.024), scout: act.run(0.17, 0.015) }),
          play.beat(2.4, { invoker: act.lift(-0.074, 0.024), scout: act.cast(0.16, -0.14) }),
          play.beat(2.4, { invoker: act.pull(-0.034, 0.009), scout: act.kneel(0.16, -0.14) }),
          play.beat(2.5, { invoker: act.cast(-0.074, 0.024), scout: act.lift(0.074, -0.024) }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('Stitching the split in the unfinished ledge'),
  ],
};

import type { WorldScene } from '../../../../../types/worldScene';
import { portraitGateRejectsMasterArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'A doorway drawn into the unfinished scarp',
  { roles: ['scribe', 'scout'], equipment: 'scribe' },
  portraitGateRejectsMasterArt,
);
const opening = [
  play.beat(2.5, { scribe: act.walk(-0.074, 0.024), scout: act.walk(0.16, -0.14) }),
  play.beat(2.5, { scribe: act.kneel(-0.034, 0.009), scout: act.search(0.074, -0.024) }),
];
const closing = [
  play.beat(2.5, { scribe: act.gather(-0.074, 0.024), scout: act.handoff(0.074, -0.024) }),
  play.beat(2.4, { scribe: act.walk(-0.17, 0.015), scout: act.walk(0.16, -0.14) }),
];

export const portraitGateRejectsMasterScene: WorldScene = {
  id: 'cultivation-portrait-gate-rejects-master',
  inputs: {
    site: play.site,
    participants: { scribe: resident, scout: resident },
    features: {
      landmark: (feature) =>
        ['unfinishedScarp'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.scribe, callings.seeker], 1),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(2.6, { scribe: act.cast(-0.034, 0.009), scout: act.point(0.074, -0.024) }),
          play.beat(2, { scribe: act.guard(-0.074, 0.024), scout: act.hit(0.17, 0.015) }),
          play.beat(2.5, { scribe: act.walk(-0.15, -0.14), scout: act.run(0.16, -0.14) }),
          play.beat(2.4, { scribe: act.cast(-0.034, 0.009), scout: act.kneel(0.16, -0.14) }),
          play.beat(2.4, { scribe: act.point(-0.074, 0.024), scout: act.leap(0.21, -0.05) }),
          play.beat(2.5, { scribe: act.gather(-0.074, 0.024), scout: act.bow(0.074, -0.024) }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(2.6, { scribe: act.cast(-0.034, 0.009), scout: act.lift(0.16, -0.14) }),
          play.beat(2, { scribe: act.hit(-0.17, 0.015), scout: act.brace(0.074, -0.024) }),
          play.beat(2.5, { scribe: act.gather(-0.074, 0.024), scout: act.point(0.16, -0.14) }),
          play.beat(2.4, { scribe: act.lift(-0.074, 0.024), scout: act.cast(0.074, -0.024) }),
          play.beat(2.4, { scribe: act.leap(0.21, -0.05), scout: act.guard(0.074, -0.024) }),
          play.beat(2.5, { scribe: act.kneel(-0.074, 0.024), scout: act.handoff(0.074, -0.024) }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2.6, { scribe: act.cast(-0.034, 0.009), scout: act.gather(0.074, -0.024) }),
          play.beat(2, { scribe: act.guard(-0.074, 0.024), scout: act.hit(0.16, -0.14) }),
          play.beat(2.5, { scribe: act.brace(-0.034, 0.009), scout: act.run(0.17, 0.015) }),
          play.beat(2.4, { scribe: act.kneel(-0.074, 0.024), scout: act.cast(0.17, 0.015) }),
          play.beat(2.4, { scribe: act.cast(-0.034, 0.009), scout: act.leap(0.21, -0.05) }),
          play.beat(2.5, { scribe: act.bow(-0.074, 0.024), scout: act.lift(0.074, -0.024) }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('A doorway drawn into the unfinished scarp'),
  ],
};

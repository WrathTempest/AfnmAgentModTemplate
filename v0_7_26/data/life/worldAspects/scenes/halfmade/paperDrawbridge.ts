import type { WorldScene } from '../../../../../types/worldScene';
import { paperDrawbridgeArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { courier, encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'A bridge that holds only one person',
  { roles: ['scribe', 'porter'], equipment: 'porter' },
  paperDrawbridgeArt,
);
const opening = [
  play.beat(2.5, { scribe: act.walk(-0.074, 0.024), porter: act.walk(0.17, 0.015) }),
  play.beat(2.5, { scribe: act.kneel(-0.034, 0.009), porter: act.gather(0.074, -0.024) }),
];
const closing = [
  play.beat(2.5, { scribe: act.gather(-0.074, 0.024), porter: act.lift(0.074, -0.024) }),
  play.beat(2.4, { scribe: act.walk(-0.17, 0.015), porter: act.walk(0.16, -0.14) }),
];

export const paperDrawbridgeScene: WorldScene = {
  id: 'cultivation-paper-drawbridge',
  inputs: {
    gathering: { courier: true },
    site: play.site,
    participants: { porter: courier, scribe: resident },
    features: {
      landmark: (feature) =>
        ['unfinishedScarp'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.courier, callings.scribe], 1),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(2.6, { scribe: act.cast(-0.034, 0.009), porter: act.walk(0.16, -0.14) }),
          play.beat(2, { scribe: act.guard(-0.074, 0.024), porter: act.hit(0.074, -0.024) }),
          play.beat(2.5, { scribe: act.pull(-0.074, 0.024), porter: act.down(0.074, -0.024) }),
          play.beat(2.4, { scribe: act.cast(-0.034, 0.009), porter: act.leap(0.21, -0.05) }),
          play.beat(2.4, { scribe: act.gather(-0.074, 0.024), porter: act.walk(0.16, -0.14) }),
          play.beat(2.5, { scribe: act.bow(-0.074, 0.024), porter: act.handoff(0.074, -0.024) }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(2.6, { scribe: act.cast(-0.034, 0.009), porter: act.guard(0.16, -0.14) }),
          play.beat(2, { scribe: act.hit(-0.15, 0.13), porter: act.brace(0.074, -0.024) }),
          play.beat(2.5, { scribe: act.kneel(-0.074, 0.024), porter: act.lift(0.074, -0.024) }),
          play.beat(2.4, { scribe: act.lift(-0.074, 0.024), porter: act.cast(0.16, -0.14) }),
          play.beat(2.4, { scribe: act.leap(0.21, -0.05), porter: act.guard(0.17, 0.015) }),
          play.beat(2.5, { scribe: act.kneel(-0.074, 0.024), porter: act.handoff(0.074, -0.024) }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2.6, { scribe: act.cast(-0.034, 0.009), porter: act.walk(0.16, -0.14) }),
          play.beat(2, { scribe: act.brace(-0.074, 0.024), porter: act.hit(0.074, -0.024) }),
          play.beat(2.5, { scribe: act.guard(-0.074, 0.024), porter: act.gather(0.17, 0.015) }),
          play.beat(2.4, { scribe: act.kneel(-0.074, 0.024), porter: act.handoff(0.16, -0.14) }),
          play.beat(2.4, { scribe: act.cast(-0.034, 0.009), porter: act.leap(0.21, -0.05) }),
          play.beat(2.5, { scribe: act.bow(-0.074, 0.024), porter: act.gather(0.074, -0.024) }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('A bridge that holds only one person'),
  ],
};

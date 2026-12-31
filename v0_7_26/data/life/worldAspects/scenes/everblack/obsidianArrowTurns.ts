import type { WorldScene } from '../../../../../types/worldScene';
import { obsidianArrowTurnsArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'The archer shoots around an obsidian pillar',
  { roles: ['hunter', 'scout'], equipment: 'hunter' },
  obsidianArrowTurnsArt,
);
const opening = [
  play.beat(2.5, { hunter: act.walk(-0.17, 0.015), scout: act.walk(0.16, -0.14) }),
  play.beat(2.5, { hunter: act.guard(-0.074, 0.024), scout: act.lift(0.074, -0.024) }),
];
const closing = [
  play.beat(2.5, { hunter: act.gather(-0.074, 0.024), scout: act.handoff(0.074, -0.024) }),
  play.beat(2.4, { hunter: act.walk(-0.17, 0.015), scout: act.walk(0.16, -0.14) }),
];

export const obsidianArrowTurnsScene: WorldScene = {
  id: 'cultivation-obsidian-arrow-turns',
  inputs: {
    site: play.site,
    participants: { hunter: resident, scout: resident },
    features: {
      landmark: (feature) =>
        ['goldPillar'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.warden, callings.outlaw], 1),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(2.6, { hunter: act.strike(-0.034, 0.009), scout: act.point(0.16, -0.14) }),
          play.beat(2, { hunter: act.guard(-0.074, 0.024), scout: act.hit(0.17, 0.015) }),
          play.beat(2.5, { hunter: act.run(-0.15, -0.14), scout: act.gather(0.074, -0.024) }),
          play.beat(2.4, { hunter: act.strike(-0.074, 0.024), scout: act.cast(0.16, -0.14) }),
          play.beat(2.4, { hunter: act.guard(-0.074, 0.024), scout: act.kneel(0.074, -0.024) }),
          play.beat(2.5, { hunter: act.bow(-0.074, 0.024), scout: act.lift(0.074, -0.024) }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(2.6, { hunter: act.strike(-0.034, 0.009), scout: act.cast(0.16, -0.14) }),
          play.beat(2, { hunter: act.hit(-0.15, 0.13), scout: act.brace(0.16, -0.14) }),
          play.beat(2.5, { hunter: act.kneel(-0.15, 0.13), scout: act.point(0.16, -0.14) }),
          play.beat(2.4, { hunter: act.cast(-0.074, 0.024), scout: act.strike(0.074, -0.024) }),
          play.beat(2.4, { hunter: act.gather(-0.074, 0.024), scout: act.leap(0.074, -0.024) }),
          play.beat(2.5, { hunter: act.lift(-0.074, 0.024), scout: act.bow(0.17, 0.015) }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2.6, { hunter: act.strike(-0.034, 0.009), scout: act.gather(0.16, -0.14) }),
          play.beat(2, { hunter: act.brace(-0.17, 0.015), scout: act.hit(0.17, 0.015) }),
          play.beat(2.5, { hunter: act.walk(-0.15, -0.14), scout: act.run(0.16, -0.14) }),
          play.beat(2.4, { hunter: act.strike(-0.074, 0.024), scout: act.guard(0.16, -0.14) }),
          play.beat(2.4, { hunter: act.hit(-0.17, 0.015), scout: act.cast(0.16, -0.14) }),
          play.beat(2.5, { hunter: act.kneel(-0.074, 0.024), scout: act.gather(0.074, -0.024) }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('The archer shoots around an obsidian pillar'),
  ],
};

import type { WorldScene } from '../../../../../types/worldScene';
import { stitchworkDisciplesOnOppositePlatesArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'The path lights only under the other disciple',
  { roles: ['scout', 'rider'], equipment: 'scout' },
  stitchworkDisciplesOnOppositePlatesArt,
);
const opening = [
  play.beat(2.85, { scout: act.walk(-0.15, 0.018), rider: act.walk(0.16, 0.032) }),
  play.beat(2.55, { scout: act.lift(-0.065, 0.007), rider: act.point(0.063, 0.025) }),
  play.beat(2.45, { scout: act.leap(0.063, 0.025), rider: act.kneel(0.16, 0.032) }),
];
const closing = [
  play.beat(2.6, { scout: act.land(-0.15, 0.018), rider: act.land(0.16, 0.032) }),
  play.beat(2.7, { scout: act.bow(-0.065, 0.007), rider: act.handoff(0.063, 0.025) }),
  play.beat(2.95, { scout: act.walk(-0.29, 0.05), rider: act.walk(0.29, 0.06) }),
];

export const stitchworkDisciplesOnOppositePlatesScene: WorldScene = {
  id: 'stitchwork-disciples-on-opposite-plates',
  inputs: {
    gathering: { range: 10 },
    site: play.site,
    participants: { scout: resident, rider: resident },
    features: {
      landmark: (feature) =>
        ['slateShelf'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.courier, callings.seeker], 1.35),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(2.7, { scout: act.hit(-0.15, 0.018), rider: act.cast(0.16, 0.032) }),
          play.beat(2.6, { scout: act.pull(-0.15, 0.018), rider: act.leap(0.063, 0.025) }),
          play.beat(2.65, { scout: act.leap(0.063, 0.025), rider: act.cast(0.16, 0.032) }),
          play.beat(2.55, { scout: act.cast(-0.065, 0.007), rider: act.leap(0.063, 0.025) }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(2.7, { scout: act.guard(-0.15, 0.018), rider: act.hit(0.29, 0.06) }),
          play.beat(2.6, { scout: act.leap(0.063, 0.025), rider: act.pull(0.16, 0.032) }),
          play.beat(2.65, { scout: act.guard(-0.065, 0.007), rider: act.leap(0.16, 0.032) }),
          play.beat(2.55, { scout: act.leap(-0.065, 0.007), rider: act.guard(0.063, 0.025) }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2.7, { scout: act.hit(-0.065, 0.007), rider: act.brace(0.16, 0.032) }),
          play.beat(2.6, { scout: act.cast(-0.15, 0.018), rider: act.leap(0.063, 0.025) }),
          play.beat(2.65, { scout: act.hit(-0.15, 0.018), rider: act.fly(0.063, 0.025) }),
          play.beat(2.55, { scout: act.pull(-0.065, 0.007), rider: act.land(0.063, 0.025) }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('The path lights only under the other disciple'),
  ],
};

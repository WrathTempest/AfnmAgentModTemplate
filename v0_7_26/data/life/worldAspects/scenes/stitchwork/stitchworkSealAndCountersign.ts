import type { WorldScene } from '../../../../../types/worldScene';
import { stitchworkSealAndCountersignArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { courier, encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'An intercepted dispatch returns with a different seal',
  { roles: ['scribe', 'rider'], equipment: 'scribe' },
  stitchworkSealAndCountersignArt,
);
const opening = [
  play.beat(2.85, { scribe: act.walk(-0.15, 0.018), rider: act.walk(0.16, 0.032) }),
  play.beat(2.55, { scribe: act.kneel(-0.065, 0.007), rider: act.lift(0.063, 0.025) }),
  play.beat(2.45, { scribe: act.handoff(-0.065, 0.007), rider: act.cast(0.063, 0.025) }),
];
const closing = [
  play.beat(2.6, { scribe: act.lift(-0.15, 0.018), rider: act.land(0.16, 0.032) }),
  play.beat(2.7, { scribe: act.gather(-0.065, 0.007), rider: act.bow(0.063, 0.025) }),
  play.beat(2.95, { scribe: act.walk(-0.29, 0.05), rider: act.walk(0.29, 0.06) }),
];

export const stitchworkSealAndCountersignScene: WorldScene = {
  id: 'stitchwork-seal-and-countersign',
  inputs: {
    gathering: { courier: true },
    site: play.site,
    participants: { scribe: courier, rider: resident },
    features: {
      landmark: (feature) =>
        ['slateShelf'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.courier, callings.outlaw, callings.scribe], 1.35),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(2.7, { scribe: act.hit(-0.15, 0.018), rider: act.fly(0.3, -0.23) }),
          play.beat(2.6, { scribe: act.pull(-0.15, 0.018), rider: act.fly(0.063, 0.025) }),
          play.beat(2.65, { scribe: act.lift(-0.065, 0.007), rider: act.strike(0.063, 0.025) }),
          play.beat(2.55, { scribe: act.cast(-0.15, 0.018), rider: act.gather(0.063, 0.025) }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(2.7, { scribe: act.cast(-0.065, 0.007), rider: act.run(0.29, 0.06) }),
          play.beat(2.6, { scribe: act.run(-0.065, 0.007), rider: act.hit(0.16, 0.032) }),
          play.beat(2.65, { scribe: act.cast(-0.065, 0.007), rider: act.gather(0.16, 0.032) }),
          play.beat(2.55, { scribe: act.guard(-0.15, 0.018), rider: act.lift(0.063, 0.025) }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2.7, { scribe: act.point(-0.15, 0.018), rider: act.leap(0.16, 0.032) }),
          play.beat(2.6, { scribe: act.kneel(-0.15, 0.018), rider: act.fly(0.3, -0.23) }),
          play.beat(2.65, { scribe: act.pull(-0.15, 0.018), rider: act.guard(0.063, 0.025) }),
          play.beat(2.55, { scribe: act.pull(-0.065, 0.007), rider: act.land(0.063, 0.025) }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('An intercepted dispatch returns with a different seal'),
  ],
};

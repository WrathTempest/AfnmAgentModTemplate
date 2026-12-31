import type { WorldScene } from '../../../../../types/worldScene';
import { stitchworkBellInASilkNetArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'A cracked bell rings from both halves',
  { roles: ['weaver', 'invoker'], equipment: 'weaver' },
  stitchworkBellInASilkNetArt,
);
const opening = [
  play.beat(2.85, { weaver: act.walk(-0.15, 0.018), invoker: act.walk(0.16, 0.032) }),
  play.beat(2.55, { weaver: act.lift(-0.065, 0.007), invoker: act.lift(0.063, 0.025) }),
  play.beat(2.45, { weaver: act.cast(-0.065, 0.007), invoker: act.point(0.063, 0.025) }),
];
const closing = [
  play.beat(2.6, { weaver: act.lift(-0.065, 0.007), invoker: act.lift(0.16, 0.032) }),
  play.beat(2.7, { weaver: act.gather(-0.15, 0.018), invoker: act.bow(0.16, 0.032) }),
  play.beat(2.95, { weaver: act.walk(-0.29, 0.05), invoker: act.walk(0.29, 0.06) }),
];

export const stitchworkBellInASilkNetScene: WorldScene = {
  id: 'stitchwork-bell-in-a-silk-net',
  inputs: {
    site: play.site,
    participants: { weaver: resident, invoker: resident },
    features: {
      landmark: (feature) =>
        ['slateShelf'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.smith, callings.scribe], 1.35),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(2.7, { weaver: act.hit(-0.15, 0.018), invoker: act.hit(0.29, 0.06) }),
          play.beat(2.6, { weaver: act.pull(-0.065, 0.007), invoker: act.gather(0.063, 0.025) }),
          play.beat(2.65, { weaver: act.brace(-0.15, 0.018), invoker: act.cast(0.063, 0.025) }),
          play.beat(2.55, { weaver: act.cast(-0.065, 0.007), invoker: act.handoff(0.063, 0.025) }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(2.7, { weaver: act.brace(-0.15, 0.018), invoker: act.yield(0.16, 0.032) }),
          play.beat(2.6, { weaver: act.kneel(-0.15, 0.018), invoker: act.cast(0.16, 0.032) }),
          play.beat(2.65, { weaver: act.lift(-0.065, 0.007), invoker: act.pull(0.063, 0.025) }),
          play.beat(2.55, { weaver: act.pull(-0.065, 0.007), invoker: act.gather(0.063, 0.025) }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2.7, { weaver: act.hit(-0.29, 0.05), invoker: act.brace(0.16, 0.032) }),
          play.beat(2.6, { weaver: act.pull(-0.15, 0.018), invoker: act.leap(0.063, 0.025) }),
          play.beat(2.65, { weaver: act.lift(-0.065, 0.007), invoker: act.land(0.16, 0.032) }),
          play.beat(2.55, { weaver: act.kneel(-0.15, 0.018), invoker: act.pull(0.063, 0.025) }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('A cracked bell rings from both halves'),
  ],
};

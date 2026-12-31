import type { WorldScene } from '../../../../../types/worldScene';
import { cinderEggShellArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'The egg under the cooling crust',
  { roles: ['scout', 'invoker'], equipment: 'scout' },
  cinderEggShellArt,
);
const opening = [
  play.beat(2.5, { scout: act.walk(-0.074, 0.024), invoker: act.walk(0.16, -0.14) }),
  play.beat(2.5, { scout: act.kneel(-0.034, 0.009), invoker: act.cast(0.074, -0.024) }),
];
const closing = [
  play.beat(2.5, { scout: act.gather(-0.074, 0.024), invoker: act.handoff(0.074, -0.024) }),
  play.beat(2.4, { scout: act.walk(-0.17, 0.015), invoker: act.walk(0.16, -0.14) }),
];

export const cinderEggShellScene: WorldScene = {
  id: 'cultivation-cinder-egg-shell',
  inputs: {
    site: play.site,
    participants: { scout: resident, invoker: resident },
    features: {
      landmark: (feature) =>
        ['fireLake'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.warden, callings.healer], 1),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(2.6, { scout: act.pull(-0.034, 0.009), invoker: act.lift(0.074, -0.024) }),
          play.beat(2, { scout: act.hit(-0.17, 0.015), invoker: act.brace(0.074, -0.024) }),
          play.beat(2.5, { scout: act.kneel(-0.074, 0.024), invoker: act.cast(0.16, -0.14) }),
          play.beat(2.4, { scout: act.gather(-0.034, 0.009), invoker: act.run(0.17, 0.015) }),
          play.beat(2.4, { scout: act.lift(-0.074, 0.024), invoker: act.handoff(0.035, -0.011) }),
          play.beat(2.5, { scout: act.bow(-0.074, 0.024), invoker: act.kneel(0.074, -0.024) }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(2.6, { scout: act.gather(-0.034, 0.009), invoker: act.cast(0.074, -0.024) }),
          play.beat(2, { scout: act.hit(-0.17, 0.015), invoker: act.cast(0.16, -0.14) }),
          play.beat(2.5, { scout: act.guard(-0.074, 0.024), invoker: act.leap(0.17, 0.015) }),
          play.beat(2.4, { scout: act.kneel(-0.074, 0.024), invoker: act.gather(0.17, 0.015) }),
          play.beat(2.4, { scout: act.handoff(-0.034, 0.009), invoker: act.lift(0.074, -0.024) }),
          play.beat(2.5, { scout: act.cast(-0.074, 0.024), invoker: act.kneel(0.035, -0.011) }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2.6, { scout: act.cast(-0.034, 0.009), invoker: act.guard(0.074, -0.024) }),
          play.beat(2, { scout: act.leap(-0.17, 0.015), invoker: act.guard(0.17, 0.015) }),
          play.beat(2.5, { scout: act.pull(-0.074, 0.024), invoker: act.cast(0.074, -0.024) }),
          play.beat(2.4, { scout: act.lift(-0.074, 0.024), invoker: act.gather(0.035, -0.011) }),
          play.beat(2.4, { scout: act.hit(-0.15, 0.13), invoker: act.cast(0.074, -0.024) }),
          play.beat(2.5, { scout: act.kneel(-0.074, 0.024), invoker: act.lift(0.17, 0.015) }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('The egg under the cooling crust'),
  ],
};

import type { WorldScene } from '../../../../../types/worldScene';
import { temperingBladeInTwoHeatsArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'Two smiths draw one blade from the seam',
  { roles: ['forgemaster', 'rider'], equipment: 'forgemaster' },
  temperingBladeInTwoHeatsArt,
);
const opening = [
  play.beat(2.75, { forgemaster: act.walk(-0.15, 0.018), rider: act.walk(0.29, 0.06) }),
  play.beat(2.35, { forgemaster: act.kneel(-0.065, 0.007), rider: act.kneel(0.16, 0.032) }),
  play.beat(2.6, { forgemaster: act.cast(-0.065, 0.007), rider: act.lift(0.063, 0.025) }),
];
const closing = [
  play.beat(2.7, { forgemaster: act.pull(-0.15, 0.018), rider: act.lift(0.063, 0.025) }),
  play.beat(2.6, { forgemaster: act.gather(-0.15, 0.018), rider: act.handoff(0.16, 0.032) }),
  play.beat(2.85, { forgemaster: act.walk(-0.29, 0.05), rider: act.walk(0.29, 0.06) }),
];

export const temperingBladeInTwoHeatsScene: WorldScene = {
  id: 'tempering-blade-in-two-heats',
  inputs: {
    site: play.site,
    participants: { forgemaster: resident, rider: resident },
    location: (location) => ['temperingSeam'].some((tag) => location.tags.has(tag)),
    weight: encounterWeight([callings.smith, callings.sword], 1.35),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(2.35, { forgemaster: act.hit(-0.15, 0.018), rider: act.guard(0.16, 0.032) }),
          play.beat(2.7, { forgemaster: act.pull(-0.065, 0.007), rider: act.strike(0.063, 0.025) }),
          play.beat(2.5, { forgemaster: act.guard(-0.15, 0.018), rider: act.kneel(0.063, 0.025) }),
          play.beat(2.45, {
            forgemaster: act.lift(-0.065, 0.007),
            rider: act.strike(0.063, 0.025),
          }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(2.35, { forgemaster: act.guard(-0.15, 0.018), rider: act.hit(0.29, 0.06) }),
          play.beat(2.7, { forgemaster: act.strike(-0.065, 0.007), rider: act.pull(0.063, 0.025) }),
          play.beat(2.5, { forgemaster: act.hit(-0.29, 0.05), rider: act.guard(0.16, 0.032) }),
          play.beat(2.45, { forgemaster: act.cast(-0.065, 0.007), rider: act.strike(0.16, 0.032) }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2.35, { forgemaster: act.brace(-0.15, 0.018), rider: act.leap(0.16, 0.032) }),
          play.beat(2.7, { forgemaster: act.gather(-0.15, 0.018), rider: act.cast(0.16, 0.032) }),
          play.beat(2.5, { forgemaster: act.pull(-0.065, 0.007), rider: act.fly(0.16, 0.032) }),
          play.beat(2.45, { forgemaster: act.strike(-0.15, 0.018), rider: act.land(0.063, 0.025) }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('Two smiths draw one blade from the seam'),
  ],
};

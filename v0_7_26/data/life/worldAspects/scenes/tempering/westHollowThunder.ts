import type { WorldScene } from '../../../../../types/worldScene';
import { westHollowThunderArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'A smith fits thunder inside a bell',
  { roles: ['forgemaster', 'rider'], equipment: 'forgemaster' },
  westHollowThunderArt,
);
const opening = [
  play.beat(2.5, { forgemaster: act.walk(-0.15, 0.018), rider: act.walk(0.16, 0.032) }),
  play.beat(2.3, { forgemaster: act.kneel(-0.065, 0.007), rider: act.guard(0.16, 0.032) }),
  play.beat(2.5, { forgemaster: act.lift(-0.065, 0.007), rider: act.point(0.16, 0.032) }),
  play.beat(2.5, { forgemaster: act.hit(-0.15, 0.018), rider: act.leap(0.29, 0.06) }),
  play.beat(2.6, { forgemaster: act.guard(-0.15, 0.018), rider: act.fly(0.16, 0.032) }),
];
const closing = [
  play.beat(2.5, { forgemaster: act.lift(-0.065, 0.007), rider: act.lift(0.16, 0.032) }),
  play.beat(2.6, { forgemaster: act.hit(-0.15, 0.018), rider: act.land(0.16, 0.032) }),
  play.beat(2.7, { forgemaster: act.gather(-0.065, 0.007), rider: act.kneel(0.16, 0.032) }),
  play.beat(2.7, { forgemaster: act.lift(-0.065, 0.007), rider: act.bow(0.16, 0.032) }),
];

export const westHollowThunderScene: WorldScene = {
  id: 'west-hollow-thunder',
  inputs: {
    site: play.site,
    participants: { forgemaster: resident, rider: resident },
    location: (location) => ['temperingSeam'].some((tag) => location.tags.has(tag)),
    weight: encounterWeight([callings.smith, callings.scribe], 1.35),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(2.6, { forgemaster: act.pull(-0.065, 0.007), rider: act.strike(0.16, 0.032) }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(2.6, { forgemaster: act.brace(-0.065, 0.007), rider: act.guard(0.16, 0.032) }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2.6, { forgemaster: act.cast(-0.065, 0.007), rider: act.strike(0.16, 0.032) }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('A smith fits thunder inside a bell'),
  ],
};

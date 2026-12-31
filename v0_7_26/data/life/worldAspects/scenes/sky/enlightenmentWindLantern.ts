import type { WorldScene } from '../../../../../types/worldScene';
import { enlightenmentWindLanternArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'A lantern marks the invisible second updraft',
  { roles: ['weaver', 'rider'], equipment: 'weaver' },
  enlightenmentWindLanternArt,
);
const opening = [
  play.beat(2.85, { weaver: act.walk(-0.15, 0.018), rider: act.walk(0.16, 0.032) }),
  play.beat(2.55, { weaver: act.lift(-0.065, 0.007), rider: act.bow(0.16, 0.032) }),
  play.beat(2.45, { weaver: act.cast(-0.065, 0.007), rider: act.leap(0.063, 0.025) }),
];
const closing = [
  play.beat(2.6, { weaver: act.pull(-0.065, 0.007), rider: act.land(0.16, 0.032) }),
  play.beat(2.7, { weaver: act.lift(-0.15, 0.018), rider: act.bow(0.16, 0.032) }),
  play.beat(2.95, { weaver: act.walk(-0.29, 0.05), rider: act.walk(0.29, 0.06) }),
];

export const enlightenmentWindLanternScene: WorldScene = {
  id: 'enlightenment-wind-lantern',
  inputs: {
    site: play.site,
    participants: { weaver: resident, rider: resident },
    features: {
      landmark: (feature) =>
        ['skyChasm'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.courier, callings.seeker], 1.35),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(2.7, { weaver: act.pull(-0.15, 0.018), rider: act.fly(0.3, -0.23) }),
          play.beat(2.6, { weaver: act.hit(-0.29, 0.05), rider: act.fly(0.063, 0.025) }),
          play.beat(2.65, { weaver: act.brace(-0.15, 0.018), rider: act.land(0.063, 0.025) }),
          play.beat(2.55, { weaver: act.gather(-0.065, 0.007), rider: act.leap(0.063, 0.025) }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(2.7, { weaver: act.brace(-0.15, 0.018), rider: act.fly(0.16, 0.032) }),
          play.beat(2.6, { weaver: act.pull(-0.15, 0.018), rider: act.hit(0.29, 0.06) }),
          play.beat(2.65, { weaver: act.lift(-0.065, 0.007), rider: act.fly(0.063, 0.025) }),
          play.beat(2.55, { weaver: act.kneel(-0.15, 0.018), rider: act.land(0.063, 0.025) }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2.7, { weaver: act.lift(-0.065, 0.007), rider: act.fly(0.32, 0.23) }),
          play.beat(2.6, { weaver: act.cast(-0.065, 0.007), rider: act.fly(0.3, -0.23) }),
          play.beat(2.65, { weaver: act.pull(-0.15, 0.018), rider: act.hit(0.16, 0.032) }),
          play.beat(2.55, { weaver: act.lift(-0.065, 0.007), rider: act.fly(0.063, 0.025) }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('A lantern marks the invisible second updraft'),
  ],
};

import type { WorldScene } from '../../../../../types/worldScene';
import { westPuppetInTheSilverArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'The puppet walks out of its own reflection',
  { roles: ['forgemaster', 'weaver'], equipment: 'forgemaster' },
  westPuppetInTheSilverArt,
);
const opening = [
  play.beat(2.8, { forgemaster: act.walk(-0.15, 0.018), weaver: act.walk(0.16, 0.032) }),
  play.beat(2.8, { forgemaster: act.kneel(-0.065, 0.007), weaver: act.guard(0.16, 0.032) }),
  play.beat(2.7, { forgemaster: act.lift(-0.15, 0.018), weaver: act.point(0.16, 0.032) }),
  play.beat(2.8, { forgemaster: act.pull(-0.15, 0.018), weaver: act.hit(0.16, 0.032) }),
];
const closing = [
  play.beat(2.7, { forgemaster: act.lift(-0.065, 0.007), weaver: act.gather(0.16, 0.032) }),
  play.beat(3, { forgemaster: act.handoff(-0.065, 0.007), weaver: act.bow(0.063, 0.025) }),
  play.beat(2.6, { forgemaster: act.lift(-0.15, 0.018), weaver: act.guard(0.16, 0.032) }),
  play.beat(2.7, { forgemaster: act.walk(-0.15, 0.018), weaver: act.bow(0.16, 0.032) }),
];

export const westPuppetInTheSilverScene: WorldScene = {
  id: 'west-puppet-in-the-silver',
  inputs: {
    site: play.site,
    participants: { forgemaster: resident, weaver: resident },
    location: (location) => !location.tags.has('road'),
    features: {
      landmark: (feature) =>
        ['mirror'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.smith, callings.scribe], 1.35),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(2.9, { forgemaster: act.guard(-0.15, 0.018), weaver: act.kneel(0.063, 0.025) }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(2.9, { forgemaster: act.hit(-0.15, 0.018), weaver: act.guard(0.16, 0.032) }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2.9, { forgemaster: act.brace(-0.15, 0.018), weaver: act.point(0.29, 0.06) }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('The puppet walks out of its own reflection'),
  ],
};

import type { WorldScene } from '../../../../../types/worldScene';
import { fingerprintsInObsidianArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'The pillar remembers the last palm strike',
  { roles: ['elder', 'invoker'], equipment: 'elder' },
  fingerprintsInObsidianArt,
);
const opening = [
  play.beat(2.5, { elder: act.walk(-0.074, 0.024), invoker: act.walk(0.17, 0.015) }),
  play.beat(2.5, { elder: act.point(-0.034, 0.009), invoker: act.kneel(0.074, -0.024) }),
];
const closing = [
  play.beat(2.5, { elder: act.gather(-0.074, 0.024), invoker: act.handoff(0.074, -0.024) }),
  play.beat(2.4, { elder: act.walk(-0.17, 0.015), invoker: act.walk(0.17, 0.015) }),
];

export const fingerprintsInObsidianScene: WorldScene = {
  id: 'cultivation-fingerprints-in-obsidian',
  inputs: {
    site: play.site,
    participants: { elder: resident, invoker: resident },
    features: {
      landmark: (feature) =>
        ['rubyPillar'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.seeker, callings.warden], 1),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(2.6, { elder: act.strike(-0.034, 0.009), invoker: act.guard(0.16, -0.14) }),
          play.beat(2, { elder: act.guard(-0.074, 0.024), invoker: act.hit(0.17, 0.015) }),
          play.beat(2.5, { elder: act.kneel(-0.074, 0.024), invoker: act.pull(0.074, -0.024) }),
          play.beat(2.4, { elder: act.brace(-0.074, 0.024), invoker: act.cast(0.074, -0.024) }),
          play.beat(2.4, { elder: act.strike(-0.034, 0.009), invoker: act.guard(0.17, 0.015) }),
          play.beat(2.5, { elder: act.bow(-0.074, 0.024), invoker: act.lift(0.074, -0.024) }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(2.6, { elder: act.strike(-0.034, 0.009), invoker: act.lift(0.16, -0.14) }),
          play.beat(2, { elder: act.hit(-0.17, 0.015), invoker: act.brace(0.074, -0.024) }),
          play.beat(2.5, { elder: act.gather(-0.074, 0.024), invoker: act.run(0.16, -0.14) }),
          play.beat(2.4, { elder: act.guard(-0.074, 0.024), invoker: act.strike(0.074, -0.024) }),
          play.beat(2.4, { elder: act.cast(-0.034, 0.009), invoker: act.hit(0.16, -0.14) }),
          play.beat(2.5, { elder: act.kneel(-0.074, 0.024), invoker: act.gather(0.074, -0.024) }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2.6, { elder: act.guard(-0.034, 0.009), invoker: act.strike(0.074, -0.024) }),
          play.beat(2, { elder: act.hit(-0.17, 0.015), invoker: act.guard(0.17, 0.015) }),
          play.beat(2.5, { elder: act.cast(-0.074, 0.024), invoker: act.kneel(0.074, -0.024) }),
          play.beat(2.4, { elder: act.guard(-0.074, 0.024), invoker: act.strike(0.16, -0.14) }),
          play.beat(2.4, { elder: act.strike(-0.034, 0.009), invoker: act.brace(0.16, -0.14) }),
          play.beat(2.5, { elder: act.bow(-0.074, 0.024), invoker: act.meditate(0.074, -0.024) }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('The pillar remembers the last palm strike'),
  ],
};

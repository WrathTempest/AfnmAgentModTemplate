import type { WorldScene } from '../../../../../types/worldScene';
import { westThunderAlreadyWrittenArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'A cultivator steps out of the foretold lightning strike',
  { roles: ['rider', 'weaver'], equipment: 'rider' },
  westThunderAlreadyWrittenArt,
);
const opening = [
  play.beat(2.8, { rider: act.walk(-0.15, 0.018), weaver: act.walk(0.16, 0.032) }),
  play.beat(2.7, { rider: act.guard(-0.15, 0.018), weaver: act.lift(0.16, 0.032) }),
  play.beat(2.8, { rider: act.hit(-0.15, 0.018), weaver: act.point(0.16, 0.032) }),
  play.beat(2.8, { rider: act.gather(-0.065, 0.007), weaver: act.pull(0.16, 0.032) }),
];
const closing = [
  play.beat(2.7, { rider: act.hit(-0.29, 0.05), weaver: act.brace(0.16, 0.032) }),
  play.beat(2.9, { rider: act.guard(-0.15, 0.018), weaver: act.lift(0.16, 0.032) }),
  play.beat(2.8, { rider: act.gather(-0.065, 0.007), weaver: act.bow(0.16, 0.032) }),
  play.beat(2.7, { rider: act.walk(-0.15, 0.018), weaver: act.walk(0.16, 0.032) }),
];

export const westThunderAlreadyWrittenScene: WorldScene = {
  id: 'west-thunder-already-written',
  inputs: {
    site: play.site,
    participants: { rider: resident, weaver: resident },
    location: (location) => !location.tags.has('road'),
    features: {
      landmark: (feature) =>
        ['fateChasm'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.scribe, callings.sword], 1.35),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(2.8, { rider: act.leap(0, -0.28), weaver: act.cast(0.16, 0.032) }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(2.8, { rider: act.leap(-0.3, 0.24), weaver: act.guard(0.16, 0.032) }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2.8, { rider: act.run(-0.36, -0.24), weaver: act.cast(0.063, 0.025) }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('A cultivator steps out of the foretold lightning strike'),
  ],
};

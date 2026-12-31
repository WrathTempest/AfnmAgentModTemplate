import type { WorldScene } from '../../../../../types/worldScene';
import { westUnwovenArrowArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'The thread unravels an arrow in flight',
  { roles: ['hunter', 'weaver'], equipment: 'hunter' },
  westUnwovenArrowArt,
);
const opening = [
  play.beat(2.8, { hunter: act.walk(-0.15, 0.018), weaver: act.walk(0.16, 0.032) }),
  play.beat(2.8, { hunter: act.lift(-0.15, 0.018), weaver: act.kneel(0.16, 0.032) }),
  play.beat(2.6, { hunter: act.strike(-0.15, 0.018), weaver: act.cast(0.16, 0.032) }),
  play.beat(2.8, { hunter: act.hit(-0.15, 0.018), weaver: act.guard(0.16, 0.032) }),
];
const closing = [
  play.beat(2.8, { hunter: act.gather(-0.065, 0.007), weaver: act.pull(0.063, 0.025) }),
  play.beat(2.9, { hunter: act.lift(-0.065, 0.007), weaver: act.handoff(0.063, 0.025) }),
  play.beat(2.8, { hunter: act.bow(-0.15, 0.018), weaver: act.lift(0.16, 0.032) }),
  play.beat(2.7, { hunter: act.walk(-0.15, 0.018), weaver: act.walk(0.16, 0.032) }),
];

export const westUnwovenArrowScene: WorldScene = {
  id: 'west-unwoven-arrow',
  inputs: {
    site: play.site,
    participants: { hunter: resident, weaver: resident },
    location: (location) => !location.tags.has('road'),
    features: {
      landmark: (feature) =>
        ['fateThorn'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.warden, callings.scribe], 1.35),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(2.8, { hunter: act.kneel(-0.15, 0.018), weaver: act.pull(0.16, 0.032) }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(2.8, { hunter: act.leap(0, -0.28), weaver: act.guard(0.16, 0.032) }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2.8, { hunter: act.brace(-0.15, 0.018), weaver: act.lift(0.16, 0.032) }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('The thread unravels an arrow in flight'),
  ],
};

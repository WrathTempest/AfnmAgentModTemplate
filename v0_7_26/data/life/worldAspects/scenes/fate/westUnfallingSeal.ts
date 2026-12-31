import type { WorldScene } from '../../../../../types/worldScene';
import { westUnfallingSealArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'A thread pulls yesterday’s seal out of the chasm',
  { roles: ['weaver', 'traveller'], equipment: 'weaver' },
  westUnfallingSealArt,
);
const opening = [
  play.beat(2.8, { weaver: act.walk(-0.15, 0.018), traveller: act.walk(0.063, 0.025) }),
  play.beat(2.7, { weaver: act.gather(-0.15, 0.018), traveller: act.lift(0.063, 0.025) }),
  play.beat(2.2, { weaver: act.point(-0.15, 0.018), traveller: act.hit(0.16, 0.032) }),
  play.beat(2.7, { weaver: act.walk(-0.065, 0.007), traveller: act.kneel(0.16, 0.032) }),
  play.beat(2.7, { weaver: act.pull(-0.065, 0.007), traveller: act.brace(0.16, 0.032) }),
];
const closing = [
  play.beat(3.1, { weaver: act.pull(-0.15, 0.018), traveller: act.gather(0.063, 0.025) }),
  play.beat(2.8, { weaver: act.gather(-0.065, 0.007), traveller: act.lift(0.16, 0.032) }),
  play.beat(2.9, { weaver: act.handoff(-0.065, 0.007), traveller: act.handoff(0.063, 0.025) }),
];

export const westUnfallingSealScene: WorldScene = {
  id: 'west-unfalling-seal',
  inputs: {
    site: play.site,
    participants: { weaver: resident, traveller: resident },
    features: {
      landmark: (feature) =>
        ['fateChasm'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.scribe, callings.seeker], 1.35),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(3.1, { weaver: act.hit(-0.15, 0.018), traveller: act.leap(0.063, 0.025) }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(3.1, { weaver: act.guard(-0.15, 0.018), traveller: act.hit(0.063, 0.025) }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(3.1, { weaver: act.pull(-0.15, 0.018), traveller: act.kneel(0.063, 0.025) }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('A thread pulls yesterday’s seal out of the chasm'),
  ],
};

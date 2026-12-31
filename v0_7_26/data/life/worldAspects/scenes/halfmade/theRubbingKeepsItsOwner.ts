import type { WorldScene } from '../../../../../types/worldScene';
import { theRubbingKeepsItsOwnerArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'The scarp keeps the hand that copied it',
  { roles: ['scribe', 'sage'], equipment: 'scribe' },
  theRubbingKeepsItsOwnerArt,
);
const opening = [
  play.beat(2.5, { scribe: act.walk(-0.074, 0.024), sage: act.walk(0.17, 0.015) }),
  play.beat(2.5, { scribe: act.kneel(-0.034, 0.009), sage: act.lift(0.074, -0.024) }),
];
const closing = [
  play.beat(2.5, { scribe: act.gather(-0.074, 0.024), sage: act.handoff(0.074, -0.024) }),
  play.beat(2.4, { scribe: act.walk(-0.17, 0.015), sage: act.walk(0.17, 0.015) }),
];

export const theRubbingKeepsItsOwnerScene: WorldScene = {
  id: 'cultivation-the-rubbing-keeps-its-owner',
  inputs: {
    site: play.site,
    participants: { scribe: resident, sage: resident },
    features: {
      landmark: (feature) =>
        ['unfinishedScarp'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.scribe, callings.seeker], 1),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(2.6, { scribe: act.gather(-0.034, 0.009), sage: act.cast(0.074, -0.024) }),
          play.beat(2, { scribe: act.pull(-0.074, 0.024), sage: act.brace(0.074, -0.024) }),
          play.beat(2.5, { scribe: act.hit(-0.15, 0.13), sage: act.guard(0.074, -0.024) }),
          play.beat(2.4, { scribe: act.kneel(-0.15, 0.13), sage: act.cast(0.074, -0.024) }),
          play.beat(2.4, { scribe: act.pull(-0.034, 0.009), sage: act.cast(0.16, -0.14) }),
          play.beat(2.5, { scribe: act.lift(-0.074, 0.024), sage: act.bow(0.074, -0.024) }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(2.6, { scribe: act.kneel(-0.034, 0.009), sage: act.handoff(0.074, -0.024) }),
          play.beat(2, { scribe: act.brace(-0.074, 0.024), sage: act.pull(0.074, -0.024) }),
          play.beat(2.5, { scribe: act.guard(-0.074, 0.024), sage: act.hit(0.17, 0.015) }),
          play.beat(2.4, { scribe: act.run(-0.17, 0.015), sage: act.gather(0.17, 0.015) }),
          play.beat(2.4, { scribe: act.cast(-0.074, 0.024), sage: act.pull(0.074, -0.024) }),
          play.beat(2.5, { scribe: act.kneel(-0.074, 0.024), sage: act.lift(0.074, -0.024) }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2.6, { scribe: act.gather(-0.034, 0.009), sage: act.cast(0.074, -0.024) }),
          play.beat(2, { scribe: act.pull(-0.034, 0.009), sage: act.brace(0.074, -0.024) }),
          play.beat(2.5, { scribe: act.hit(-0.15, 0.13), sage: act.guard(0.16, -0.14) }),
          play.beat(2.4, { scribe: act.cast(-0.074, 0.024), sage: act.kneel(0.16, -0.14) }),
          play.beat(2.4, { scribe: act.pull(-0.034, 0.009), sage: act.cast(0.074, -0.024) }),
          play.beat(2.5, { scribe: act.bow(-0.074, 0.024), sage: act.lift(0.074, -0.024) }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('The scarp keeps the hand that copied it'),
  ],
};

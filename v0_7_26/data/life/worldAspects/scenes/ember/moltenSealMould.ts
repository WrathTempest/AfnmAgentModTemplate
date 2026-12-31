import type { WorldScene } from '../../../../../types/worldScene';
import { moltenSealMouldArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'The command seal escapes its mould',
  { roles: ['forgemaster', 'scribe'], equipment: 'forgemaster' },
  moltenSealMouldArt,
);
const opening = [
  play.beat(2.5, { forgemaster: act.walk(-0.15, -0.14), scribe: act.walk(0.17, 0.015) }),
  play.beat(2.5, { forgemaster: act.kneel(-0.074, 0.024), scribe: act.gather(0.074, -0.024) }),
];
const closing = [
  play.beat(2.5, { forgemaster: act.lift(-0.074, 0.024), scribe: act.gather(0.074, -0.024) }),
  play.beat(2.4, { forgemaster: act.walk(-0.17, 0.015), scribe: act.walk(0.17, 0.015) }),
];

export const moltenSealMouldScene: WorldScene = {
  id: 'cultivation-molten-seal-mould',
  inputs: {
    site: play.site,
    participants: { forgemaster: resident, scribe: resident },
    features: {
      landmark: (feature) =>
        ['fireLake'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.smith, callings.scribe], 1),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(2.6, {
            forgemaster: act.strike(-0.074, 0.024),
            scribe: act.cast(0.074, -0.024),
          }),
          play.beat(2, { forgemaster: act.guard(-0.074, 0.024), scribe: act.hit(0.17, 0.015) }),
          play.beat(2.5, {
            forgemaster: act.pull(-0.034, 0.009),
            scribe: act.kneel(0.074, -0.024),
          }),
          play.beat(2.4, { forgemaster: act.gather(-0.074, 0.024), scribe: act.run(0.16, -0.14) }),
          play.beat(2.4, { forgemaster: act.strike(-0.034, 0.009), scribe: act.cast(0.16, -0.14) }),
          play.beat(2.5, {
            forgemaster: act.lift(-0.074, 0.024),
            scribe: act.handoff(0.074, -0.024),
          }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(2.6, { forgemaster: act.lift(-0.074, 0.024), scribe: act.cast(0.074, -0.024) }),
          play.beat(2, { forgemaster: act.hit(-0.17, 0.015), scribe: act.guard(0.074, -0.024) }),
          play.beat(2.5, {
            forgemaster: act.kneel(-0.17, 0.015),
            scribe: act.strike(0.074, -0.024),
          }),
          play.beat(2.4, { forgemaster: act.cast(-0.074, 0.024), scribe: act.lift(0.074, -0.024) }),
          play.beat(2.4, {
            forgemaster: act.pull(-0.034, 0.009),
            scribe: act.gather(0.035, -0.011),
          }),
          play.beat(2.5, {
            forgemaster: act.handoff(-0.074, 0.024),
            scribe: act.bow(0.074, -0.024),
          }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2.6, {
            forgemaster: act.strike(-0.074, 0.024),
            scribe: act.kneel(0.074, -0.024),
          }),
          play.beat(2, { forgemaster: act.guard(-0.074, 0.024), scribe: act.hit(0.16, -0.14) }),
          play.beat(2.5, { forgemaster: act.gather(-0.074, 0.024), scribe: act.pull(0.16, -0.14) }),
          play.beat(2.4, { forgemaster: act.lift(-0.034, 0.009), scribe: act.cast(0.16, -0.14) }),
          play.beat(2.4, {
            forgemaster: act.guard(-0.074, 0.024),
            scribe: act.strike(0.074, -0.024),
          }),
          play.beat(2.5, {
            forgemaster: act.kneel(-0.074, 0.024),
            scribe: act.lift(0.074, -0.024),
          }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('The command seal escapes its mould'),
  ],
};

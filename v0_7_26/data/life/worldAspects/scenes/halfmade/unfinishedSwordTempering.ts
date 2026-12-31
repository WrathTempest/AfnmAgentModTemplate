import type { WorldScene } from '../../../../../types/worldScene';
import { unfinishedSwordTemperingArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'A sword waiting for its second edge',
  { roles: ['forgemaster', 'hunter'], equipment: 'forgemaster' },
  unfinishedSwordTemperingArt,
);
const opening = [
  play.beat(2.5, { forgemaster: act.walk(-0.074, 0.024), hunter: act.walk(0.16, -0.14) }),
  play.beat(2.5, { forgemaster: act.search(-0.034, 0.009), hunter: act.guard(0.074, -0.024) }),
];
const closing = [
  play.beat(2.5, { forgemaster: act.gather(-0.074, 0.024), hunter: act.handoff(0.074, -0.024) }),
  play.beat(2.4, { forgemaster: act.walk(-0.17, 0.015), hunter: act.walk(0.17, 0.015) }),
];

export const unfinishedSwordTemperingScene: WorldScene = {
  id: 'cultivation-unfinished-sword-tempering',
  inputs: {
    site: play.site,
    participants: { forgemaster: resident, hunter: resident },
    features: {
      landmark: (feature) =>
        ['unfinishedScarp'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.smith, callings.sword], 1),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(2.6, {
            forgemaster: act.pull(-0.034, 0.009),
            hunter: act.brace(0.074, -0.024),
          }),
          play.beat(2, { forgemaster: act.hit(-0.15, 0.13), hunter: act.guard(0.074, -0.024) }),
          play.beat(2.5, {
            forgemaster: act.kneel(-0.074, 0.024),
            hunter: act.cast(0.074, -0.024),
          }),
          play.beat(2.4, {
            forgemaster: act.strike(-0.074, 0.024),
            hunter: act.gather(0.035, -0.011),
          }),
          play.beat(
            2.4,
            { forgemaster: act.guard(-0.074, 0.024), hunter: act.strike(0.074, -0.024) },
            { kind: 'slash', from: 'hunter', to: 'forgemaster' },
          ),
          play.beat(2.5, {
            forgemaster: act.handoff(-0.074, 0.024),
            hunter: act.lift(0.074, -0.024),
          }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(2.6, { forgemaster: act.lift(-0.034, 0.009), hunter: act.cast(0.074, -0.024) }),
          play.beat(2, { forgemaster: act.guard(-0.074, 0.024), hunter: act.hit(0.17, 0.015) }),
          play.beat(2.5, { forgemaster: act.run(-0.17, 0.015), hunter: act.kneel(0.17, 0.015) }),
          play.beat(2.4, {
            forgemaster: act.strike(-0.074, 0.024),
            hunter: act.brace(0.074, -0.024),
          }),
          play.beat(2.4, {
            forgemaster: act.cast(-0.034, 0.009),
            hunter: act.guard(0.074, -0.024),
          }),
          play.beat(2.5, { forgemaster: act.bow(-0.074, 0.024), hunter: act.lift(0.074, -0.024) }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2.6, {
            forgemaster: act.pull(-0.034, 0.009),
            hunter: act.gather(0.074, -0.024),
          }),
          play.beat(2, { forgemaster: act.brace(-0.17, 0.015), hunter: act.hit(0.16, -0.14) }),
          play.beat(2.5, { forgemaster: act.kneel(-0.074, 0.024), hunter: act.lift(0.16, -0.14) }),
          play.beat(2.4, { forgemaster: act.cast(-0.034, 0.009), hunter: act.guard(0.16, -0.14) }),
          play.beat(
            2.4,
            { forgemaster: act.strike(-0.074, 0.024), hunter: act.guard(0.074, -0.024) },
            { kind: 'slash', from: 'forgemaster', to: 'hunter' },
          ),
          play.beat(2.5, {
            forgemaster: act.kneel(-0.074, 0.024),
            hunter: act.lift(0.074, -0.024),
          }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('A sword waiting for its second edge'),
  ],
};

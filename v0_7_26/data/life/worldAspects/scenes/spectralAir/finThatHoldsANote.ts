import type { WorldScene } from '../../../../../types/worldScene';
import { finThatHoldsANoteArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'Two notes crack the wind fin',
  { roles: ['elder', 'forgemaster', 'scout'], equipment: 'elder' },
  finThatHoldsANoteArt,
);
const opening = [
  play.beat(2.4, {
    elder: act.walk(-0.17, 0.015),
    forgemaster: act.walk(0.17, 0.015),
    scout: act.walk(-0.15, 0.13),
  }),
  play.beat(2.3, {
    elder: act.gather(-0.074, 0.024),
    forgemaster: act.kneel(0.074, -0.024),
    scout: act.guard(-0.17, 0.015),
  }),
];
const closing = [
  play.beat(2.5, {
    elder: act.bow(-0.17, 0.015),
    forgemaster: act.handoff(-0.034, 0.009),
    scout: act.lift(0.035, -0.011),
  }),
  play.beat(2.4, {
    elder: act.walk(-0.15, -0.14),
    forgemaster: act.walk(0.15, 0.15),
    scout: act.walk(-0.15, 0.13),
  }),
];

export const finThatHoldsANoteScene: WorldScene = {
  id: 'cultivation-fin-that-holds-a-note',
  inputs: {
    site: play.site,
    participants: { elder: resident, forgemaster: resident, scout: resident },
    features: {
      landmark: (feature) =>
        ['windstone'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.smith, callings.seeker], 1),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(2.4, {
            elder: act.cast(-0.074, 0.024),
            forgemaster: act.strike(0.074, -0.024),
            scout: act.point(-0.15, 0.13),
          }),
          play.beat(
            2.1,
            {
              elder: act.hit(-0.17, 0.015),
              forgemaster: act.brace(0.074, -0.024),
              scout: act.hit(-0.15, 0.13),
            },
            { kind: 'burst', from: 'forgemaster', to: 'elder' },
          ),
          play.beat(2.7, {
            elder: act.walk(-0.15, -0.14),
            forgemaster: act.cast(-0.074, 0.024),
            scout: act.gather(0.074, -0.024),
          }),
          play.beat(2.6, {
            elder: act.guard(-0.15, -0.14),
            forgemaster: act.strike(-0.034, 0.009),
            scout: act.pull(0.074, -0.024),
          }),
          play.beat(2.5, {
            elder: act.cast(-0.074, 0.024),
            forgemaster: act.gather(-0.034, 0.009),
            scout: act.brace(0.074, -0.024),
          }),
          play.beat(2.5, {
            elder: act.kneel(-0.074, 0.024),
            forgemaster: act.lift(-0.034, 0.009),
            scout: act.handoff(0.035, -0.011),
          }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(2.4, {
            elder: act.cast(-0.074, 0.024),
            forgemaster: act.strike(0.074, -0.024),
            scout: act.point(-0.15, 0.13),
          }),
          play.beat(
            2.1,
            {
              elder: act.guard(-0.074, 0.024),
              forgemaster: act.hit(0.17, 0.015),
              scout: act.hit(-0.15, 0.13),
            },
            { kind: 'burst', from: 'elder', to: 'forgemaster' },
          ),
          play.beat(2.7, {
            elder: act.handoff(0.035, -0.011),
            forgemaster: act.walk(0.074, -0.024),
            scout: act.guard(-0.15, 0.13),
          }),
          play.beat(2.6, {
            elder: act.guard(-0.15, -0.14),
            forgemaster: act.strike(-0.034, 0.009),
            scout: act.pull(0.074, -0.024),
          }),
          play.beat(2.5, {
            elder: act.strike(-0.074, 0.024),
            forgemaster: act.brace(0.074, -0.024),
            scout: act.cast(-0.034, 0.009),
          }),
          play.beat(2.5, {
            elder: act.guard(-0.074, 0.024),
            forgemaster: act.gather(0.074, -0.024),
            scout: act.lift(-0.034, 0.009),
          }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2.4, {
            elder: act.strike(-0.074, 0.024),
            forgemaster: act.guard(0.074, -0.024),
            scout: act.cast(-0.034, 0.009),
          }),
          play.beat(
            2.1,
            {
              elder: act.hit(-0.17, 0.015),
              forgemaster: act.guard(0.074, -0.024),
              scout: act.cast(-0.034, 0.009),
            },
            { kind: 'burst', from: 'scout', to: 'elder' },
          ),
          play.beat(2.7, {
            elder: act.walk(-0.074, 0.024),
            forgemaster: act.pull(0.17, 0.015),
            scout: act.kneel(0.074, -0.024),
          }),
          play.beat(2.6, {
            elder: act.guard(-0.15, -0.14),
            forgemaster: act.strike(-0.034, 0.009),
            scout: act.pull(0.074, -0.024),
          }),
          play.beat(
            2.5,
            {
              elder: act.cast(-0.074, 0.024),
              forgemaster: act.hit(0.17, 0.015),
              scout: act.pull(0.074, -0.024),
            },
            { kind: 'burst', from: 'elder', to: 'forgemaster' },
          ),
          play.beat(2.5, {
            elder: act.gather(-0.074, 0.024),
            forgemaster: act.guard(0.074, -0.024),
            scout: act.lift(0.035, -0.011),
          }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('Two notes crack the wind fin'),
  ],
};

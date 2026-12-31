import type { WorldScene } from '../../../../../types/worldScene';
import { westHornInTheBarkArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'A stag breaks its old horn against the spirit tree',
  { roles: ['hunter', 'sage', 'grazer'], equipment: 'hunter' },
  westHornInTheBarkArt,
);
const opening = [
  play.beat(2.9, {
    hunter: act.walk(-0.15, 0.018),
    sage: act.walk(0.29, 0.06),
    grazer: act.idle(0, 0),
  }),
  play.beat(2.8, {
    hunter: act.search(-0.15, 0.018),
    sage: act.gather(0.16, 0.032),
    grazer: act.idle(0, 0),
  }),
  play.beat(3, {
    hunter: act.point(-0.15, 0.018),
    sage: act.kneel(0.16, 0.032),
    grazer: act.walk(-0.065, 0.007),
  }),
  play.beat(2.8, {
    hunter: act.guard(-0.15, 0.018),
    sage: act.handoff(0.16, 0.032),
    grazer: act.circle(0, 0),
  }),
];
const closing = [
  play.beat(2.8, {
    hunter: act.gather(-0.065, 0.007),
    sage: act.point(0.16, 0.032),
    grazer: act.hit(0, 0),
  }),
  play.beat(3.1, {
    hunter: act.handoff(-0.15, 0.018),
    sage: act.lift(0.063, 0.025),
    grazer: act.walk(0.16, 0.032),
  }),
  play.beat(2.9, {
    hunter: act.bow(-0.15, 0.018),
    sage: act.gather(0.063, 0.025),
    grazer: act.circle(-0.065, 0.007),
  }),
  play.beat(3.2, {
    hunter: act.walk(-0.15, 0.018),
    sage: act.lift(0.16, 0.032),
    grazer: act.idle(0, 0),
  }),
];

export const westHornInTheBarkScene: WorldScene = {
  id: 'west-horn-in-the-bark',
  inputs: {
    site: play.site,
    participants: { hunter: resident, sage: resident },
    location: (location) => !location.tags.has('road'),
    features: {
      landmark: (feature) =>
        ['forest'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.warden, callings.healer], 1.35),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(2.7, {
            hunter: act.hit(-0.29, 0.05),
            sage: act.guard(0.29, 0.06),
            grazer: act.strike(-0.065, 0.007),
          }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(2.7, {
            hunter: act.brace(-0.15, 0.018),
            sage: act.hit(0.29, 0.06),
            grazer: act.strike(0.063, 0.025),
          }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2.7, {
            hunter: act.guard(-0.15, 0.018),
            sage: act.leap(0.29, 0.06),
            grazer: act.strike(0, 0),
          }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('A stag breaks its old horn against the spirit tree'),
  ],
};

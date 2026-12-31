import type { WorldScene } from '../../../../../types/worldScene';
import { westAncestralCrossingArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'The lantern guides an ancestor into the chasm',
  { roles: ['traveller', 'sage', 'elder'], equipment: 'traveller', summons: ['elder'] },
  westAncestralCrossingArt,
);
const opening = [
  play.beat(2.8, {
    traveller: act.walk(-0.15, 0.018),
    sage: act.walk(0.16, 0.032),
    elder: act.idle(0, 0),
  }),
  play.beat(2.7, {
    traveller: act.kneel(-0.065, 0.007),
    sage: act.lift(0.063, 0.025),
    elder: act.idle(0, 0),
  }),
  play.beat(2.8, {
    traveller: act.bow(-0.15, 0.018),
    sage: act.cast(0.063, 0.025),
    elder: act.idle(0, 0),
  }),
  play.beat(2.8, {
    traveller: act.hit(-0.15, 0.018),
    sage: act.point(0.16, 0.032),
    elder: act.walk(-0.065, 0.007),
  }),
];
const closing = [
  play.beat(2.9, {
    traveller: act.lift(-0.065, 0.007),
    sage: act.cast(0.16, 0.032),
    elder: act.walk(0, 0),
  }),
  play.beat(2.8, {
    traveller: act.handoff(-0.065, 0.007),
    sage: act.guard(0.16, 0.032),
    elder: act.walk(0, 0),
  }),
  play.beat(2.8, {
    traveller: act.bow(-0.15, 0.018),
    sage: act.kneel(0.16, 0.032),
    elder: act.idle(0, 0),
  }),
  play.beat(2.7, {
    traveller: act.walk(-0.15, 0.018),
    sage: act.lift(0.16, 0.032),
    elder: act.idle(0, 0),
  }),
];

export const westAncestralCrossingScene: WorldScene = {
  id: 'west-ancestral-crossing',
  inputs: {
    site: play.site,
    participants: { traveller: resident, sage: resident },
    location: (location) => !location.tags.has('road'),
    features: {
      landmark: (feature) =>
        ['fateChasm'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.healer, callings.scribe], 1.35),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(2.8, {
            traveller: act.bow(-0.15, 0.018),
            sage: act.guard(0.16, 0.032),
            elder: act.bow(0, 0),
          }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(2.8, {
            traveller: act.kneel(-0.15, 0.018),
            sage: act.point(0.16, 0.032),
            elder: act.bow(0, 0),
          }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2.8, {
            traveller: act.lift(-0.15, 0.018),
            sage: act.bow(0.16, 0.032),
            elder: act.bow(-0.065, 0.007),
          }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('The lantern guides an ancestor into the chasm'),
  ],
};

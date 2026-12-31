import type { WorldScene } from '../../../../../types/worldScene';
import { westShadowTollArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'A beast cannot leave its shadow in the chasm',
  { roles: ['weaver', 'hunter', 'beast'], equipment: 'weaver' },
  westShadowTollArt,
);
const opening = [
  play.beat(2.8, {
    weaver: act.walk(-0.15, 0.018),
    hunter: act.walk(0.16, 0.032),
    beast: act.idle(0, 0),
  }),
  play.beat(2.7, {
    weaver: act.lift(-0.065, 0.007),
    hunter: act.guard(0.16, 0.032),
    beast: act.idle(0, 0),
  }),
  play.beat(2.8, {
    weaver: act.hit(-0.15, 0.018),
    hunter: act.point(0.16, 0.032),
    beast: act.walk(0, 0),
  }),
  play.beat(2.8, {
    weaver: act.pull(-0.15, 0.018),
    hunter: act.guard(0.16, 0.032),
    beast: act.run(-0.065, 0.007),
  }),
];
const closing = [
  play.beat(2.7, {
    weaver: act.cast(-0.065, 0.007),
    hunter: act.guard(0.16, 0.032),
    beast: act.pull(0.063, 0.025),
  }),
  play.beat(2.9, {
    weaver: act.gather(-0.065, 0.007),
    hunter: act.lift(0.16, 0.032),
    beast: act.walk(0, 0),
  }),
  play.beat(2.8, {
    weaver: act.bow(-0.15, 0.018),
    hunter: act.guard(0.16, 0.032),
    beast: act.walk(0, 0),
  }),
  play.beat(2.7, {
    weaver: act.walk(-0.15, 0.018),
    hunter: act.lift(0.16, 0.032),
    beast: act.idle(0, 0),
  }),
];

export const westShadowTollScene: WorldScene = {
  id: 'west-shadow-toll',
  inputs: {
    site: play.site,
    participants: { weaver: resident, hunter: resident },
    location: (location) => !location.tags.has('road'),
    features: {
      landmark: (feature) =>
        ['fateChasm'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.warden, callings.seeker], 1.35),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(2.8, {
            weaver: act.brace(-0.15, 0.018),
            hunter: act.hit(0.16, 0.032),
            beast: act.hit(0.063, 0.025),
          }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(2.8, {
            weaver: act.guard(-0.15, 0.018),
            hunter: act.leap(0.16, 0.032),
            beast: act.strike(0.063, 0.025),
          }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2.8, {
            weaver: act.pull(-0.15, 0.018),
            hunter: act.brace(0.16, 0.032),
            beast: act.hit(-0.065, 0.007),
          }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('A beast cannot leave its shadow in the chasm'),
  ],
};

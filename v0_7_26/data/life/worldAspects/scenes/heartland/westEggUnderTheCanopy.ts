import type { WorldScene } from '../../../../../types/worldScene';
import { westEggUnderTheCanopyArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'The shell chooses a foster beast',
  { roles: ['traveller', 'hunter', 'grazer'], equipment: 'traveller' },
  westEggUnderTheCanopyArt,
);
const opening = [
  play.beat(2.7, {
    traveller: act.walk(-0.15, 0.018),
    hunter: act.walk(0.29, 0.06),
    grazer: act.idle(0, 0),
  }),
  play.beat(2.7, {
    traveller: act.kneel(-0.065, 0.007),
    hunter: act.guard(0.29, 0.06),
    grazer: act.idle(0, 0),
  }),
  play.beat(3.1, {
    traveller: act.lift(-0.15, 0.018),
    hunter: act.point(0.16, 0.032),
    grazer: act.walk(0, 0),
  }),
  play.beat(2.8, {
    traveller: act.hit(-0.29, 0.05),
    hunter: act.brace(0.16, 0.032),
    grazer: act.run(0.063, 0.025),
  }),
];
const closing = [
  play.beat(3, {
    traveller: act.gather(-0.065, 0.007),
    hunter: act.kneel(0.16, 0.032),
    grazer: act.walk(0.063, 0.025),
  }),
  play.beat(2.9, {
    traveller: act.lift(-0.15, 0.018),
    hunter: act.handoff(0.063, 0.025),
    grazer: act.walk(-0.065, 0.007),
  }),
  play.beat(3, {
    traveller: act.bow(-0.15, 0.018),
    hunter: act.search(0.16, 0.032),
    grazer: act.walk(0, 0),
  }),
  play.beat(2.7, {
    traveller: act.walk(-0.15, 0.018),
    hunter: act.bow(0.16, 0.032),
    grazer: act.idle(0, 0),
  }),
];

export const westEggUnderTheCanopyScene: WorldScene = {
  id: 'west-egg-under-the-canopy',
  inputs: {
    site: play.site,
    participants: { traveller: resident, hunter: resident },
    location: (location) => !location.tags.has('road'),
    features: {
      landmark: (feature) =>
        ['forest'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.warden, callings.healer, callings.courier], 1.35),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(2.8, {
            traveller: act.guard(-0.15, 0.018),
            hunter: act.bow(0.16, 0.032),
            grazer: act.lift(0.063, 0.025),
          }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(2.8, {
            traveller: act.point(-0.15, 0.018),
            hunter: act.kneel(0.063, 0.025),
            grazer: act.circle(0.063, 0.025),
          }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2.8, {
            traveller: act.bow(-0.15, 0.018),
            hunter: act.guard(0.16, 0.032),
            grazer: act.circle(0, 0),
          }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('The shell chooses a foster beast'),
  ],
};

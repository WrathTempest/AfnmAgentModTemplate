import type { WorldScene } from '../../../../../types/worldScene';
import { westBrassDoorArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'A sealed realm breaks open',
  { roles: ['hunter', 'calligrapher', 'beast'], equipment: 'hunter' },
  westBrassDoorArt,
);
const opening = [
  play.beat(2.5, {
    hunter: act.walk(-0.15, 0.018),
    calligrapher: act.kneel(0.16, 0.032),
    beast: act.idle(0, 0),
  }),
  play.beat(2.6, {
    hunter: act.kneel(-0.15, 0.018),
    calligrapher: act.lift(0.16, 0.032),
    beast: act.idle(0, 0),
  }),
  play.beat(2.1, {
    hunter: act.hit(-0.29, 0.05),
    calligrapher: act.brace(0.16, 0.032),
    beast: act.idle(0, 0),
  }),
  play.beat(2.8, {
    hunter: act.guard(-0.15, 0.018),
    calligrapher: act.point(0.16, 0.032),
    beast: act.walk(-0.065, 0.007),
  }),
];
const closing = [
  play.beat(
    2.6,
    { hunter: act.pull(-0.15, 0.018), calligrapher: act.cast(0.063, 0.025), beast: act.hit(0, 0) },
    { kind: 'burst', from: 'calligrapher', to: 'beast' },
  ),
  play.beat(2.9, {
    hunter: act.kneel(-0.15, 0.018),
    calligrapher: act.lift(0.16, 0.032),
    beast: act.walk(0, 0),
  }),
  play.beat(2.4, {
    hunter: act.gather(-0.065, 0.007),
    calligrapher: act.handoff(0.16, 0.032),
    beast: act.idle(0, 0),
  }),
];

export const westBrassDoorScene: WorldScene = {
  id: 'west-brass-door',
  inputs: {
    site: play.site,
    participants: { hunter: resident, calligrapher: resident },
    location: (location) => !location.tags.has('road'),
    features: {
      landmark: (feature) =>
        ['ridge', 'forest'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.warden, callings.scribe, callings.seeker], 2),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(
            2.3,
            {
              hunter: act.guard(-0.15, 0.018),
              calligrapher: act.hit(0.16, 0.032),
              beast: act.strike(-0.065, 0.007),
            },
            { kind: 'slash', from: 'beast', to: 'hunter' },
          ),
          play.beat(3, {
            hunter: act.leap(0, -0.28),
            calligrapher: act.pull(0.16, 0.032),
            beast: act.run(-0.15, 0.018),
          }),
          play.beat(
            2.9,
            {
              hunter: act.strike(-0.065, 0.007),
              calligrapher: act.guard(0.063, 0.025),
              beast: act.guard(0, 0),
            },
            { kind: 'slash', from: 'hunter', to: 'beast' },
          ),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(
            2.3,
            {
              hunter: act.hit(-0.15, 0.018),
              calligrapher: act.guard(0.16, 0.032),
              beast: act.strike(-0.065, 0.007),
            },
            { kind: 'slash', from: 'beast', to: 'hunter' },
          ),
          play.beat(3, {
            hunter: act.run(0, -0.28),
            calligrapher: act.guard(0.063, 0.025),
            beast: act.run(-0.15, 0.018),
          }),
          play.beat(
            2.9,
            {
              hunter: act.guard(-0.065, 0.007),
              calligrapher: act.cast(0.063, 0.025),
              beast: act.hit(0, 0),
            },
            { kind: 'burst', from: 'calligrapher', to: 'beast' },
          ),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(
            2.3,
            {
              hunter: act.strike(-0.15, 0.018),
              calligrapher: act.guard(0.16, 0.032),
              beast: act.hit(-0.065, 0.007),
            },
            { kind: 'slash', from: 'hunter', to: 'beast' },
          ),
          play.beat(3, {
            hunter: act.run(0, -0.28),
            calligrapher: act.handoff(0.063, 0.025),
            beast: act.run(-0.15, 0.018),
          }),
          play.beat(
            2.9,
            {
              hunter: act.strike(-0.065, 0.007),
              calligrapher: act.brace(0.063, 0.025),
              beast: act.hit(0, 0),
            },
            { kind: 'slash', from: 'hunter', to: 'beast' },
          ),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('A sealed realm breaks open'),
  ],
};

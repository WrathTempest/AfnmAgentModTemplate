import type { WorldScene } from '../../../../../types/worldScene';
import { temperingBeastInTheOxideArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'A smith drives a slag beast back into the iron',
  { roles: ['forgemaster', 'hunter', 'beast'], equipment: 'forgemaster' },
  temperingBeastInTheOxideArt,
);
const opening = [
  play.beat(2.85, {
    forgemaster: act.walk(-0.15, 0.018),
    hunter: act.walk(0.16, 0.032),
    beast: act.idle(0, 0),
  }),
  play.beat(2.55, {
    forgemaster: act.kneel(-0.065, 0.007),
    hunter: act.search(0.063, 0.025),
    beast: act.idle(0, 0),
  }),
  play.beat(2.45, {
    forgemaster: act.strike(-0.065, 0.007),
    hunter: act.guard(0.16, 0.032),
    beast: act.rise(0, 0),
  }),
];
const closing = [
  play.beat(2.6, {
    forgemaster: act.kneel(-0.065, 0.007),
    hunter: act.gather(0.063, 0.025),
    beast: act.down(0, 0),
  }),
  play.beat(2.7, {
    forgemaster: act.lift(-0.065, 0.007),
    hunter: act.bow(0.16, 0.032),
    beast: act.idle(0, 0),
  }),
  play.beat(2.95, {
    forgemaster: act.walk(-0.29, 0.05),
    hunter: act.walk(0.29, 0.06),
    beast: act.idle(0, 0),
  }),
];

export const temperingBeastInTheOxideScene: WorldScene = {
  id: 'tempering-beast-in-the-oxide',
  inputs: {
    site: play.site,
    participants: { forgemaster: resident, hunter: resident },
    features: {
      landmark: (feature) =>
        ['temperingIron'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.smith, callings.warden], 1.35),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(
            2.7,
            {
              forgemaster: act.hit(-0.15, 0.018),
              hunter: act.strike(0.063, 0.025),
              beast: act.leap(-0.065, 0.007),
            },
            { kind: 'slash', from: 'hunter', to: 'beast' },
          ),
          play.beat(
            2.6,
            {
              forgemaster: act.strike(-0.065, 0.007),
              hunter: act.guard(0.16, 0.032),
              beast: act.hit(0, 0),
            },
            { kind: 'slash', from: 'forgemaster', to: 'beast' },
          ),
          play.beat(
            2.65,
            {
              forgemaster: act.guard(-0.15, 0.018),
              hunter: act.run(0.29, 0.06),
              beast: act.strike(-0.065, 0.007),
            },
            { kind: 'slash', from: 'beast', to: 'forgemaster' },
          ),
          play.beat(
            2.55,
            {
              forgemaster: act.pull(-0.065, 0.007),
              hunter: act.strike(0.063, 0.025),
              beast: act.yield(0, 0),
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
            2.7,
            {
              forgemaster: act.guard(-0.15, 0.018),
              hunter: act.hit(0.29, 0.06),
              beast: act.strike(0.063, 0.025),
            },
            { kind: 'slash', from: 'beast', to: 'hunter' },
          ),
          play.beat(
            2.6,
            {
              forgemaster: act.cast(-0.065, 0.007),
              hunter: act.strike(0.063, 0.025),
              beast: act.guard(0.29, 0.06),
            },
            { kind: 'slash', from: 'hunter', to: 'beast' },
          ),
          play.beat(2.65, {
            forgemaster: act.hit(-0.15, 0.018),
            hunter: act.brace(0.16, 0.032),
            beast: act.leap(0.063, 0.025),
          }),
          play.beat(2.55, {
            forgemaster: act.cast(-0.15, 0.018),
            hunter: act.pull(0.063, 0.025),
            beast: act.hit(0, 0),
          }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(
            2.7,
            {
              forgemaster: act.run(-0.29, 0.05),
              hunter: act.cast(0.063, 0.025),
              beast: act.hit(0, 0),
            },
            { kind: 'burst', from: 'hunter', to: 'beast' },
          ),
          play.beat(
            2.6,
            {
              forgemaster: act.guard(-0.15, 0.018),
              hunter: act.hit(0.16, 0.032),
              beast: act.strike(0.063, 0.025),
            },
            { kind: 'slash', from: 'beast', to: 'hunter' },
          ),
          play.beat(
            2.65,
            {
              forgemaster: act.strike(-0.065, 0.007),
              hunter: act.guard(0.063, 0.025),
              beast: act.hit(0, 0),
            },
            { kind: 'slash', from: 'forgemaster', to: 'beast' },
          ),
          play.beat(
            2.55,
            {
              forgemaster: act.strike(-0.15, 0.018),
              hunter: act.gather(0.063, 0.025),
              beast: act.down(0, 0),
            },
            { kind: 'slash', from: 'forgemaster', to: 'beast' },
          ),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('A smith drives a slag beast back into the iron'),
  ],
};

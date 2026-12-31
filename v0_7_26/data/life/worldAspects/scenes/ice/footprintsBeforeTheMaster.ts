import type { WorldScene } from '../../../../../types/worldScene';
import { footprintsBeforeTheMasterArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'Tracks lead out of an empty snowfield',
  { roles: ['hunter', 'traveller', 'mirror'], equipment: 'hunter', summons: ['mirror'] },
  footprintsBeforeTheMasterArt,
);
const opening = [
  play.beat(2.5, {
    hunter: act.walk(-0.17, 0.015),
    traveller: act.walk(0.17, 0.015),
    mirror: act.idle(0, -0.16),
  }),
  play.beat(2.5, {
    hunter: act.search(-0.074, 0.024),
    traveller: act.gather(0.074, -0.024),
    mirror: act.idle(0, -0.16),
  }),
  play.beat(2.6, {
    hunter: act.walk(-0.034, 0.009),
    traveller: act.guard(0.074, -0.024),
    mirror: act.walk(0.035, -0.011),
  }),
];
const closing = [
  play.beat(2.4, {
    hunter: act.walk(-0.17, 0.015),
    traveller: act.walk(0.17, 0.015),
    mirror: act.idle(0, -0.16),
  }),
];

export const footprintsBeforeTheMasterScene: WorldScene = {
  id: 'cultivation-footprints-before-the-master',
  inputs: {
    site: play.site,
    participants: { hunter: resident, traveller: resident },
    location: (location) =>
      !location.tags.has('road') && ['firn'].some((tag) => location.tags.has(tag)),
    weight: encounterWeight([callings.warden, callings.seeker], 1),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(
            2.2,
            {
              hunter: act.hit(-0.17, 0.015),
              traveller: act.brace(0.074, -0.024),
              mirror: act.strike(-0.074, 0.024),
            },
            { kind: 'slash', from: 'mirror', to: 'hunter' },
          ),
          play.beat(2.6, {
            hunter: act.run(-0.074, 0.024),
            traveller: act.cast(0.074, -0.024),
            mirror: act.walk(0.035, -0.011),
          }),
          play.beat(2.6, {
            hunter: act.circle(-0.17, 0.015),
            traveller: act.guard(0.074, -0.024),
            mirror: act.circle(0.17, 0.015),
          }),
          play.beat(
            2.5,
            {
              hunter: act.cast(-0.074, 0.024),
              traveller: act.guard(0.074, -0.024),
              mirror: act.hit(0.035, -0.011),
            },
            { kind: 'burst', from: 'hunter', to: 'mirror' },
          ),
          play.beat(2.5, {
            hunter: act.bow(-0.034, 0.009),
            traveller: act.gather(0.074, -0.024),
            mirror: act.bow(0.035, -0.011),
          }),
          play.beat(2.5, {
            hunter: act.lift(-0.034, 0.009),
            traveller: act.handoff(0.074, -0.024),
            mirror: act.idle(0, -0.16),
          }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(
            2.2,
            {
              hunter: act.guard(-0.074, 0.024),
              traveller: act.hit(0.17, 0.015),
              mirror: act.strike(0.074, -0.024),
            },
            { kind: 'slash', from: 'mirror', to: 'traveller' },
          ),
          play.beat(2.6, {
            hunter: act.cast(-0.074, 0.024),
            traveller: act.run(0.074, -0.024),
            mirror: act.walk(0.035, -0.011),
          }),
          play.beat(2.6, {
            hunter: act.circle(-0.17, 0.015),
            traveller: act.guard(0.074, -0.024),
            mirror: act.circle(0.17, 0.015),
          }),
          play.beat(
            2.5,
            {
              hunter: act.guard(-0.074, 0.024),
              traveller: act.cast(0.074, -0.024),
              mirror: act.hit(0.035, -0.011),
            },
            { kind: 'burst', from: 'traveller', to: 'mirror' },
          ),
          play.beat(2.5, {
            hunter: act.bow(-0.034, 0.009),
            traveller: act.gather(0.074, -0.024),
            mirror: act.bow(0.035, -0.011),
          }),
          play.beat(2.5, {
            hunter: act.gather(-0.034, 0.009),
            traveller: act.lift(0.074, -0.024),
            mirror: act.idle(0, -0.16),
          }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(
            2.2,
            {
              hunter: act.hit(-0.17, 0.015),
              traveller: act.cast(0.074, -0.024),
              mirror: act.guard(0.035, -0.011),
            },
            { kind: 'burst', from: 'traveller', to: 'mirror' },
          ),
          play.beat(2.6, {
            hunter: act.run(-0.15, 0.13),
            traveller: act.walk(0.074, -0.024),
            mirror: act.circle(0.17, 0.015),
          }),
          play.beat(2.6, {
            hunter: act.guard(-0.074, 0.024),
            traveller: act.strike(0.074, -0.024),
            mirror: act.leap(0.035, -0.011),
          }),
          play.beat(
            2.5,
            {
              hunter: act.strike(-0.034, 0.009),
              traveller: act.guard(0.074, -0.024),
              mirror: act.hit(0.035, -0.011),
            },
            { kind: 'slash', from: 'hunter', to: 'mirror' },
          ),
          play.beat(2.5, {
            hunter: act.bow(-0.034, 0.009),
            traveller: act.gather(0.074, -0.024),
            mirror: act.bow(0.035, -0.011),
          }),
          play.beat(2.5, {
            hunter: act.lift(-0.034, 0.009),
            traveller: act.handoff(0.074, -0.024),
            mirror: act.idle(0, -0.16),
          }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('Tracks lead out of an empty snowfield'),
  ],
};

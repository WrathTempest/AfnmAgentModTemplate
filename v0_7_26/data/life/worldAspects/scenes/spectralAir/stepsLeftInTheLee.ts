import type { WorldScene } from '../../../../../types/worldScene';
import { stepsLeftInTheLeeArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'The wind reveals the master’s footwork',
  { roles: ['traveller', 'elder', 'mirror'], equipment: 'traveller', echoes: { mirror: 'elder' } },
  stepsLeftInTheLeeArt,
);
const opening = [
  play.beat(2.4, {
    traveller: act.walk(-0.17, 0.015),
    elder: act.walk(0.17, 0.015),
    mirror: act.idle(0, 0),
  }),
  play.beat(2.4, {
    traveller: act.gather(-0.074, 0.024),
    elder: act.kneel(0.074, -0.024),
    mirror: act.idle(0, 0),
  }),
  play.beat(2.5, {
    traveller: act.walk(-0.034, 0.009),
    elder: act.cast(0.074, -0.024),
    mirror: act.walk(0.035, -0.011),
  }),
];
const closing = [
  play.beat(2.6, {
    traveller: act.bow(-0.034, 0.009),
    elder: act.gather(0.074, -0.024),
    mirror: act.bow(0.035, -0.011),
  }),
  play.beat(2.4, {
    traveller: act.lift(-0.034, 0.009),
    elder: act.handoff(0.074, -0.024),
    mirror: act.idle(0, 0),
  }),
  play.beat(2.5, {
    traveller: act.walk(-0.17, 0.015),
    elder: act.walk(0.17, 0.015),
    mirror: act.idle(0, 0),
  }),
];

export const stepsLeftInTheLeeScene: WorldScene = {
  id: 'cultivation-steps-left-in-the-lee',
  inputs: {
    site: play.site,
    participants: { traveller: resident, elder: resident },
    features: {
      landmark: (feature) =>
        ['windstone'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.seeker, callings.sword], 2),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(
            2.1,
            {
              traveller: act.strike(-0.074, 0.024),
              elder: act.guard(0.074, -0.024),
              mirror: act.hit(0.035, -0.011),
            },
            { kind: 'slash', from: 'traveller', to: 'mirror' },
          ),
          play.beat(2.5, {
            traveller: act.circle(-0.17, 0.015),
            elder: act.cast(0.074, -0.024),
            mirror: act.circle(0.035, -0.011),
          }),
          play.beat(
            2.6,
            {
              traveller: act.guard(-0.074, 0.024),
              elder: act.walk(0.17, 0.015),
              mirror: act.strike(0.035, -0.011),
            },
            { kind: 'slash', from: 'mirror', to: 'traveller' },
          ),
          play.beat(
            2.5,
            {
              traveller: act.strike(-0.034, 0.009),
              elder: act.guard(0.074, -0.024),
              mirror: act.hit(0.035, -0.011),
            },
            { kind: 'slash', from: 'traveller', to: 'mirror' },
          ),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(
            2.1,
            {
              traveller: act.guard(-0.074, 0.024),
              elder: act.cast(0.074, -0.024),
              mirror: act.hit(0.035, -0.011),
            },
            { kind: 'burst', from: 'elder', to: 'mirror' },
          ),
          play.beat(2.5, {
            traveller: act.circle(-0.074, 0.024),
            elder: act.walk(0.17, 0.015),
            mirror: act.circle(0.035, -0.011),
          }),
          play.beat(
            2.6,
            {
              traveller: act.hit(-0.17, 0.015),
              elder: act.guard(0.074, -0.024),
              mirror: act.strike(0.035, -0.011),
            },
            { kind: 'slash', from: 'mirror', to: 'traveller' },
          ),
          play.beat(
            2.5,
            {
              traveller: act.cast(-0.074, 0.024),
              elder: act.guard(0.074, -0.024),
              mirror: act.hit(0.035, -0.011),
            },
            { kind: 'burst', from: 'traveller', to: 'mirror' },
          ),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(
            2.1,
            {
              traveller: act.hit(-0.17, 0.015),
              elder: act.guard(0.074, -0.024),
              mirror: act.strike(0.035, -0.011),
            },
            { kind: 'slash', from: 'mirror', to: 'traveller' },
          ),
          play.beat(2.5, {
            traveller: act.fly(-0.074, 0.024),
            elder: act.pull(0.074, -0.024),
            mirror: act.circle(0.035, -0.011),
          }),
          play.beat(
            2.6,
            {
              traveller: act.land(-0.034, 0.009),
              elder: act.cast(0.074, -0.024),
              mirror: act.hit(0.035, -0.011),
            },
            { kind: 'burst', from: 'elder', to: 'mirror' },
          ),
          play.beat(
            2.5,
            {
              traveller: act.guard(-0.034, 0.009),
              elder: act.cast(0.074, -0.024),
              mirror: act.hit(0.035, -0.011),
            },
            { kind: 'burst', from: 'traveller', to: 'mirror' },
          ),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('The wind reveals the master’s footwork'),
  ],
};

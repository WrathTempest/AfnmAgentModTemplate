import type { WorldScene } from '../../../../../types/worldScene';
import { accordJudgeArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'The court challenges a false oath',
  { roles: ['sage', 'rider', 'elder'], equipment: 'sage', summons: ['elder'] },
  accordJudgeArt,
);
const opening = [
  play.beat(2.5, {
    sage: act.walk(-0.17, 0.015),
    rider: act.walk(0.17, 0.015),
    elder: act.idle(0, -0.16),
  }),
  play.beat(2.6, {
    sage: act.kneel(-0.074, 0.024),
    rider: act.lift(0.074, -0.024),
    elder: act.idle(0, -0.16),
  }),
  play.beat(2.5, {
    sage: act.cast(-0.074, 0.024),
    rider: act.bow(0.074, -0.024),
    elder: act.guard(0, -0.16),
  }),
];
const closing = [
  play.beat(2.4, {
    sage: act.walk(-0.17, 0.015),
    rider: act.walk(0.17, 0.015),
    elder: act.idle(0, -0.16),
  }),
];

export const accordJudgeScene: WorldScene = {
  id: 'cultivation-accord-judge',
  inputs: {
    gathering: { range: 10 },
    site: play.site,
    participants: { sage: resident, rider: resident },
    location: (location) => ['ruinCourt'].some((tag) => location.tags.has(tag)),
    weight: encounterWeight([callings.outlaw, callings.warden, callings.scribe], 2),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(
            1.9,
            {
              sage: act.hit(-0.17, 0.015),
              rider: act.guard(0.074, -0.024),
              elder: act.strike(-0.034, 0.009),
            },
            { kind: 'slash', from: 'elder', to: 'sage' },
          ),
          play.beat(
            2.5,
            {
              sage: act.guard(-0.074, 0.024),
              rider: act.hit(0.17, 0.015),
              elder: act.cast(0, -0.16),
            },
            { kind: 'burst', from: 'elder', to: 'rider' },
          ),
          play.beat(2.6, {
            sage: act.walk(-0.15, -0.14),
            rider: act.gather(0.074, -0.024),
            elder: act.circle(0, -0.16),
          }),
          play.beat(
            2.3,
            {
              sage: act.cast(-0.034, 0.009),
              rider: act.guard(0.074, -0.024),
              elder: act.hit(0.035, -0.011),
            },
            { kind: 'burst', from: 'sage', to: 'elder' },
          ),
          play.beat(2.8, {
            sage: act.bow(-0.034, 0.009),
            rider: act.cast(0.074, -0.024),
            elder: act.guard(0, -0.16),
          }),
          play.beat(2.5, {
            sage: act.lift(-0.074, 0.024),
            rider: act.bow(0.074, -0.024),
            elder: act.idle(0, -0.16),
          }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(
            1.9,
            {
              sage: act.guard(-0.074, 0.024),
              rider: act.hit(0.17, 0.015),
              elder: act.strike(0.074, -0.024),
            },
            { kind: 'slash', from: 'elder', to: 'rider' },
          ),
          play.beat(
            2.5,
            {
              sage: act.cast(-0.074, 0.024),
              rider: act.guard(0.074, -0.024),
              elder: act.hit(0.035, -0.011),
            },
            { kind: 'burst', from: 'sage', to: 'elder' },
          ),
          play.beat(2.6, {
            sage: act.walk(-0.15, -0.14),
            rider: act.gather(0.074, -0.024),
            elder: act.circle(0, -0.16),
          }),
          play.beat(
            2.3,
            {
              sage: act.guard(-0.034, 0.009),
              rider: act.cast(0.074, -0.024),
              elder: act.hit(0.035, -0.011),
            },
            { kind: 'burst', from: 'rider', to: 'elder' },
          ),
          play.beat(2.8, {
            sage: act.bow(-0.034, 0.009),
            rider: act.cast(0.074, -0.024),
            elder: act.guard(0, -0.16),
          }),
          play.beat(2.5, {
            sage: act.bow(-0.074, 0.024),
            rider: act.lift(0.074, -0.024),
            elder: act.idle(0, -0.16),
          }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(
            1.9,
            {
              sage: act.hit(-0.17, 0.015),
              rider: act.cast(0.074, -0.024),
              elder: act.guard(0, -0.16),
            },
            { kind: 'burst', from: 'rider', to: 'elder' },
          ),
          play.beat(
            2.5,
            {
              sage: act.walk(-0.074, 0.024),
              rider: act.hit(0.17, 0.015),
              elder: act.strike(0.074, -0.024),
            },
            { kind: 'slash', from: 'elder', to: 'rider' },
          ),
          play.beat(2.6, {
            sage: act.kneel(-0.074, 0.024),
            rider: act.circle(0.17, 0.015),
            elder: act.guard(0, -0.16),
          }),
          play.beat(
            2.3,
            {
              sage: act.strike(-0.034, 0.009),
              rider: act.guard(0.074, -0.024),
              elder: act.hit(0.035, -0.011),
            },
            { kind: 'slash', from: 'sage', to: 'elder' },
          ),
          play.beat(2.8, {
            sage: act.bow(-0.034, 0.009),
            rider: act.cast(0.074, -0.024),
            elder: act.guard(0, -0.16),
          }),
          play.beat(2.5, {
            sage: act.lift(-0.074, 0.024),
            rider: act.bow(0.074, -0.024),
            elder: act.idle(0, -0.16),
          }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('The court challenges a false oath'),
  ],
};

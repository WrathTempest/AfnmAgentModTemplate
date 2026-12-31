import type { WorldScene } from '../../../../../types/worldScene';
import { westStolenReflectionArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'The reflection draws first',
  {
    roles: ['rider', 'sage', 'riderOther'],
    equipment: 'rider',
    looks: { riderOther: 'rider' },
    echoes: { riderOther: 'rider' },
  },
  westStolenReflectionArt,
);
const opening = [
  play.beat(2.8, {
    rider: act.walk(-0.15, 0.018),
    sage: act.lift(0.29, 0.06),
    riderOther: act.idle(0.063, 0.025),
  }),
  play.beat(2.7, {
    rider: act.guard(-0.15, 0.018),
    sage: act.kneel(0.29, 0.06),
    riderOther: act.idle(0.063, 0.025),
  }),
  play.beat(2.4, {
    rider: act.lift(-0.065, 0.007),
    sage: act.point(0.29, 0.06),
    riderOther: act.guard(0.063, 0.025),
  }),
  play.beat(
    2.8,
    {
      rider: act.hit(-0.15, 0.018),
      sage: act.brace(0.29, 0.06),
      riderOther: act.strike(-0.065, 0.007),
    },
    { kind: 'slash', from: 'riderOther', to: 'rider' },
  ),
];
const closing = [
  play.beat(3, {
    rider: act.gather(-0.065, 0.007),
    sage: act.pull(-0.15, 0.018),
    riderOther: act.hit(0.29, 0.06),
  }),
  play.beat(2.6, {
    rider: act.lift(-0.15, 0.018),
    sage: act.gather(0.29, 0.06),
    riderOther: act.idle(0.29, 0.06),
  }),
];

export const westStolenReflectionScene: WorldScene = {
  id: 'west-stolen-reflection',
  inputs: {
    site: play.site,
    participants: { rider: resident, sage: resident },
    features: {
      landmark: (feature) =>
        ['mirror', 'crystal'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.sword, callings.seeker, callings.outlaw], 1.35),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(
            2.5,
            {
              rider: act.guard(-0.15, 0.018),
              sage: act.guard(0.16, 0.032),
              riderOther: act.strike(-0.065, 0.007),
            },
            { kind: 'slash', from: 'riderOther', to: 'rider' },
          ),
          play.beat(3.3, {
            rider: act.walk(0, -0.28),
            sage: act.walk(-0.15, 0.018),
            riderOther: act.run(0.3, -0.23),
          }),
          play.beat(2.7, {
            rider: act.guard(-0.065, 0.007),
            sage: act.lift(-0.15, 0.018),
            riderOther: act.leap(0.063, 0.025),
          }),
          play.beat(
            2.7,
            {
              rider: act.strike(-0.065, 0.007),
              sage: act.cast(-0.15, 0.018),
              riderOther: act.hit(0.063, 0.025),
            },
            { kind: 'slash', from: 'rider', to: 'riderOther' },
          ),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(
            2.5,
            {
              rider: act.hit(-0.15, 0.018),
              sage: act.guard(0.16, 0.032),
              riderOther: act.strike(-0.065, 0.007),
            },
            { kind: 'slash', from: 'riderOther', to: 'rider' },
          ),
          play.beat(3.3, {
            rider: act.walk(0, -0.28),
            sage: act.walk(-0.15, 0.018),
            riderOther: act.run(0.3, -0.23),
          }),
          play.beat(2.7, {
            rider: act.guard(-0.065, 0.007),
            sage: act.lift(-0.15, 0.018),
            riderOther: act.leap(0.063, 0.025),
          }),
          play.beat(
            2.7,
            {
              rider: act.guard(-0.065, 0.007),
              sage: act.cast(-0.15, 0.018),
              riderOther: act.hit(0.063, 0.025),
            },
            { kind: 'burst', from: 'sage', to: 'riderOther' },
          ),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(
            2.5,
            {
              rider: act.leap(0, -0.28),
              sage: act.guard(0.16, 0.032),
              riderOther: act.strike(-0.065, 0.007),
            },
            { kind: 'slash', from: 'riderOther', to: 'rider' },
          ),
          play.beat(3.3, {
            rider: act.walk(0, -0.28),
            sage: act.walk(-0.15, 0.018),
            riderOther: act.run(0.3, -0.23),
          }),
          play.beat(2.7, {
            rider: act.guard(-0.065, 0.007),
            sage: act.lift(-0.15, 0.018),
            riderOther: act.leap(0.063, 0.025),
          }),
          play.beat(
            2.7,
            {
              rider: act.strike(-0.065, 0.007),
              sage: act.guard(-0.15, 0.018),
              riderOther: act.hit(0.063, 0.025),
            },
            { kind: 'slash', from: 'rider', to: 'riderOther' },
          ),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('The reflection draws first'),
  ],
};

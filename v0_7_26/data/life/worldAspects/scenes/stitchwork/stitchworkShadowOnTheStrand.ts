import type { WorldScene } from '../../../../../types/worldScene';
import { stitchworkShadowOnTheStrandArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'A thief races his own shadow across the thread',
  { roles: ['weaver', 'scout', 'mirror'], equipment: 'weaver', echoes: { mirror: 'scout' } },
  stitchworkShadowOnTheStrandArt,
);
const opening = [
  play.beat(2.5, {
    weaver: act.walk(-0.15, 0.018),
    scout: act.walk(0.16, 0.032),
    mirror: act.idle(0, 0),
  }),
  play.beat(2.6, {
    weaver: act.kneel(-0.065, 0.007),
    scout: act.search(0.063, 0.025),
    mirror: act.idle(0, 0),
  }),
  play.beat(2.4, {
    weaver: act.lift(-0.065, 0.007),
    scout: act.hit(0.29, 0.06),
    mirror: act.rise(0, 0),
  }),
];
const closing = [
  play.beat(2.55, {
    weaver: act.lift(-0.065, 0.007),
    scout: act.lift(0.063, 0.025),
    mirror: act.down(0, 0),
  }),
  play.beat(2.5, {
    weaver: act.gather(-0.15, 0.018),
    scout: act.kneel(0.16, 0.032),
    mirror: act.idle(0, 0),
  }),
  play.beat(2.8, {
    weaver: act.walk(-0.29, 0.05),
    scout: act.walk(0.29, 0.06),
    mirror: act.idle(0, 0),
  }),
];

export const stitchworkShadowOnTheStrandScene: WorldScene = {
  id: 'stitchwork-shadow-on-the-strand',
  inputs: {
    gathering: { range: 10 },
    site: play.site,
    participants: { weaver: resident, scout: resident },
    features: {
      landmark: (feature) =>
        ['slateShelf'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.outlaw, callings.seeker], 2),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(2.65, {
            weaver: act.pull(-0.065, 0.007),
            scout: act.run(0.29, 0.06),
            mirror: act.leap(0.063, 0.025),
          }),
          play.beat(
            2.5,
            {
              weaver: act.cast(-0.15, 0.018),
              scout: act.strike(0.16, 0.032),
              mirror: act.hit(0.29, 0.06),
            },
            { kind: 'slash', from: 'scout', to: 'mirror' },
          ),
          play.beat(2.65, {
            weaver: act.hit(-0.29, 0.05),
            scout: act.run(0.063, 0.025),
            mirror: act.leap(0.29, 0.06),
          }),
          play.beat(2.9, {
            weaver: act.pull(-0.065, 0.007),
            scout: act.gather(0.063, 0.025),
            mirror: act.yield(0, 0),
          }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(2.65, {
            weaver: act.brace(-0.15, 0.018),
            scout: act.hit(0.16, 0.032),
            mirror: act.strike(0.063, 0.025),
          }),
          play.beat(2.5, {
            weaver: act.pull(-0.065, 0.007),
            scout: act.guard(0.16, 0.032),
            mirror: act.leap(0.29, 0.06),
          }),
          play.beat(
            2.65,
            {
              weaver: act.guard(-0.15, 0.018),
              scout: act.strike(0.063, 0.025),
              mirror: act.hit(0.16, 0.032),
            },
            { kind: 'slash', from: 'scout', to: 'mirror' },
          ),
          play.beat(2.9, {
            weaver: act.kneel(-0.15, 0.018),
            scout: act.cast(0.063, 0.025),
            mirror: act.hit(0, 0),
          }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2.65, {
            weaver: act.cast(-0.065, 0.007),
            scout: act.leap(0.3, -0.23),
            mirror: act.run(0.29, 0.06),
          }),
          play.beat(2.5, {
            weaver: act.pull(-0.065, 0.007),
            scout: act.fly(0.063, 0.025),
            mirror: act.strike(0.29, 0.06),
          }),
          play.beat(2.65, {
            weaver: act.guard(-0.15, 0.018),
            scout: act.land(0.16, 0.032),
            mirror: act.run(0.063, 0.025),
          }),
          play.beat(2.9, {
            weaver: act.cast(-0.065, 0.007),
            scout: act.kneel(0.063, 0.025),
            mirror: act.bow(0, 0),
          }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('A thief races his own shadow across the thread'),
  ],
};

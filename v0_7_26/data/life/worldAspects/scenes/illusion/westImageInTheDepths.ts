import type { WorldScene } from '../../../../../types/worldScene';
import { westImageInTheDepthsArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'A disciple hauls their reflection out of the mirror',
  { roles: ['scout', 'weaver', 'mirror'], equipment: 'scout', echoes: { mirror: 'scout' } },
  westImageInTheDepthsArt,
);
const opening = [
  play.beat(2.8, {
    scout: act.walk(-0.15, 0.018),
    weaver: act.walk(0.16, 0.032),
    mirror: act.idle(0, 0),
  }),
  play.beat(2.7, {
    scout: act.kneel(-0.065, 0.007),
    weaver: act.lift(0.16, 0.032),
    mirror: act.idle(0, 0),
  }),
  play.beat(2.6, {
    scout: act.hit(-0.15, 0.018),
    weaver: act.point(0.16, 0.032),
    mirror: act.guard(0, 0),
  }),
  play.beat(2.8, {
    scout: act.leap(0.063, 0.025),
    weaver: act.pull(0.16, 0.032),
    mirror: act.hit(0, 0),
  }),
];
const closing = [
  play.beat(2.9, {
    scout: act.pull(-0.15, 0.018),
    weaver: act.lift(0.16, 0.032),
    mirror: act.leap(0.063, 0.025),
  }),
  play.beat(3, {
    scout: act.bow(-0.15, 0.018),
    weaver: act.cast(0.063, 0.025),
    mirror: act.handoff(-0.065, 0.007),
  }),
  play.beat(2.9, {
    scout: act.gather(-0.15, 0.018),
    weaver: act.guard(0.16, 0.032),
    mirror: act.bow(-0.065, 0.007),
  }),
  play.beat(2.6, {
    scout: act.walk(-0.15, 0.018),
    weaver: act.lift(0.16, 0.032),
    mirror: act.idle(0, 0),
  }),
];

export const westImageInTheDepthsScene: WorldScene = {
  id: 'west-image-in-the-depths',
  inputs: {
    site: play.site,
    participants: { scout: resident, weaver: resident },
    location: (location) => !location.tags.has('road'),
    features: {
      landmark: (feature) =>
        ['mirror'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.healer, callings.seeker], 1.35),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(2.7, {
            scout: act.pull(-0.065, 0.007),
            weaver: act.guard(0.29, 0.06),
            mirror: act.brace(0, 0),
          }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(2.7, {
            scout: act.guard(-0.15, 0.018),
            weaver: act.pull(0.16, 0.032),
            mirror: act.hit(0, 0),
          }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2.7, {
            scout: act.leap(-0.065, 0.007),
            weaver: act.cast(0.16, 0.032),
            mirror: act.strike(0, 0),
          }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('A disciple hauls their reflection out of the mirror'),
  ],
};

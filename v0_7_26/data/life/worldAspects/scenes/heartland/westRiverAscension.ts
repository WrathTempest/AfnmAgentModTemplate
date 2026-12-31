import type { WorldScene } from '../../../../../types/worldScene';
import { westRiverAscensionArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'A carp clears the dragon gate',
  {
    roles: ['invoker', 'sage', 'fish', 'riverSpirit'],
    equipment: 'invoker',
    looks: { riverSpirit: 'river-spirit' },
  },
  westRiverAscensionArt,
);
const opening = [
  play.beat(2.7, {
    invoker: act.kneel(0.29, 0.06),
    sage: act.walk(-0.015, 0.3),
    fish: act.idle(-0.15, 0.018),
    riverSpirit: act.idle(0, 0),
  }),
  play.beat(2.7, {
    invoker: act.lift(0.29, 0.06),
    sage: act.handoff(-0.015, 0.3),
    fish: act.walk(0, -0.28),
    riverSpirit: act.idle(0, 0),
  }),
  play.beat(2.7, {
    invoker: act.guard(0.29, 0.06),
    sage: act.point(-0.015, 0.3),
    fish: act.run(-0.15, 0.018),
    riverSpirit: act.idle(0, 0),
  }),
];
const closing = [
  play.beat(3.2, {
    invoker: act.walk(0.16, 0.032),
    sage: act.point(-0.015, 0.3),
    fish: act.idle(0, 0),
    riverSpirit: act.circle(0.3, -0.23),
  }),
  play.beat(3.1, {
    invoker: act.handoff(0.29, 0.06),
    sage: act.lift(-0.015, 0.3),
    fish: act.idle(0, 0),
    riverSpirit: act.walk(0.47, -0.055),
  }),
  play.beat(2.8, {
    invoker: act.gather(0.29, 0.06),
    sage: act.bow(-0.015, 0.3),
    fish: act.idle(0, 0),
    riverSpirit: act.walk(0.32, 0.23),
  }),
];

export const westRiverAscensionScene: WorldScene = {
  id: 'west-river-ascension',
  inputs: {
    shoreline: true,
    site: play.site,
    participants: { invoker: resident, sage: resident },
    features: {
      landmark: (feature) =>
        ['river', 'lake'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag) &&
        feature.tags.has('bank'),
    },
    weight: encounterWeight([callings.seeker, callings.healer], 2),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(2.6, {
            invoker: act.brace(0.29, 0.06),
            sage: act.guard(-0.015, 0.3),
            fish: act.leap(0, 0),
            riverSpirit: act.idle(0, 0),
          }),
          play.beat(2.7, {
            invoker: act.gather(0.29, 0.06),
            sage: act.pull(-0.015, 0.3),
            fish: act.run(-0.15, 0.018),
            riverSpirit: act.idle(0, 0),
          }),
          play.beat(2.6, {
            invoker: act.lift(0.29, 0.06),
            sage: act.lift(-0.015, 0.3),
            fish: act.leap(0, 0),
            riverSpirit: act.idle(0, 0),
          }),
          play.beat(3, {
            invoker: act.hit(0.29, 0.06),
            sage: act.brace(-0.015, 0.3),
            fish: act.idle(0, 0),
            riverSpirit: act.leap(0.16, 0.032),
          }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(2.6, {
            invoker: act.kneel(0.29, 0.06),
            sage: act.point(-0.015, 0.3),
            fish: act.leap(0.16, 0.032),
            riverSpirit: act.idle(0, 0),
          }),
          play.beat(2.7, {
            invoker: act.guard(0.29, 0.06),
            sage: act.pull(-0.015, 0.3),
            fish: act.run(0.063, 0.025),
            riverSpirit: act.idle(0, 0),
          }),
          play.beat(2.6, {
            invoker: act.lift(0.29, 0.06),
            sage: act.lift(-0.015, 0.3),
            fish: act.leap(0, 0),
            riverSpirit: act.idle(0, 0),
          }),
          play.beat(3, {
            invoker: act.guard(0.29, 0.06),
            sage: act.hit(-0.015, 0.3),
            fish: act.idle(0, 0),
            riverSpirit: act.leap(-0.065, 0.007),
          }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2.6, {
            invoker: act.lift(0.29, 0.06),
            sage: act.guard(-0.015, 0.3),
            fish: act.leap(-0.065, 0.007),
            riverSpirit: act.idle(0, 0),
          }),
          play.beat(2.7, {
            invoker: act.point(0.29, 0.06),
            sage: act.gather(-0.015, 0.3),
            fish: act.circle(-0.15, 0.018),
            riverSpirit: act.idle(0, 0),
          }),
          play.beat(2.6, {
            invoker: act.lift(0.29, 0.06),
            sage: act.lift(-0.015, 0.3),
            fish: act.leap(0, 0),
            riverSpirit: act.idle(0, 0),
          }),
          play.beat(3, {
            invoker: act.bow(0.29, 0.06),
            sage: act.kneel(-0.015, 0.3),
            fish: act.idle(0, 0),
            riverSpirit: act.leap(0.3, -0.23),
          }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('A carp clears the dragon gate'),
  ],
};

import type { WorldScene } from '../../../../../types/worldScene';
import { lensForASunkenCourtArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'A lens catches the court below the sky',
  { roles: ['sage', 'scout', 'calligrapher'], equipment: 'sage' },
  lensForASunkenCourtArt,
);
const opening = [
  play.beat(2.4, {
    sage: act.walk(-0.17, 0.015),
    scout: act.walk(0.17, 0.015),
    calligrapher: act.walk(-0.15, -0.14),
  }),
  play.beat(2.6, {
    sage: act.kneel(-0.074, 0.024),
    scout: act.lift(0.074, -0.024),
    calligrapher: act.gather(-0.15, -0.14),
  }),
  play.beat(2.6, {
    sage: act.cast(-0.074, 0.024),
    scout: act.fly(0.16, -0.14),
    calligrapher: act.brace(-0.15, -0.14),
  }),
];
const closing = [
  play.beat(2.4, {
    sage: act.bow(-0.074, 0.024),
    scout: act.gather(0.074, -0.024),
    calligrapher: act.lift(-0.034, 0.009),
  }),
  play.beat(2.4, {
    sage: act.walk(-0.17, 0.015),
    scout: act.walk(0.17, 0.015),
    calligrapher: act.walk(-0.15, -0.14),
  }),
];

export const lensForASunkenCourtScene: WorldScene = {
  id: 'cultivation-lens-for-a-sunken-court',
  inputs: {
    site: play.site,
    participants: { sage: resident, scout: resident, calligrapher: resident },
    features: {
      landmark: (feature) =>
        ['openSky'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.seeker, callings.scribe], 1),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(2.1, {
            sage: act.hit(-0.17, 0.015),
            scout: act.guard(0.074, -0.024),
            calligrapher: act.fly(0, -0.16),
          }),
          play.beat(2.6, {
            sage: act.cast(-0.074, 0.024),
            scout: act.fly(0.17, 0.015),
            calligrapher: act.pull(0.074, -0.024),
          }),
          play.beat(2.5, {
            sage: act.walk(-0.034, 0.009),
            scout: act.guard(0.17, 0.015),
            calligrapher: act.cast(0.074, -0.024),
          }),
          play.beat(2.6, {
            sage: act.gather(-0.034, 0.009),
            scout: act.land(0.17, 0.015),
            calligrapher: act.cast(0.074, -0.024),
          }),
          play.beat(2.5, {
            sage: act.lift(-0.074, 0.024),
            scout: act.handoff(0.074, -0.024),
            calligrapher: act.handoff(-0.034, 0.009),
          }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(2.1, {
            sage: act.guard(-0.074, 0.024),
            scout: act.hit(0.17, 0.015),
            calligrapher: act.fly(-0.15, -0.14),
          }),
          play.beat(2.6, {
            sage: act.cast(-0.074, 0.024),
            scout: act.fly(0.16, -0.14),
            calligrapher: act.brace(0.074, -0.024),
          }),
          play.beat(2.5, {
            sage: act.pull(-0.034, 0.009),
            scout: act.land(0.17, 0.015),
            calligrapher: act.cast(0.074, -0.024),
          }),
          play.beat(2.6, {
            sage: act.gather(-0.034, 0.009),
            scout: act.land(0.17, 0.015),
            calligrapher: act.cast(0.074, -0.024),
          }),
          play.beat(2.5, {
            sage: act.handoff(-0.074, 0.024),
            scout: act.lift(0.074, -0.024),
            calligrapher: act.gather(-0.034, 0.009),
          }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2.1, {
            sage: act.cast(-0.074, 0.024),
            scout: act.fly(0.074, -0.024),
            calligrapher: act.hit(-0.15, -0.14),
          }),
          play.beat(2.6, {
            sage: act.brace(-0.074, 0.024),
            scout: act.fly(0.17, 0.015),
            calligrapher: act.cast(-0.15, -0.14),
          }),
          play.beat(2.5, {
            sage: act.gather(-0.034, 0.009),
            scout: act.pull(0.17, 0.015),
            calligrapher: act.cast(0.074, -0.024),
          }),
          play.beat(2.6, {
            sage: act.gather(-0.034, 0.009),
            scout: act.land(0.17, 0.015),
            calligrapher: act.cast(0.074, -0.024),
          }),
          play.beat(2.5, {
            sage: act.lift(-0.074, 0.024),
            scout: act.gather(0.074, -0.024),
            calligrapher: act.handoff(-0.034, 0.009),
          }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('A lens catches the court below the sky'),
  ],
};

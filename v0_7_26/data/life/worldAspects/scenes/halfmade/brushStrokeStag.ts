import type { WorldScene } from '../../../../../types/worldScene';
import { brushStrokeStagArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'The stag that walked out of the ink',
  { roles: ['scribe', 'hunter', 'grazer'], equipment: 'scribe' },
  brushStrokeStagArt,
);
const opening = [
  play.beat(2.5, {
    scribe: act.walk(-0.074, 0.024),
    hunter: act.walk(0.16, -0.14),
    grazer: act.idle(0.21, -0.05),
  }),
  play.beat(2.5, {
    scribe: act.kneel(-0.034, 0.009),
    hunter: act.search(0.074, -0.024),
    grazer: act.idle(0.21, -0.05),
  }),
];
const closing = [
  play.beat(2.5, {
    scribe: act.gather(-0.074, 0.024),
    hunter: act.kneel(0.074, -0.024),
    grazer: act.idle(0.21, -0.05),
  }),
  play.beat(2.4, {
    scribe: act.walk(-0.17, 0.015),
    hunter: act.walk(0.16, -0.14),
    grazer: act.idle(0.21, -0.05),
  }),
];

export const brushStrokeStagScene: WorldScene = {
  id: 'cultivation-brush-stroke-stag',
  inputs: {
    site: play.site,
    participants: { scribe: resident, hunter: resident },
    location: (location) =>
      !location.tags.has('road') && ['plain'].some((tag) => location.tags.has(tag)),
    weight: encounterWeight([callings.scribe, callings.warden], 1),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(2.6, {
            scribe: act.cast(-0.034, 0.009),
            hunter: act.point(0.16, -0.14),
            grazer: act.guard(0.21, -0.05),
          }),
          play.beat(2, {
            scribe: act.hit(-0.17, 0.015),
            hunter: act.guard(0.074, -0.024),
            grazer: act.leap(0.035, -0.011),
          }),
          play.beat(2.5, {
            scribe: act.kneel(-0.074, 0.024),
            hunter: act.run(0.16, -0.14),
            grazer: act.run(0.17, 0.015),
          }),
          play.beat(2.4, {
            scribe: act.walk(-0.074, 0.024),
            hunter: act.lift(0.16, -0.14),
            grazer: act.walk(0.16, -0.14),
          }),
          play.beat(2.4, {
            scribe: act.cast(-0.034, 0.009),
            hunter: act.bow(0.074, -0.024),
            grazer: act.walk(0.035, -0.011),
          }),
          play.beat(2.5, {
            scribe: act.lift(-0.074, 0.024),
            hunter: act.guard(0.16, -0.14),
            grazer: act.walk(0.21, -0.05),
          }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(2.6, {
            scribe: act.gather(-0.034, 0.009),
            hunter: act.cast(0.074, -0.024),
            grazer: act.idle(0.21, -0.05),
          }),
          play.beat(2, {
            scribe: act.brace(-0.074, 0.024),
            hunter: act.hit(0.17, 0.015),
            grazer: act.leap(0.074, -0.024),
          }),
          play.beat(2.5, {
            scribe: act.pull(-0.074, 0.024),
            hunter: act.walk(0.16, -0.14),
            grazer: act.run(-0.15, -0.14),
          }),
          play.beat(2.4, {
            scribe: act.gather(-0.074, 0.024),
            hunter: act.circle(0.16, -0.14),
            grazer: act.walk(-0.17, 0.015),
          }),
          play.beat(2.4, {
            scribe: act.lift(-0.074, 0.024),
            hunter: act.kneel(0.074, -0.024),
            grazer: act.walk(-0.074, 0.024),
          }),
          play.beat(2.5, {
            scribe: act.bow(-0.074, 0.024),
            hunter: act.cast(0.074, -0.024),
            grazer: act.walk(0.21, -0.05),
          }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2.6, {
            scribe: act.kneel(-0.034, 0.009),
            hunter: act.cast(0.074, -0.024),
            grazer: act.idle(0.21, -0.05),
          }),
          play.beat(2, {
            scribe: act.hit(-0.17, 0.015),
            hunter: act.guard(0.074, -0.024),
            grazer: act.leap(-0.034, 0.009),
          }),
          play.beat(2.5, {
            scribe: act.run(-0.15, 0.13),
            hunter: act.brace(0.17, 0.015),
            grazer: act.run(-0.074, 0.024),
          }),
          play.beat(2.4, {
            scribe: act.kneel(-0.074, 0.024),
            hunter: act.cast(0.16, -0.14),
            grazer: act.walk(0.17, 0.015),
          }),
          play.beat(2.4, {
            scribe: act.pull(-0.074, 0.024),
            hunter: act.point(0.074, -0.024),
            grazer: act.walk(0.16, -0.14),
          }),
          play.beat(2.5, {
            scribe: act.lift(-0.074, 0.024),
            hunter: act.bow(0.074, -0.024),
            grazer: act.walk(0.21, -0.05),
          }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('The stag that walked out of the ink'),
  ],
};

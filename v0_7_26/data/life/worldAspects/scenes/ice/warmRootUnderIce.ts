import type { WorldScene } from '../../../../../types/worldScene';
import { warmRootUnderIceArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'A frozen meridian takes a second breath',
  { roles: ['traveller', 'sage', 'weaver'], equipment: 'traveller' },
  warmRootUnderIceArt,
);
const opening = [
  play.beat(2.4, {
    traveller: act.walk(-0.17, 0.015),
    sage: act.walk(0.17, 0.015),
    weaver: act.walk(-0.15, -0.14),
  }),
  play.beat(2.5, {
    traveller: act.meditate(-0.074, 0.024),
    sage: act.kneel(0.074, -0.024),
    weaver: act.gather(-0.15, -0.14),
  }),
  play.beat(2.6, {
    traveller: act.down(-0.074, 0.024),
    sage: act.cast(0.074, -0.024),
    weaver: act.guard(-0.15, -0.14),
  }),
];
const closing = [
  play.beat(2.5, {
    traveller: act.bow(-0.074, 0.024),
    sage: act.gather(0.074, -0.024),
    weaver: act.handoff(-0.034, 0.009),
  }),
  play.beat(2.4, {
    traveller: act.walk(-0.17, 0.015),
    sage: act.walk(0.17, 0.015),
    weaver: act.walk(-0.15, -0.14),
  }),
];

export const warmRootUnderIceScene: WorldScene = {
  id: 'cultivation-warm-root-under-ice',
  inputs: {
    site: play.site,
    participants: { traveller: resident, sage: resident, weaver: resident },
    location: (location) =>
      !location.tags.has('road') && ['blueIce'].some((tag) => location.tags.has(tag)),
    weight: encounterWeight([callings.healer, callings.scribe], 1),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(2.1, {
            traveller: act.down(-0.074, 0.024),
            sage: act.hit(0.17, 0.015),
            weaver: act.brace(-0.034, 0.009),
          }),
          play.beat(2.6, {
            traveller: act.kneel(-0.074, 0.024),
            sage: act.walk(0.074, -0.024),
            weaver: act.cast(-0.034, 0.009),
          }),
          play.beat(2.5, {
            traveller: act.brace(-0.074, 0.024),
            sage: act.cast(0.074, -0.024),
            weaver: act.pull(-0.034, 0.009),
          }),
          play.beat(2.6, {
            traveller: act.lift(-0.074, 0.024),
            sage: act.guard(0.074, -0.024),
            weaver: act.cast(-0.034, 0.009),
          }),
          play.beat(2.6, {
            traveller: act.gather(-0.074, 0.024),
            sage: act.handoff(0.074, -0.024),
            weaver: act.lift(-0.034, 0.009),
          }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(2.1, {
            traveller: act.down(-0.074, 0.024),
            sage: act.cast(0.074, -0.024),
            weaver: act.hit(-0.034, 0.009),
          }),
          play.beat(2.6, {
            traveller: act.search(-0.074, 0.024),
            sage: act.gather(0.074, -0.024),
            weaver: act.cast(-0.034, 0.009),
          }),
          play.beat(2.5, {
            traveller: act.kneel(-0.074, 0.024),
            sage: act.guard(0.074, -0.024),
            weaver: act.pull(-0.034, 0.009),
          }),
          play.beat(2.6, {
            traveller: act.lift(-0.074, 0.024),
            sage: act.guard(0.074, -0.024),
            weaver: act.cast(-0.034, 0.009),
          }),
          play.beat(2.6, {
            traveller: act.handoff(-0.074, 0.024),
            sage: act.lift(0.074, -0.024),
            weaver: act.gather(-0.034, 0.009),
          }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2.1, {
            traveller: act.down(-0.074, 0.024),
            sage: act.guard(0.074, -0.024),
            weaver: act.hit(-0.15, -0.14),
          }),
          play.beat(2.6, {
            traveller: act.kneel(-0.074, 0.024),
            sage: act.cast(0.074, -0.024),
            weaver: act.pull(-0.034, 0.009),
          }),
          play.beat(2.5, {
            traveller: act.hit(-0.074, 0.024),
            sage: act.guard(0.074, -0.024),
            weaver: act.cast(-0.034, 0.009),
          }),
          play.beat(2.6, {
            traveller: act.lift(-0.074, 0.024),
            sage: act.guard(0.074, -0.024),
            weaver: act.cast(-0.034, 0.009),
          }),
          play.beat(2.6, {
            traveller: act.lift(-0.074, 0.024),
            sage: act.gather(0.074, -0.024),
            weaver: act.handoff(-0.034, 0.009),
          }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('A frozen meridian takes a second breath'),
  ],
};

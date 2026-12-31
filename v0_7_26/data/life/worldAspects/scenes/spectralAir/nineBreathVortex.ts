import type { WorldScene } from '../../../../../types/worldScene';
import { nineBreathVortexArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'A wind-well breakthrough',
  { roles: ['invoker', 'sage', 'scout'], equipment: 'invoker' },
  nineBreathVortexArt,
);

export const nineBreathVortexScene: WorldScene = {
  id: 'cultivation-nine-breath-vortex',
  inputs: {
    site: play.site,
    participants: { invoker: resident, sage: resident, scout: resident },
    features: {
      landmark: (feature) =>
        ['windWell'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.seeker, callings.healer], 2),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          play.beat(2.3, {
            invoker: act.walk(0, 0),
            sage: act.walk(-0.15, -0.14),
            scout: act.walk(0.15, 0.15),
          }),
          play.beat(2.3, {
            invoker: act.meditate(0, 0),
            sage: act.kneel(-0.074, 0.024),
            scout: act.gather(0.074, -0.024),
          }),
          play.beat(2.1, {
            invoker: act.cast(0, 0),
            sage: act.walk(-0.17, 0.015),
            scout: act.circle(0.17, 0.015),
          }),
          play.beat(1.8, {
            invoker: act.hit(-0.15, 0.13),
            sage: act.brace(-0.074, 0.024),
            scout: act.cast(0.074, -0.024),
          }),
          play.beat(
            1.55,
            {
              invoker: act.cast(-0.15, 0.13),
              sage: act.hit(-0.17, 0.015),
              scout: act.guard(0.074, -0.024),
            },
            { kind: 'burst', from: 'invoker', to: 'sage' },
          ),
          play.beat(2.2, {
            invoker: act.kneel(0, 0),
            sage: act.walk(-0.15, -0.14),
            scout: act.pull(0.074, -0.024),
          }),
          play.beat(2.1, {
            invoker: act.meditate(0, 0),
            sage: act.cast(-0.074, 0.024),
            scout: act.walk(0.16, -0.14),
          }),
          play.beat(1.65, {
            invoker: act.fly(0, -0.16),
            sage: act.guard(-0.074, 0.024),
            scout: act.cast(0.16, -0.14),
          }),
          play.beat(2.4, {
            invoker: act.circle(0, 0),
            sage: act.gather(-0.074, 0.024),
            scout: act.point(0.16, -0.14),
          }),
          play.beat(2.5, {
            invoker: act.land(0, 0),
            sage: act.handoff(-0.034, 0.009),
            scout: act.lift(0.074, -0.024),
          }),
          play.beat(2.3, {
            invoker: act.walk(-0.17, 0.015),
            sage: act.walk(-0.15, -0.14),
            scout: act.walk(0.17, 0.015),
          }),
        ]),
      ],
      [
        play.alternative([
          play.beat(2.3, {
            invoker: act.walk(0, 0),
            sage: act.walk(-0.15, -0.14),
            scout: act.walk(0.15, 0.15),
          }),
          play.beat(2.1, {
            invoker: act.meditate(0, 0),
            sage: act.kneel(-0.074, 0.024),
            scout: act.gather(0.074, -0.024),
          }),
          play.beat(2.2, {
            invoker: act.cast(0, 0),
            sage: act.walk(-0.17, 0.015),
            scout: act.circle(0.17, 0.015),
          }),
          play.beat(
            1.6,
            {
              invoker: act.hit(-0.15, 0.13),
              sage: act.cast(-0.074, 0.024),
              scout: act.guard(0.074, -0.024),
            },
            { kind: 'burst', from: 'sage', to: 'invoker' },
          ),
          play.beat(2.1, {
            invoker: act.kneel(-0.15, 0.13),
            sage: act.guard(-0.074, 0.024),
            scout: act.gather(0.17, 0.015),
          }),
          play.beat(2, {
            invoker: act.walk(0, 0),
            sage: act.handoff(-0.074, 0.024),
            scout: act.walk(0.16, -0.14),
          }),
          play.beat(2, {
            invoker: act.meditate(0, 0),
            sage: act.cast(-0.074, 0.024),
            scout: act.pull(0.16, -0.14),
          }),
          play.beat(
            1.65,
            { invoker: act.lift(0, 0), sage: act.hit(-0.15, -0.14), scout: act.cast(0.16, -0.14) },
            { kind: 'burst', from: 'scout', to: 'sage' },
          ),
          play.beat(2.4, {
            invoker: act.cast(-0.034, 0.009),
            sage: act.kneel(-0.15, -0.14),
            scout: act.walk(0.074, -0.024),
          }),
          play.beat(2.3, {
            invoker: act.kneel(0, 0),
            sage: act.lift(-0.074, 0.024),
            scout: act.handoff(0.074, -0.024),
          }),
          play.beat(2.3, {
            invoker: act.walk(-0.17, 0.015),
            sage: act.walk(-0.15, -0.14),
            scout: act.walk(0.17, 0.015),
          }),
        ]),
      ],
      [
        play.finale([
          play.beat(2.2, {
            invoker: act.walk(0, 0),
            sage: act.walk(-0.15, -0.14),
            scout: act.walk(0.15, 0.15),
          }),
          play.beat(2.2, {
            invoker: act.meditate(0, 0),
            sage: act.gather(-0.074, 0.024),
            scout: act.kneel(0.074, -0.024),
          }),
          play.beat(2.2, {
            invoker: act.cast(0, 0),
            sage: act.guard(-0.074, 0.024),
            scout: act.walk(0.16, -0.14),
          }),
          play.beat(1.65, {
            invoker: act.fly(0, -0.16),
            sage: act.hit(-0.17, 0.015),
            scout: act.brace(0.16, -0.14),
          }),
          play.beat(
            1.6,
            {
              invoker: act.cast(0, -0.16),
              sage: act.guard(-0.074, 0.024),
              scout: act.hit(0.16, -0.14),
            },
            { kind: 'burst', from: 'invoker', to: 'scout' },
          ),
          play.beat(2.1, {
            invoker: act.land(0, 0),
            sage: act.pull(-0.074, 0.024),
            scout: act.kneel(0.16, -0.14),
          }),
          play.beat(2.2, {
            invoker: act.meditate(0, 0),
            sage: act.cast(-0.074, 0.024),
            scout: act.gather(0.074, -0.024),
          }),
          play.beat(1.75, {
            invoker: act.cast(0, 0),
            sage: act.brace(-0.074, 0.024),
            scout: act.fly(0.16, -0.14),
          }),
          play.beat(2.2, {
            invoker: act.fly(0, -0.16),
            sage: act.point(-0.074, 0.024),
            scout: act.fly(0.17, 0.015),
          }),
          play.beat(2.4, {
            invoker: act.land(0, 0),
            sage: act.kneel(-0.074, 0.024),
            scout: act.land(0.074, -0.024),
          }),
          play.beat(2.2, {
            invoker: act.walk(-0.17, 0.015),
            sage: act.walk(-0.15, -0.14),
            scout: act.walk(0.17, 0.015),
          }),
        ]),
      ],
    ),
    rememberEncounter('A wind-well breakthrough'),
  ],
};

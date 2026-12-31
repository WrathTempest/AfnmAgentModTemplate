import type { WorldScene } from '../../../../../types/worldScene';
import { quenchTheFireMeridianArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'Opening the meridian at a lava spring',
  { roles: ['invoker', 'sage'], equipment: 'invoker' },
  quenchTheFireMeridianArt,
);
const opening = [
  play.beat(2.5, { invoker: act.walk(-0.074, 0.024), sage: act.walk(0.16, -0.14) }),
  play.beat(2.5, { invoker: act.meditate(-0.034, 0.009), sage: act.kneel(0.074, -0.024) }),
];
const closing = [
  play.beat(2.5, { invoker: act.land(-0.074, 0.024), sage: act.gather(0.074, -0.024) }),
  play.beat(2.4, { invoker: act.walk(-0.17, 0.015), sage: act.walk(0.16, -0.14) }),
];

export const quenchTheFireMeridianScene: WorldScene = {
  id: 'cultivation-quench-the-fire-meridian',
  inputs: {
    site: play.site,
    participants: { invoker: resident, sage: resident },
    features: {
      landmark: (feature) =>
        ['fireLake'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.healer, callings.seeker], 1),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(2.6, { invoker: act.meditate(-0.034, 0.009), sage: act.gather(0.074, -0.024) }),
          play.beat(2, { invoker: act.hit(-0.15, 0.13), sage: act.cast(0.074, -0.024) }),
          play.beat(2.5, { invoker: act.kneel(-0.15, 0.13), sage: act.lift(0.074, -0.024) }),
          play.beat(2.4, { invoker: act.drink(-0.074, 0.024), sage: act.guard(0.074, -0.024) }),
          play.beat(2.4, { invoker: act.meditate(-0.034, 0.009), sage: act.cast(0.16, -0.14) }),
          play.beat(2.5, { invoker: act.fly(-0.034, 0.009), sage: act.lift(0.074, -0.024) }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(2.6, {
            invoker: act.meditate(-0.034, 0.009),
            sage: act.handoff(0.074, -0.024),
          }),
          play.beat(2, { invoker: act.brace(-0.074, 0.024), sage: act.hit(0.16, -0.14) }),
          play.beat(2.5, { invoker: act.guard(-0.074, 0.024), sage: act.kneel(0.16, -0.14) }),
          play.beat(2.4, { invoker: act.cast(-0.034, 0.009), sage: act.pull(0.074, -0.024) }),
          play.beat(2.4, { invoker: act.meditate(-0.034, 0.009), sage: act.lift(0.074, -0.024) }),
          play.beat(2.5, { invoker: act.bow(-0.074, 0.024), sage: act.drink(0.074, -0.024) }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2.6, { invoker: act.meditate(-0.034, 0.009), sage: act.gather(0.074, -0.024) }),
          play.beat(2, { invoker: act.down(-0.15, 0.13), sage: act.guard(0.074, -0.024) }),
          play.beat(2.5, { invoker: act.kneel(-0.15, 0.13), sage: act.drink(0.074, -0.024) }),
          play.beat(2.4, { invoker: act.pull(-0.074, 0.024), sage: act.cast(0.074, -0.024) }),
          play.beat(2.4, { invoker: act.meditate(-0.034, 0.009), sage: act.kneel(0.074, -0.024) }),
          play.beat(2.5, { invoker: act.fly(-0.074, 0.024), sage: act.brace(0.074, -0.024) }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('Opening the meridian at a lava spring'),
  ],
};

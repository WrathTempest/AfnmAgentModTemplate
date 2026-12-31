import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { lightningSprite } from '../../../../vfx/sprites/lightning';
import { stormburstSprite } from '../../../../vfx/sprites/stormburst';
import { supportQiSprite } from '../../../../vfx/sprites/support-qi';
import * as callings from '../shared/callings';
import { equipment } from '../shared/equipment';
import { arc, ease, peak, smoothStep, windowed } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, include, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { complete, traveller } from '../shared/traveller';

export const vialScene: WorldScene = {
  id: 'sky-vial',
  inputs: traveller([callings.healer, callings.smith, callings.seeker], signs.medicine),
  steps: [
    {
      kind: 'animation',
      activity: 'Collecting dew from a thundercloud',
      duration: 8.1,
      reach: 3.6,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.medicine(person);
        const place = smoothStep(0.31, 1.59);
        const shock = peak(3.23, 3.71, 4.37);
        const keep = smoothStep(6.09, 7.67);
        const x = (t: number) => 0.77 + 1.24 * (place(t) - keep(t));
        return [
          actor({
            pose: (t) => (shock(t) > 0.39 ? 'hit' : supportPose(t, 0.24, 7.69)),
            x: (t) => 0.68 * (arc(place(t)) + arc(keep(t))) - 0.54 * shock(t),
            y: 0,
            lift: (t) => 0.53 * shock(t),
            lean: (t) => -0.26 * shock(t),
            crouch: (t) => 0.41 * arc(keep(t)),
          }),
          { kind: 'shadow', x, y: 0, width: 1.79, opacity: (t) => 0.42 * (place(t) - keep(t)) },
          {
            kind: 'sprite',
            image: equipment.vial(person),
            x,
            y: (t) => -1.46 + 0.66 * (place(t) - keep(t)),
            width: 1.16,
            rotation: (t) => -0.16 * shock(t),
            opacity: windowed(0.13, 7.99),
          },
          {
            kind: 'sprite',
            image: props.smoke,
            x: 2.01,
            y: -4.95,
            width: 3.88,
            rotation: 0.11,
            opacity: windowed(0.68, 5.55, 1.13),
          },
          effect(stormburstSprite, { start: 1.11, duration: 2.89, x: 2.01, y: -4.84, width: 4.39 }),
          effect(lightningSprite, { start: 2.84, duration: 1.43, x: 2.01, y: -3.34, width: 4.62 }),
          ...[0, 1, 2, 3].map((i): WorldSceneTrack => {
            const u = (t: number) => ease(t - i * 0.31, 3.58, 5.14);
            return {
              kind: 'sprite',
              image: props.dew,
              x: (t) => 2.01 + 0.81 * Math.sin(i * 3.79) * (1 - u(t)),
              y: (t) => -4.62 + 3.27 * u(t) * u(t),
              width: 0.65,
              opacity: (t) => arc(u(t)),
            };
          }),
          ...include(
            resonant,
            effect(supportQiSprite, {
              start: 5.11,
              duration: 1.76,
              x: 2.01,
              y: -1.53,
              width: 3.83,
            }),
          ),
        ];
      },
    },
    complete(outcomes.dew, 'Bottled thundercloud dew'),
  ],
};

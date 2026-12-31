import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { monsoonGeyser } from '../../../../vfx/materials/monsoon-geyser';
import { stormburstSprite } from '../../../../vfx/sprites/stormburst';
import * as callings from '../shared/callings';
import { arc, ease, mix, smoothStep } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, include, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { complete, traveller } from '../shared/traveller';

export const reversedRainScene: WorldScene = {
  id: 'sunderedSky-reversed-rain',
  inputs: traveller([callings.seeker, callings.healer, callings.courier], signs.pearl),
  steps: [
    {
      kind: 'animation',
      activity: 'Catching rain that falls into the sky',
      duration: 7.36,
      reach: 3.9,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.pearl(person);
        const raise = smoothStep(0.41, 1.95);
        const pour = smoothStep(4.22, 5.11);
        const lower = smoothStep(5.18, 6.58);
        const x = (t: number) => 1.73 - 1.01 * lower(t);
        const y = (t: number) => -1.45 - 2.88 * raise(t) + 2.89 * lower(t);
        return [
          actor({
            pose: (t) => supportPose(t, 0.3, 6.61),
            x: (t) => -0.28 * raise(t) * (1 - lower(t)),
            y: 0,
            lift: (t) => 0.78 * arc(pour(t)),
            lean: (t) => -0.24 * (raise(t) - lower(t)),
          }),
          { kind: 'shadow', x: 1.73, y: 0, width: 2.86, opacity: (t) => 0.29 * (1 - lower(t)) },
          {
            kind: 'sprite',
            image: props.bowl,
            x,
            y,
            width: 2.51,
            rotation: (t) => Math.PI * (raise(t) + pour(t)),
            opacity: (t) => 1 - lower(t),
            depth: 0.14,
          },
          ...[0, 1, 2, 3, 4, 5, 6].map((i): WorldSceneTrack => {
            const u = smoothStep(0.76 + i * 0.43, 2.02 + i * 0.43);
            const dripX = (t: number) => 1.73 + Math.sin(i * 2.47) * (1.66 - 1.18 * u(t));
            return {
              kind: 'sprite',
              image: props.dew,
              x: dripX,
              y: (t) => mix(-0.41, -4.09, u(t)),
              width: (t) => 0.72 * arc(u(t)),
              rotation: Math.PI,
            };
          }),
          {
            kind: 'sprite',
            image: props.pearl,
            x,
            y: (t) => y(t) + 0.22 - 0.71 * arc(pour(t)),
            width: (t) => 1.26 * ease(t, 3.79, 4.85),
            rotation: (t) => t,
            depth: 0.2,
          },
          effect(stormburstSprite, { start: 3.57, duration: 1.91, x: 1.74, y: -4.13, width: 4.26 }),
          ...include(
            resonant,
            effect(monsoonGeyser, {
              start: 1.72,
              duration: 1.87,
              x: 1.66,
              y: -1.49,
              width: 3.26,
              opacity: 0.79,
              depth: -0.2,
            }),
          ),
        ];
      },
    },
    complete(outcomes.pearl, 'Condensed upward rain into a pearl', 'sunderedSky-axis'),
  ],
};

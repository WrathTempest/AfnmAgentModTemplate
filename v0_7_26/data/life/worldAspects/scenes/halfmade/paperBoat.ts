import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { monsoonGeyser } from '../../../../vfx/materials/monsoon-geyser';
import { windSprite } from '../../../../vfx/sprites/wind';
import * as callings from '../shared/callings';
import { arc, ease, envelope, smoothStep, windowed } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, include, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { complete, traveller } from '../shared/traveller';

export const paperBoatScene: WorldScene = {
  id: 'halfmade-paper-boat',
  inputs: traveller([callings.courier, callings.seeker, callings.outlaw], signs.parcel),
  steps: [
    {
      kind: 'animation',
      activity: 'Sailing a boat folded from a chart',
      duration: 7.49,
      reach: 4,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.parcel(person);
        const fold = smoothStep(0.74, 2.11);
        const sail = envelope(2.06, 3.41, 5.26, 6.8);
        const drift = envelope(2.75, 4.86, 4.91, 6.42);
        const x = (t: number) => 2.13 * drift(t);
        const bob = (t: number) => 0.17 * Math.sin(t * 5) * sail(t);
        const jump = (t: number) => arc(ease(t, 2.11, 3.09)) + arc(ease(t, 5.63, 6.69));
        const leap = smoothStep(3.18, 4.83);
        return [
          actor({
            pose: (t) => (jump(t) > 0.5 ? 'offensive' : supportPose(t, 0.24, 6.69)),
            x,
            y: 0,
            lift: (t) => 1.22 * jump(t) + 0.61 * sail(t) + bob(t),
            lean: (t) => 0.16 * Math.sin(t * 4) * sail(t),
            facing: (t) => (t > 4.61 && t < 6.46 ? 'backward' : 'forward'),
          }),
          {
            kind: 'sprite',
            image: props.paper,
            x: 0.79,
            y: (t) => -1.46 + 0.75 * fold(t),
            width: (t) => 1.97 - 1.31 * fold(t),
            rotation: (t) => Math.PI * fold(t),
            opacity: (t) => 1 - fold(t),
          },
          ...[0, 1, 2].map((i): WorldSceneTrack => {
            return {
              kind: 'sprite',
              image: props.openPool,
              x: i * 1.09,
              y: -0.21,
              width: (t) => 1.46 * sail(t),
              rotation: (t) => -t,
              opacity: 0.85,
              depth: -0.2,
            };
          }),
          {
            kind: 'sprite',
            image: props.skiff,
            x: (t) => x(t) + 0.51 * (1 - sail(t)),
            y: (t) => -0.48 - bob(t),
            width: 3.61,
            rotation: (t) => 0.11 * Math.sin(t * 5) * sail(t),
            opacity: (t) => fold(t) - ease(t, 5.86, 6.82),
            depth: 0.21,
          },
          effect(monsoonGeyser, {
            start: 2.01,
            duration: 1.62,
            x: 0.77,
            y: -0.81,
            width: 2.87,
            opacity: 0.76,
            depth: -0.06,
          }),
          effect(windSprite, {
            start: 3.62,
            duration: 2.24,
            x: (t) => x(t) - 1.16,
            y: -0.48,
            width: 3.64,
            facing: 'backward',
          }),
          ...include(
            resonant,
            {
              kind: 'figure',
              image: props.fish,
              x: (t) => 0.84 + leap(t) * 2.84,
              y: -0.14,
              height: 1.53,
              opacity: windowed(3.18, 4.83, 0.29),
              facing: 'forward',
              lift: (t) => 2.66 * arc(leap(t)),
            },
            effect(monsoonGeyser, { start: 4.59, duration: 1.25, x: 3.62, y: -0.46, width: 2.38 }),
          ),
        ];
      },
    },
    complete(outcomes.insight, 'Rode a paper skiff along a painted river', 'halfmade-watermark'),
  ],
};

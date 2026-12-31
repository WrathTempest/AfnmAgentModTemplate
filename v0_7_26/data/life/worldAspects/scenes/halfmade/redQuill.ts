import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { cinderHitSprite } from '../../../../vfx/sprites/cinder-hit';
import { steelSprite } from '../../../../vfx/sprites/steel';
import * as callings from '../shared/callings';
import { arc, mix, peak, smoothStep } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, brush, effect, include, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { complete, traveller } from '../shared/traveller';

export const redQuillScene: WorldScene = {
  id: 'halfmade-red-quill',
  inputs: traveller([callings.warden, callings.outlaw, callings.sword], signs.rival),
  steps: [
    {
      kind: 'animation',
      activity: 'Sharpening a brush into an arrow',
      duration: 6.52,
      reach: 4,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.rival(person);
        const pull = smoothStep(0.7, 2.47);
        const flick = peak(1.91, 2.58, 3.79);
        const ready = smoothStep(2.23, 3.29);
        const fold = smoothStep(4.08, 5.87);
        return [
          actor({
            pose: (t) => (flick(t) > 0.53 ? 'offensive' : supportPose(t, 0.3, 6.12)),
            x: (t) => 0.44 * flick(t) - 0.41 * arc(pull(t)),
            y: 0,
            lean: (t) => 0.2 * flick(t) - 0.19 * arc(pull(t)),
          }),
          brush({
            x: (t) => 0.52 + 1.98 * pull(t),
            y: (t) => -0.48 - 2.77 * pull(t),
            rotation: (t) => 0.17 - 0.93 * pull(t),
            opacity: (t) => 1 - ready(t),
          }),
          {
            kind: 'sprite',
            image: props.tornSeam,
            x: 1.67,
            y: -1.87,
            width: (t) => 0.6 * pull(t),
            rotation: 0.66,
            opacity: (t) => 1 - ready(t),
          },
          ...[-1, 0, 1].map((s): WorldSceneTrack => {
            const f = (t: number) => ready(t) - fold(t);
            return {
              kind: 'sprite',
              image: props.arrow,
              x: (t) => mix(1.64, 0.77, fold(t)) + s * 0.79 * f(t),
              y: (t) => -1.92 + 0.52 * fold(t) + s * 0.59 * f(t),
              width: (t) => 1.91 * ready(t),
              rotation: (t) => -Math.PI + 0.94 * fold(t),
              opacity: (t) => 1 - Math.abs(s) * fold(t),
            };
          }),
          effect(steelSprite, { start: 1.85, duration: 1.51, x: 1.82, y: -2.06, width: 4.27 }),
          ...include(
            resonant,
            effect(cinderHitSprite, { start: 3.09, duration: 1.34, x: 2.29, y: -2.8, width: 3.97 }),
          ),
        ];
      },
    },
    complete(outcomes.arrow, 'Drew a flight of arrows with a single stroke', 'halfmade-bullseye'),
  ],
};

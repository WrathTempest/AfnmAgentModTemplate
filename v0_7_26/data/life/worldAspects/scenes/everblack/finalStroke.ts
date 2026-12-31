import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { prismHitSprite } from '../../../../vfx/sprites/prism-hit';
import { steelSprite } from '../../../../vfx/sprites/steel';
import * as callings from '../shared/callings';
import { equipment } from '../shared/equipment';
import { arc, ease, peak, smoothStep, windowed } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { complete, traveller } from '../shared/traveller';

export const finalStrokeScene: WorldScene = {
  id: 'everblack-final-stroke',
  inputs: traveller([callings.sword, callings.smith, callings.seeker], signs.blade),
  steps: [
    {
      kind: 'animation',
      activity: 'Cutting the glow out of a ruby pillar',
      duration: 7.48,
      reach: 4.79,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.blade(person);
        const ready = windowed(0.42, 3.54, 0.97);
        const pass = smoothStep(3.18, 3.69);
        const land = peak(3.41, 3.77, 4.31);
        const part = smoothStep(4.38, 5.74);
        const back = smoothStep(5.83, 7.22);
        const x = (t: number) => 4.34 * (pass(t) - back(t)) - 0.42 * ready(t);
        return [
          actor({
            pose: (t) => (t > 3.17 && t < 4.27 ? 'offensive' : supportPose(t, 0.32, 6.87)),
            x,
            y: 0,
            lift: (t) => 0.72 * arc(pass(t)) + 0.88 * arc(back(t)),
            lean: (t) => 0.22 * arc(pass(t)) - 0.19 * arc(back(t)),
            facing: (t) => (t > 4.13 && t < 7.13 ? 'backward' : 'forward'),
            crouch: (t) => 0.41 * (land(t) + ready(t)),
          }),
          { kind: 'shadow', x: 2.25, y: 0, width: 2.68, opacity: (t) => 0.52 * (1 - part(t)) },
          ...[-1, 1].map((d): WorldSceneTrack => {
            return {
              kind: 'sprite',
              image: props.stone,
              x: (t) => 2.25 + 1.41 * d * part(t),
              y: (t) => -1.31 - d * 0.77 + 0.69 * part(t),
              width: d === 1 ? 1.59 : 1.82,
              rotation: (t) => d * part(t) * 1.88,
              opacity: (t) => 1 - part(t),
              depth: -0.21,
            };
          }),
          {
            kind: 'sprite',
            image: props.ruby,
            x: 2.25,
            y: -1.48,
            width: 1.31,
            opacity: (t) => 1 - part(t),
            depth: -0.14,
          },
          {
            kind: 'sprite',
            image: equipment.sword(person),
            x: (t) => x(t) + 0.66 - 1.41 * ease(t, 4.12, 4.66),
            y: (t) => -1.36 - 0.73 * arc(pass(t)),
            width: 2.41,
            rotation: (t) => -3.54 + 1.17 * pass(t),
            opacity: windowed(0.71, 5.69),
            depth: 0.23,
          },
          effect(steelSprite, {
            start: 3.13,
            duration: 0.91,
            x: 2.33,
            y: -1.63,
            width: resonant ? 6.47 : 5.21,
          }),
          effect(prismHitSprite, { start: 4.37, duration: 1.47, x: 2.24, y: -1.55, width: 4.78 }),
          effect(goldburstSprite, { start: 4.52, duration: 1.07, x: 2.28, y: -1.4, width: 3.84 }),
        ];
      },
    },
    complete(outcomes.trial, 'Won the trial of the final stroke'),
  ],
};

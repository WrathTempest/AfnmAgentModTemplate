import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { jadeStrikeSprite } from '../../../../vfx/sprites/jade-strike';
import { prismHitSprite } from '../../../../vfx/sprites/prism-hit';
import { steelSprite } from '../../../../vfx/sprites/steel';
import * as callings from '../shared/callings';
import { equipment } from '../shared/equipment';
import { arc, hold, peak, smoothStep, windowed } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect } from '../shared/segments';
import * as signs from '../shared/signs';
import { complete, traveller } from '../shared/traveller';

export const clawScene: WorldScene = {
  id: 'infested-claw',
  inputs: traveller([callings.warden, callings.smith, callings.outlaw], signs.blade),
  steps: [
    {
      kind: 'animation',
      activity: 'Testing a stalker’s claw marks',
      duration: 7.9,
      reach: 4.7,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.blade(person);
        const crouch = windowed(0.49, 5.41);
        const pry = peak(1.69, 2.53, 3.17);
        const join = smoothStep(3.26, 5.31);
        const draw = smoothStep(5.43, 6.94);
        return [
          actor({
            pose: (t) => (t < 0.29 || t > 7.42 ? 'idle' : pry(t) > 0.39 ? 'offensive' : 'support'),
            x: (t) => 0.62 * crouch(t) + 0.46 * pry(t),
            y: 0,
            lean: (t) => 0.18 * crouch(t) + 0.22 * pry(t),
            crouch: (t) => 0.73 * crouch(t),
          }),
          {
            kind: 'sprite',
            image: props.stone,
            x: 2.87,
            y: -1.14,
            width: 2.45,
            opacity: windowed(0.24, 6.72),
            depth: -0.33,
          },
          {
            kind: 'shadow',
            x: 2.87,
            y: 0,
            width: 2.46,
            opacity: (t) => 0.49 * hold(t, 0.29, 6.76),
          },
          ...[-1, 0, 1].flatMap((i): WorldSceneTrack[] => {
            return [
              {
                kind: 'sprite',
                image: props.cracks,
                x: 2.8 + 0.25 * i,
                y: -1.29,
                width: 0.82,
                rotation: 0.69,
                opacity: (t) => 0.84 * hold(t, 0.45, 6.44),
              },
            ];
          }),
          {
            kind: 'sprite',
            image: equipment.sword(person),
            x: (t) => 1.9 + 0.52 * pry(t),
            y: -1.41,
            width: 1.93,
            rotation: (t) => 0.36 + 1.1 * pry(t),
            opacity: windowed(0.81, 3.21),
            depth: 0.32,
          },
          effect(resonant ? steelSprite : prismHitSprite, {
            start: 2.37,
            duration: 1.24,
            x: 2.61,
            y: -1.21,
            width: 3.65,
          }),
          {
            kind: 'sprite',
            image: props.needle,
            x: (t) => 2.62 - 0.93 * join(t),
            y: (t) => -1.4 - 1.16 * arc(join(t)),
            width: 1.23,
            rotation: (t) => join(t) * 3.45,
            opacity: windowed(2.52, 5.01),
          },
          {
            kind: 'sprite',
            image: props.arrow,
            x: (t) => 1.48 - 0.66 * draw(t),
            y: (t) => -1.12 - 0.73 * draw(t),
            width: 2.43,
            rotation: (t) => 0.47 - 0.73 * draw(t),
            opacity: windowed(3.76, 7.31),
            depth: 0.21,
          },
          effect(jadeStrikeSprite, { start: 4.63, duration: 1.45, x: 1.49, y: -1.28, width: 3.44 }),
        ];
      },
    },
    complete(outcomes.arrow, 'Fitted a stalker claw to an arrow', 'infested-pounce'),
  ],
};

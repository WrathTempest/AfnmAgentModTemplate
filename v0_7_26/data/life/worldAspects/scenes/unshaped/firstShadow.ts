import type { WorldScene } from '../../../../../types/worldScene';
import { originSpindle } from '../../../../vfx/materials/origin-spindle';
import { gravityPinchSprite } from '../../../../vfx/sprites/gravity-pinch';
import { mirrorSprite } from '../../../../vfx/sprites/mirror';
import * as callings from '../shared/callings';
import { arc, hold, smoothStep, windowed } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, echo, effect, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { complete, traveller } from '../shared/traveller';

export const firstShadowScene: WorldScene = {
  id: 'unshaped-first-shadow',
  inputs: traveller([callings.outlaw, callings.sword, callings.seeker], signs.curse),
  steps: [
    {
      kind: 'animation',
      activity: 'Calling a shadow from the blank earth',
      duration: 7.8,
      reach: 3.8,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.curse(person);
        const reach = windowed(0.57, 3.15);
        const pull = smoothStep(2.14, 3.32);
        const recoil = windowed(3.41, 6.41);
        const bind = smoothStep(5.09, 6.57);
        return [
          actor({
            pose: (t) => (recoil(t) > 0.49 ? 'hit' : supportPose(t, 0.32, 6.98)),
            x: (t) => 0.39 * reach(t) - 0.83 * recoil(t),
            y: 0,
            lean: (t) => 0.26 * reach(t) - 0.28 * recoil(t),
            crouch: (t) => 0.42 * reach(t),
          }),
          {
            kind: 'sprite',
            image: props.mirror,
            x: (t) => 1.23 + 0.45 * reach(t),
            y: (t) => -1.18 + 0.62 * reach(t),
            width: 1.79,
            rotation: (t) => 1.09 * reach(t),
            opacity: windowed(0.33, 4.34),
          },
          {
            kind: 'sprite',
            image: props.openPool,
            x: 2.19,
            y: -0.32,
            width: 2.18,
            rotation: (t) => 0.37 * t,
            opacity: windowed(1.09, 5.52),
            depth: -0.39,
          },
          echo({
            pose: (t) => (t < 3.13 ? 'idle' : 'offensive'),
            x: (t) => 2.16 - 2.16 * bind(t),
            y: -0.21,
            opacity: (t) => (resonant ? 0.78 : 0.52) * hold(t, 2.14, 6.89),
            facing: 'backward',
            lift: (t) => 1.25 * arc(pull(t)),
          }),
          effect(mirrorSprite, { start: 1.81, duration: 2.04, x: 2.16, y: -1.44, width: 4.7 }),
          effect(originSpindle, {
            start: 3.19,
            duration: 1.36,
            x: 0.32,
            y: -1.51,
            width: 4.53,
            facing: 'backward',
          }),
          {
            kind: 'sprite',
            image: props.chain,
            x: (t) => 0.78 - 0.78 * bind(t),
            y: -0.77,
            width: (t) => 2.97 - 1.48 * bind(t),
            rotation: (t) => bind(t) * 3.8,
            opacity: windowed(3.49, 7.06),
          },
          effect(gravityPinchSprite, { start: 5.91, duration: 1.46, x: 0, y: -1.32, width: 4.22 }),
        ];
      },
    },
    complete(outcomes.curse, 'Bound a stray shadow to the wrong feet', 'unshaped-shadow-name'),
  ],
};

import type { WorldScene } from '../../../../../types/worldScene';
import { cinderMote } from '../../../../monsters/soulshard/cinderMote';
import { cinderHitSprite } from '../../../../vfx/sprites/cinder-hit';
import { gravityPinchSprite } from '../../../../vfx/sprites/gravity-pinch';
import { mirrorSprite } from '../../../../vfx/sprites/mirror';
import * as callings from '../shared/callings';
import { arc, hold, smoothStep, windowed } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, echo, effect, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { complete, traveller } from '../shared/traveller';

export const stolenVoiceScene: WorldScene = {
  id: 'infested-stolen-voice',
  inputs: traveller([callings.courier, callings.seeker, callings.healer], signs.friend),
  steps: [
    {
      kind: 'animation',
      activity: 'Answering a false cry for help',
      duration: 8.1,
      reach: 4.7,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.friend(person);
        const step = windowed(0.67, 3.48);
        const close = smoothStep(3.3, 4.68);
        const snare = smoothStep(5.17, 6.94);
        const recoil = windowed(4.19, 6.49);
        return [
          actor({
            pose: (t) => (recoil(t) > 0.45 ? 'hit' : supportPose(t, 0.53, 7.25)),
            x: (t) => 0.91 * step(t) - 0.66 * recoil(t),
            y: 0,
            lean: (t) => 0.18 * step(t) - 0.29 * recoil(t),
            crouch: (t) => 0.34 * step(t),
          }),
          echo({
            pose: 'hit',
            x: 3.43,
            y: -0.21,
            opacity: (t) => (resonant ? 0.87 : 0.51) * hold(t, 0.21, 3.51),
          }),
          effect(mirrorSprite, { start: 2.47, duration: 1.63, x: 3.46, y: -1.73, width: 4.16 }),
          {
            kind: 'figure',
            image: cinderMote.offensiveImage?.image ?? cinderMote.image,
            x: (t) => 3.43 - 2.78 * close(t),
            y: -0.09,
            height: (t) => 2.08 - 0.83 * snare(t),
            opacity: windowed(2.91, 6.96),
            facing: 'backward',
            lift: (t) => 0.71 + 1.38 * arc(close(t)),
          },
          effect(cinderHitSprite, { start: 3.93, duration: 1.45, x: 0.93, y: -1.71, width: 4.05 }),
          {
            kind: 'sprite',
            image: props.jar,
            x: 0.76,
            y: (t) => -0.57 - 0.84 * snare(t),
            width: 1.63,
            rotation: 0.13,
            opacity: windowed(4.58, 7.74),
            depth: 0.32,
          },
          {
            kind: 'sprite',
            image: props.lid,
            x: 0.76,
            y: (t) => -2.69 + 0.58 * snare(t),
            width: 1.22,
            opacity: windowed(5.47, 7.74),
            depth: 0.33,
          },
          effect(gravityPinchSprite, {
            start: 6.19,
            duration: 1.41,
            x: 0.74,
            y: -1.56,
            width: 3.22,
          }),
        ];
      },
    },
    complete(outcomes.curse, 'Caught a cinder wraith imitating a traveller', 'infested-censer'),
  ],
};

import type { WorldScene } from '../../../../../types/worldScene';
import { clawRakeSprite } from '../../../../vfx/sprites/claw-rake';
import { gravityPinchSprite } from '../../../../vfx/sprites/gravity-pinch';
import { mirrorSprite } from '../../../../vfx/sprites/mirror';
import * as callings from '../shared/callings';
import { hold, peak, smoothStep, windowed } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, echo, effect, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { complete, traveller } from '../shared/traveller';

export const blackSunScene: WorldScene = {
  id: 'everblack-black-sun',
  inputs: traveller([callings.outlaw, callings.seeker, callings.scribe], signs.curse),
  steps: [
    {
      kind: 'animation',
      activity: 'Watching an eclipse through black glass',
      duration: 7.69,
      reach: 3.38,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.curse(person);
        const peer = windowed(0.33, 3.97, 0.97);
        const eclipse = smoothStep(0.89, 4.34);
        const tilt = smoothStep(3.47, 4.64);
        const bind = smoothStep(4.81, 6.5);
        const shock = peak(5.39, 6.02, 7.26);
        return [
          actor({
            pose: (t) => (shock(t) > 0.37 ? 'hit' : supportPose(t, 0.36, 7.09)),
            x: (t) => -0.71 * shock(t),
            y: 0,
            lean: (t) => -0.18 * peer(t) - 0.29 * shock(t),
            crouch: (t) => 0.44 * shock(t),
          }),
          {
            kind: 'sprite',
            image: props.disc,
            x: 1.09,
            y: -4.49,
            width: 1.73,
            rotation: (t) => t,
            opacity: windowed(0.38, 4.48),
            depth: -0.35,
          },
          {
            kind: 'sprite',
            image: props.stone,
            x: (t) => -0.96 + 2.11 * eclipse(t),
            y: -4.53,
            width: 1.81,
            rotation: -0.2,
            opacity: windowed(0.8, 4.84),
            depth: -0.26,
          },
          {
            kind: 'sprite',
            image: props.mirror,
            x: (t) => 0.81 + 1.27 * tilt(t),
            y: (t) => -1.46 - 1.03 * peer(t),
            width: (t) => 1.41 + 0.86 * tilt(t),
            rotation: (t) => -0.42 * peer(t),
            opacity: (t) => 1 - bind(t),
          },
          echo({
            pose: (t) => (shock(t) > 0.35 ? 'offensive' : 'idle'),
            x: (t) => 2.19 - 2.72 * bind(t),
            y: -0.18,
            opacity: (t) => hold(t, 3.68, 6.79, 0.82) * (resonant ? 0.96 : 0.72),
          }),
          effect(gravityPinchSprite, {
            start: 3.41,
            duration: 1.48,
            x: 1.17,
            y: -4.52,
            width: 4.48,
          }),
          effect(mirrorSprite, { start: 4.34, duration: 1.43, x: 2.07, y: -1.71, width: 4.62 }),
          effect(clawRakeSprite, {
            start: 5.69,
            duration: 1.18,
            x: -0.37,
            y: -1.72,
            width: 3.55,
            facing: 'backward',
          }),
        ];
      },
    },
    complete(outcomes.curse, 'Caught a shadow in a divining mirror', 'everblack-sever-tether'),
  ],
};

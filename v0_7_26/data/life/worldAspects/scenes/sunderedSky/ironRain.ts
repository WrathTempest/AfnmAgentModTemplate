import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { cinderHitSprite } from '../../../../vfx/sprites/cinder-hit';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { steelSprite } from '../../../../vfx/sprites/steel';
import * as callings from '../shared/callings';
import { equipment } from '../shared/equipment';
import { arc, ease, envelope, peak, smoothStep } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { actor, effect, include, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { complete, traveller } from '../shared/traveller';

export const ironRainScene: WorldScene = {
  id: 'sunderedSky-iron-rain',
  inputs: traveller([callings.smith, callings.sword, callings.warden], signs.broken),
  steps: [
    {
      kind: 'animation',
      activity: 'Catching a sword forged in the upper sky',
      duration: 6.71,
      reach: 4,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.broken(person);
        const fall = smoothStep(1.02, 2.97);
        const dash = envelope(1.85, 2.97, 4.43, 6.09);
        const land = peak(2.87, 3.26, 4.19);
        const x = (t: number) => 1.84 * dash(t);
        const turn = (t: number) => 0.5 * (ease(t, 2.38, 2.95) + ease(t, 3.46, 4.66));
        const y = (t: number) => -6.68 + 5.32 * fall(t) + 0.49 * land(t) - 0.67 * turn(t);
        const sx = (t: number) => 2.56 - 1.84 * ease(t, 4.43, 6.09);
        return [
          actor({
            pose: (t) => (land(t) > 0.31 ? 'offensive' : supportPose(t, 0.42, 6.34)),
            x,
            y: 0,
            lift: (t) => 0.67 * arc(ease(t, 1.97, 2.95)),
            lean: (t) => 0.24 * dash(t) - 0.3 * land(t),
            crouch: (t) => 0.54 * land(t),
          }),
          ...[0, 1, 2].flatMap((i): WorldSceneTrack[] => {
            const u = smoothStep(0.23 + i * 0.51, 1.39 + i * 0.44);
            return [
              {
                kind: 'sprite',
                image: equipment.ingot(person),
                x: 0.94 + i * 1.13,
                y: (t) => -5.36 + u(t) * u(t) * 4.89,
                width: (t) => 0.99 * arc(u(t)),
                rotation: (t) => 6 * u(t),
              },
              effect(cinderHitSprite, {
                start: 1.07 + i * 0.42,
                duration: 1.23,
                x: 0.94 + i * 1.13,
                y: -0.47,
                width: 3.21,
              }),
            ];
          }),
          { kind: 'shadow', x: sx, y: 0, width: 1.62, opacity: (t) => 0.45 * fall(t) },
          {
            kind: 'sprite',
            image: equipment.sword(person),
            x: sx,
            y,
            width: 2.33,
            rotation: (t) => -0.78 - Math.PI * turn(t),
            opacity: smoothStep(0.94, 1.36),
          },
          effect(goldburstSprite, { start: 2.71, duration: 1.12, x: 2.55, y: -1, width: 4.34 }),
          ...include(
            resonant,
            effect(steelSprite, { start: 3.88, duration: 1.27, x: 2.65, y: -1.98, width: 4.65 }),
          ),
        ];
      },
    },
    complete(
      outcomes.blade,
      'Claimed a falling sword before it struck the ground',
      'sunderedSky-cut-tether',
    ),
  ],
};

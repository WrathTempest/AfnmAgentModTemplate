import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { gravityPinchSprite } from '../../../../vfx/sprites/gravity-pinch';
import { silkSeverSprite } from '../../../../vfx/sprites/silk-sever';
import { supportQiSprite } from '../../../../vfx/sprites/support-qi';
import * as callings from '../shared/callings';
import { arc, peak, smoothStep } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, cord, effect, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { complete, traveller } from '../shared/traveller';

export const silkLeechScene: WorldScene = {
  id: 'stitchwork-silk-leech',
  inputs: traveller([callings.healer, callings.seeker], signs.curse),
  steps: [
    {
      kind: 'animation',
      activity: 'Reeling a curse out of the meridians',
      duration: 7,
      reach: 3.8,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.curse(person);
        const plant = smoothStep(0.41, 1.3);
        const draw = smoothStep(1.37, 4.31);
        const cut = smoothStep(4.31, 4.66);
        const flinch = peak(4.13, 4.54, 5.13);
        const strain = (t: number) => (plant(t) - cut(t)) * Math.sin(16 * t);
        const lean = (t: number) => 0.18 * strain(t) - 0.3 * flinch(t);
        const x = (t: number) => 0.73 + 1.57 * plant(t);
        const y = (t: number) => -1.37 + 0.77 * plant(t);
        return [
          actor({
            pose: (t) => (flinch(t) > 0.41 ? 'hit' : supportPose(t, 0.36, 6.12)),
            x: (t) => -0.48 * flinch(t) + 0.055 * strain(t),
            y: 0,
            lean,
            crouch: (t) => 0.44 * (plant(t) - cut(t)),
          }),
          { kind: 'shadow', x, y: 0, width: 1.92, opacity: (t) => 0.47 * plant(t) },
          {
            kind: 'sprite',
            image: props.spool,
            x,
            y,
            width: 1.48,
            rotation: (t) => draw(t) * 16,
          },
          cord({ fromX: 0.18, fromY: -1.28, toX: x, toY: y, opacity: (t) => plant(t) - cut(t) }),
          ...[0, 1, 2].map((i): WorldSceneTrack => {
            const u = smoothStep(1.12 + i * 0.72, 2.86 + i * 0.72);
            return {
              kind: 'sprite',
              image: props.pearl,
              x: (t) => 0.18 + 2.12 * u(t),
              y: (t) => -1.28 + 0.68 * u(t),
              width: (t) => 0.72 * arc(u(t)),
            };
          }),
          effect(gravityPinchSprite, {
            start: 0.45,
            duration: 2.42,
            x: 0,
            y: -1.45,
            width: resonant ? 5 : 3.46,
          }),
          effect(silkSeverSprite, { start: 3.95, duration: 1.49, x: 1.34, y: -1.12, width: 4.48 }),
          effect(supportQiSprite, { start: 4.82, duration: 1.86, x: 0, y: -1.4, width: 4.63 }),
        ];
      },
    },
    complete(outcomes.purify, 'Cut a black thread out of the meridians', 'stitchwork-heart-stitch'),
  ],
};

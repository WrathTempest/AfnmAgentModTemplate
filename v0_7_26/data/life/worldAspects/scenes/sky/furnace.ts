import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { jadeStrikeSprite } from '../../../../vfx/sprites/jade-strike';
import { steelSprite } from '../../../../vfx/sprites/steel';
import * as callings from '../shared/callings';
import { equipment } from '../shared/equipment';
import { arc, smoothStep, windowed } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, include, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { complete, traveller } from '../shared/traveller';

export const furnaceScene: WorldScene = {
  id: 'sky-furnace',
  inputs: traveller([callings.smith, callings.sword], signs.broken),
  steps: [
    {
      kind: 'animation',
      activity: 'Reforging a blade in pillar light',
      duration: 8.5,
      reach: 4,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.broken(person);
        const raise = smoothStep(0.57, 2.61);
        const melt = smoothStep(3.32, 4.77);
        const catchIt = smoothStep(5.32, 7.08);
        const x = (t: number) => 0.92 + 1.15 * (raise(t) - catchIt(t));
        const y = (t: number) => -1.51 - 2.46 * (raise(t) - catchIt(t));
        return [
          actor({
            pose: (t) => (arc(raise(t)) > 0.62 ? 'offensive' : supportPose(t, 0.29, 7.92)),
            x: (t) => 0.41 * arc(raise(t)),
            y: 0,
            lift: (t) => 0.65 * arc(catchIt(t)),
            lean: (t) => -0.21 * raise(t) * (1 - catchIt(t)),
            crouch: (t) => 0.34 * arc(catchIt(t)),
          }),
          {
            kind: 'sprite',
            image: equipment.sword(person),
            x,
            y,
            width: 2.36,
            rotation: (t) => Math.PI * 0.76 * (1 - raise(t)) - 2.39 - 0.64 * catchIt(t),
            opacity: windowed(0.27, 7.88),
          },
          {
            kind: 'sprite',
            image: props.cracks,
            x,
            y,
            width: 1.34,
            opacity: (t) => 1 - melt(t),
            depth: 0.14,
          },
          ...[-1, 1].map((d): WorldSceneTrack => {
            const u = smoothStep(2.54, 4.17);
            return {
              kind: 'sprite',
              image: equipment.ingot(person),
              x: (t) => 2.07 + d * 1.53 * (1 - u(t)),
              y: (t) => -2.17 - u(t) * 1.79,
              width: (t) => 1.36 * (1 - melt(t)),
              rotation: (t) => d * u(t) * 6,
              opacity: windowed(1.32, 4.59),
            };
          }),
          {
            kind: 'sprite',
            image: props.angularSeal,
            x,
            y: -5.52,
            width: 1.49,
            opacity: windowed(1.94, 5.4),
          },
          effect(jadeStrikeSprite, { start: 2.84, duration: 1.88, x, y, width: 5.48 }),
          effect(goldburstSprite, { start: 4.05, duration: 1.86, x, y, width: 4.39 }),
          ...include(
            resonant,
            effect(steelSprite, { start: 5.94, duration: 1.35, x, y, width: 5.61 }),
          ),
        ];
      },
    },
    complete(outcomes.repair, 'Restored a sword in pillar light', 'sky-mount'),
  ],
};

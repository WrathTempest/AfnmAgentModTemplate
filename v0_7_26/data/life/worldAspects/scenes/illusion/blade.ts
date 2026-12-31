import type { WorldScene } from '../../../../../types/worldScene';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { mirrorSprite } from '../../../../vfx/sprites/mirror';
import { steelSprite } from '../../../../vfx/sprites/steel';
import * as callings from '../shared/callings';
import { equipment } from '../shared/equipment';
import { arc, ease, peak, smoothStep } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, include, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { complete, traveller } from '../shared/traveller';

export const bladeScene: WorldScene = {
  id: 'illusion-blade',
  inputs: traveller([callings.smith, callings.sword], signs.broken),
  steps: [
    {
      kind: 'animation',
      activity: 'Fitting a reflected edge to a cracked blade',
      duration: 7.8,
      reach: 4,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.broken(person);
        const lift = smoothStep(0.65, 2.18);
        const fuse = smoothStep(2.45, 4.56);
        const take = smoothStep(5.08, 6.32);
        const cut = peak(5.95, 6.48, 7.18);
        const x = (t: number) => 2.26 - 1.32 * take(t) + 0.61 * cut(t);
        return [
          actor({
            pose: (t) => (cut(t) > 0.4 ? 'offensive' : supportPose(t, 0.34, 7.41)),
            x: (t) => 0.46 * arc(take(t)) + 0.52 * cut(t),
            y: 0,
            lean: (t) => 0.21 * cut(t),
          }),
          { kind: 'shadow', x: 2.26, y: 0, width: 2.93, opacity: (t) => 0.36 * (1 - take(t)) },
          {
            kind: 'sprite',
            image: props.facet,
            x: 2.26,
            y: -1.14,
            width: 2.21,
            rotation: (t) => 0.61 * (1 - lift(t)),
            opacity: (t) => 1 - take(t),
            depth: -0.14,
          },
          {
            kind: 'sprite',
            image: equipment.sword(person),
            x,
            y: (t) => -1.39 - 1.42 * lift(t) + 0.71 * take(t) + 0.67 * cut(t),
            width: 2.42,
            rotation: (t) => -2.37 - take(t) * 0.68 + cut(t) * 1.32,
          },
          {
            kind: 'sprite',
            image: props.cracks,
            x,
            y: (t) => -1.39 - 1.42 * lift(t),
            width: 1.32,
            opacity: (t) => 1 - fuse(t),
            depth: 0.21,
          },
          {
            kind: 'sprite',
            image: equipment.sword(person),
            x: 2.26,
            y: (t) => -1.21 - 1.6 * fuse(t),
            width: 2.42,
            rotation: (t) => 0.79 + Math.PI * fuse(t),
            opacity: (t) => 0.71 * lift(t) * (1 - ease(t, 4.41, 4.99)),
            depth: 0.03,
          },
          effect(mirrorSprite, { start: 3.37, duration: 1.67, x: 2.26, y: -2.68, width: 4.83 }),
          ...include(
            resonant,
            effect(goldburstSprite, {
              start: 4.16,
              duration: 1.35,
              x: 2.23,
              y: -2.81,
              width: 3.56,
            }),
          ),
          effect(steelSprite, { start: 6.03, duration: 1.09, x: 1.91, y: -1.82, width: 4.55 }),
        ];
      },
    },
    complete(outcomes.repair, 'Mended a blade with its reflection', 'illusion-parry'),
  ],
};

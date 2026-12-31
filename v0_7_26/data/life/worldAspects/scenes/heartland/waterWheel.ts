import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { monsoonGeyser } from '../../../../vfx/materials/monsoon-geyser';
import { steelSprite } from '../../../../vfx/sprites/steel';
import * as callings from '../shared/callings';
import { equipment } from '../shared/equipment';
import { hold, mix, peak, smoothStep, windowed } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, include, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { clue, complete, traveller } from '../shared/traveller';

export const waterWheelScene: WorldScene = {
  id: 'heartland-water-wheel',
  inputs: traveller(
    [callings.sword, callings.warden, callings.smith],
    signs.blade,
    clue('heartland-water-wheel', signs.blade, signs.blade),
  ),
  steps: [
    {
      kind: 'animation',
      activity: 'Cutting a wheel of river water',
      duration: 7.6,
      reach: 3.8,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.blade(person);
        const whirl = smoothStep(0.69, 4.34);
        const cut = peak(3.57, 4.26, 5.47);
        const fall = smoothStep(4.24, 6.79);
        return [
          actor({
            pose: (t) => (cut(t) > 0.39 ? 'offensive' : supportPose(t, 0.42, 6.67)),
            x: (t) => 0.94 * cut(t),
            y: 0,
            lift: (t) => 1.18 * cut(t),
            lean: (t) => 0.22 * cut(t),
          }),
          ...[0, 1, 2, 3, 4, 5, 6].map((i): WorldSceneTrack => {
            const a = (t: number) => whirl(t) * 9 + (i * 2 * Math.PI) / 7;
            const r = (t: number) => 1.41 * whirl(t) + 0.35 * fall(t);
            return {
              kind: 'sprite',
              image: props.dew,
              x: (t) => 1.88 + r(t) * Math.cos(a(t)),
              y: (t) => mix(-2.14 + r(t) * Math.sin(a(t)), -0.15, fall(t) * fall(t)),
              width: 0.72,
              rotation: (t) => a(t) + Math.PI * 0.5,
              opacity: (t) => hold(t - 0.09 * i, 0.52, 6.31),
            };
          }),
          {
            kind: 'sprite',
            image: equipment.sword(person),
            x: (t) => 0.78 + 1.66 * cut(t),
            y: (t) => -2.23 - 0.56 * cut(t),
            width: 2.57,
            rotation: (t) => -3.52 + 1.69 * cut(t),
            opacity: windowed(2.53, 6.33),
          },
          effect(steelSprite, { start: 3.81, duration: 1.23, x: 2.35, y: -2.59, width: 5.21 }),
          ...include(
            resonant,
            effect(monsoonGeyser, { start: 4.71, duration: 2.26, x: 1.77, y: -1.77, width: 4.11 }),
          ),
        ];
      },
    },
    complete(outcomes.insight, 'Learned a sword form from the current'),
  ],
};

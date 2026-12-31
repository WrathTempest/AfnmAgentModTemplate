import type { WorldScene } from '../../../../../types/worldScene';
import { prismHitSprite } from '../../../../vfx/sprites/prism-hit';
import { silkWardSprite } from '../../../../vfx/sprites/silk-ward';
import { steelSprite } from '../../../../vfx/sprites/steel';
import * as callings from '../shared/callings';
import { equipment } from '../shared/equipment';
import { mix, peak, smoothStep } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, include, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { clue, complete, traveller } from '../shared/traveller';

export const cutTetherScene: WorldScene = {
  id: 'sunderedSky-cut-tether',
  inputs: traveller(
    [callings.sword, callings.warden, callings.smith],
    signs.blade,
    clue('sunderedSky-cut-tether', signs.blade, signs.blade),
  ),
  steps: [
    {
      kind: 'animation',
      activity: 'Cutting a shrine free of a sinking rock',
      duration: 7.12,
      reach: 4,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.blade(person);
        const sink = smoothStep(0.67, 3.19);
        const wind = peak(1.11, 2.24, 2.83);
        const cut = peak(2.36, 2.93, 3.74);
        const snap = smoothStep(2.84, 3.19);
        const rise = smoothStep(3.14, 4.89);
        const take = smoothStep(4.86, 6.49);
        return [
          actor({
            pose: (t) => (cut(t) > 0.37 ? 'offensive' : supportPose(t, 0.34, 6.45)),
            x: (t) => 0.82 * cut(t) - 0.38 * wind(t),
            y: 0,
            lift: (t) => 0.42 * cut(t),
            lean: (t) => 0.27 * cut(t) - 0.19 * wind(t),
          }),
          { kind: 'shadow', x: 2.68, y: 0, width: 2.35, opacity: (t) => 0.47 * (1 - snap(t)) },
          {
            kind: 'sprite',
            image: props.ledge,
            x: 2.68,
            y: (t) => -1.22 + 0.71 * sink(t),
            width: (t) => 1.96 * (1 - snap(t)),
            rotation: (t) => 0.39 * snap(t),
          },
          {
            kind: 'sprite',
            image: props.chain,
            x: 2.68,
            y: (t) => -2.67 + 0.71 * sink(t),
            width: 1.93,
            rotation: 1.11,
            opacity: (t) => 1 - snap(t),
          },
          {
            kind: 'sprite',
            image: props.fateWard,
            x: (t) => mix(2.68, 0.73, take(t)),
            y: (t) => -3.87 + 0.71 * sink(t) - 1.57 * rise(t) + 3.37 * take(t),
            width: (t) => 2.11 - 0.93 * take(t),
            rotation: (t) => 0.19 * Math.sin(t * 4),
          },
          {
            kind: 'sprite',
            image: equipment.sword(person),
            x: (t) => 0.99 + 1.24 * cut(t) - 0.57 * wind(t),
            y: (t) => -1.61 - 1.22 * wind(t),
            width: 2.28,
            rotation: (t) => -3.37 - 0.61 * wind(t) + 1.42 * cut(t),
            opacity: (t) => 1 - rise(t),
          },
          effect(steelSprite, { start: 2.47, duration: 1.04, x: 2.64, y: -2.01, width: 4.88 }),
          effect(prismHitSprite, { start: 2.93, duration: 1.37, x: 2.68, y: -1.05, width: 3.94 }),
          ...include(
            resonant,
            effect(silkWardSprite, { start: 4.36, duration: 1.44, x: 2.46, y: -4.09, width: 3.72 }),
          ),
        ];
      },
    },
    complete(outcomes.ward, 'Saved a shrine’s ward from the gulf'),
  ],
};

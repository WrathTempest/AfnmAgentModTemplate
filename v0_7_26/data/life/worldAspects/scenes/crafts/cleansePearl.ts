import type { AnimationType } from '../../../../../types/entityImage';
import type { WorldScene } from '../../../../../types/worldScene';
import { monsoonGeyser } from '../../../../vfx/materials/monsoon-geyser';
import { gravityPinchSprite } from '../../../../vfx/sprites/gravity-pinch';
import { finishSolo, solo } from '../shared/activities';
import { arc, ease, mix, peak, smoothStep } from '../shared/motion';
import { props } from '../shared/props';
import { actor, effect } from '../shared/segments';

export const cleansePearlScene: WorldScene = {
  id: 'cleanse-pearl',
  inputs: solo('cleanse-pearl', ['explore'], ['everblack', 'illusion', 'spectralAir']),
  steps: [
    {
      kind: 'animation',
      activity: 'Purifying a clouded pearl',
      duration: 7.3,
      tracks() {
        const wash = smoothStep(0.69, 1.78);
        const recoil = peak(2.01, 2.72, 3.51);
        const push = peak(3.07, 3.61, 4.75);
        const rise = smoothStep(3.64, 4.86);
        const draw = smoothStep(5.21, 6.67);
        const pose = (t: number): AnimationType =>
          recoil(t) > 0.66
            ? 'hit'
            : push(t) > 0.47
              ? 'offensive'
              : t > 0.42 && t < 6.87
                ? 'support'
                : 'idle';
        return [
          actor({
            pose,
            x: (t) => 0.4 * arc(wash(t)) - 0.58 * recoil(t),
            y: 0,
            lean: (t) => 0.14 * push(t) - 0.19 * recoil(t),
          }),
          { kind: 'shadow', x: 1.97, y: 0, width: 2.86 },
          { kind: 'sprite', image: props.bowl, x: 1.97, y: -0.67, width: 2.52, depth: 0.12 },
          {
            kind: 'sprite',
            image: props.stone,
            x: (t) => mix(0.73, 1.97, wash(t)),
            y: (t) => -1.57 - 0.98 * arc(wash(t)) + 0.92 * wash(t),
            width: 1.26,
            rotation: (t) => wash(t) * 1.19,
            opacity: (t) => ease(t, 0.19, 0.62) * (1 - ease(t, 1.54, 1.87)),
          },
          effect(gravityPinchSprite, {
            start: 1.64,
            duration: 1.93,
            x: 1.97,
            y: -1.21,
            width: 4.92,
          }),
          effect(monsoonGeyser, {
            start: 3.29,
            duration: 2.42,
            x: 1.97,
            y: -1.74,
            width: 3.54,
            depth: -0.13,
          }),
          {
            kind: 'sprite',
            image: props.pearl,
            x: (t) => mix(1.97, 0.67, draw(t)),
            y: (t) => -0.85 - 2.09 * rise(t) + 1.59 * draw(t),
            width: 1.34,
            opacity: (t) => ease(t, 3.66, 4.12) * (1 - ease(t, 6.59, 7.02)),
            depth: 0.21,
          },
        ];
      },
    },
    finishSolo('cleanse-pearl', 'Purified a clouded pearl', (p) => {
      p.item = 'pearl';
      p.state.itemSeed = p.seed;
    }),
  ],
};

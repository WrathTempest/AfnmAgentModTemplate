import type { WorldScene } from '../../../../../types/worldScene';
import { clawRakeSprite } from '../../../../vfx/sprites/claw-rake';
import { formationSupportSprite } from '../../../../vfx/sprites/formation-support';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { gravityPinchSprite } from '../../../../vfx/sprites/gravity-pinch';
import { finishSolo, solo } from '../shared/activities';
import { arc, ease, mix, peak, smoothStep } from '../shared/motion';
import { props } from '../shared/props';
import { actor, effect } from '../shared/segments';

export const bindSpiritScene: WorldScene = {
  id: 'bind-spirit',
  inputs: solo('bind-spirit', ['explore', 'patrol', 'transport']),
  steps: [
    {
      kind: 'animation',
      activity: 'Binding a spirit',
      duration: 7.5,
      reach: 4,
      tracks() {
        const escape = smoothStep(0.81, 1.77);
        const flinch = peak(0.9, 1.36, 2.45);
        const throwChain = peak(1.98, 2.68, 3.65);
        const cast = smoothStep(2.41, 3.04);
        const grip = smoothStep(2.97, 3.49);
        const pull = smoothStep(4.46, 5.95);
        const strain = peak(3.38, 4.82, 6.14);
        const x = (t: number) => 0.77 * throwChain(t) - 0.55 * flinch(t) - 0.47 * strain(t);
        const lean = (t: number) => 0.19 * throwChain(t) - 0.24 * (flinch(t) + strain(t));
        const ax = (t: number) => x(t) + 0.72;
        const ay = (t: number) => -1.41 + 0.37 * strain(t);
        const struggle = (t: number) => (escape(t) - pull(t)) * Math.sin(9 * t);
        const px = (t: number) => mix(0.74 + 2.56 * escape(t), ax(t), pull(t)) + 0.19 * struggle(t);
        const py = (t: number) =>
          mix(-1.42 - 1.61 * escape(t) - 1.25 * arc(escape(t)), ay(t), pull(t)) +
          0.36 * struggle(t);
        const dx = (t: number) => (px(t) - ax(t)) * cast(t);
        const dy = (t: number) => (py(t) - ay(t)) * cast(t);
        const ring = (t: number) => grip(t) - ease(t, 5.46, 6.31);
        return [
          actor({
            pose: (t) =>
              flinch(t) > 0.41
                ? 'hit'
                : throwChain(t) > 0.48
                  ? 'offensive'
                  : t > 0.38 && t < 6.96
                    ? 'support'
                    : 'idle',
            x,
            y: 0,
            lean,
            crouch: (t) => 0.51 * strain(t),
          }),
          effect(gravityPinchSprite, { start: 0.35, duration: 1.48, x: px, y: py, width: 3.72 }),
          effect(clawRakeSprite, {
            start: 0.82,
            duration: 1.13,
            x: 0.14,
            y: -1.63,
            width: 3.71,
            facing: 'backward',
          }),
          {
            kind: 'sprite',
            image: props.chain,
            x: (t) => ax(t) + dx(t) / 2,
            y: (t) => ay(t) + dy(t) / 2,
            width: (t) => 1.07 * Math.hypot(dx(t), dy(t)),
            rotation: (t) => Math.atan2(dy(t), dx(t)) - 0.44,
            opacity: (t) => 1 - pull(t),
            depth: 0.02,
          },
          {
            kind: 'sprite',
            image: props.pearl,
            x: px,
            y: py,
            width: (t) => 1.19 + 0.31 * ring(t),
            rotation: (t) => 1.91 * escape(t) + struggle(t),
          },
          {
            kind: 'sprite',
            image: props.collar,
            x: px,
            y: py,
            width: (t) => 1.88 * ring(t),
            rotation: (t) => -1.18 * grip(t),
            depth: 0.28,
          },
          effect(formationSupportSprite, {
            start: 2.83,
            duration: 1.64,
            x: px,
            y: py,
            width: 4.53,
          }),
          effect(goldburstSprite, { start: 5.49, duration: 1.33, x: px, y: py, width: 3.11 }),
        ];
      },
    },
    finishSolo('bind-spirit', 'Bound a spirit to a pearl', (p) => {
      p.tags.add('cursed');
      p.item = 'pearl';
      p.state.itemSeed = p.seed;
    }),
  ],
};

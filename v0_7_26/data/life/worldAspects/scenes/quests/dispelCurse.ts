import type { WorldScene } from '../../../../../types/worldScene';
import { clawRakeSprite } from '../../../../vfx/sprites/claw-rake';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { gravityPinchSprite } from '../../../../vfx/sprites/gravity-pinch';
import { jadeStrikeSprite } from '../../../../vfx/sprites/jade-strike';
import { prismHitSprite } from '../../../../vfx/sprites/prism-hit';
import { supportCloudSprite } from '../../../../vfx/sprites/support-cloud';
import { supportQiSprite } from '../../../../vfx/sprites/support-qi';
import { finishSolo, solo } from '../shared/activities';
import { arc, envelope, mix, peak, smoothStep } from '../shared/motion';
import { props } from '../shared/props';
import { actor, effect } from '../shared/segments';

export const dispelCurseScene: WorldScene = {
  id: 'dispel-curse',
  inputs: solo('dispel-curse', ['explore', 'patrol', 'transport']),
  steps: [
    {
      kind: 'animation',
      activity: 'Breaking a curse',
      duration: 6.9,
      reach: 4,
      tracks() {
        const creep = smoothStep(0.41, 1.81);
        const lunge = smoothStep(2.11, 2.79);
        const repel = smoothStep(2.82, 3.63);
        const ward = envelope(2.1, 2.77, 4.05, 4.69);
        const recoil = peak(1.89, 2.75, 3.44);
        const crush = peak(3.32, 3.98, 4.94);
        const split = smoothStep(3.94, 4.21);
        const x = (t: number) => -0.58 * recoil(t) + 0.83 * crush(t);
        const mx = (t: number) => 0.72 + 2.38 * creep(t) - 1.72 * lunge(t) + 1.29 * repel(t);
        const my = (t: number) =>
          -1.36 - 1.22 * creep(t) + 1.07 * lunge(t) - 1.42 * repel(t) + 0.21 * Math.sin(t * 6);
        const recover = smoothStep(4.62, 5.96);
        return [
          actor({
            pose: (t) =>
              crush(t) > 0.41
                ? 'offensive'
                : recoil(t) > 0.39
                  ? 'hit'
                  : t > 0.31 && t < 5.95
                    ? 'support'
                    : 'idle',
            x,
            y: 0,
            lean: (t) => 0.26 * (crush(t) - recoil(t)),
            crouch: (t) => 0.41 * recoil(t),
          }),
          {
            kind: 'shadow',
            x: mx,
            y: 0,
            width: 1.86,
            opacity: (t) => 0.32 * (creep(t) - split(t)),
          },
          { kind: 'sprite', image: props.pearl, x: mx, y: my, width: (t) => 1.12 * (1 - creep(t)) },
          effect(gravityPinchSprite, {
            start: 0.38,
            duration: 2.42,
            x: mx,
            y: my,
            width: 4.82,
            depth: -0.09,
          }),
          {
            kind: 'sprite',
            image: props.mask,
            x: mx,
            y: my,
            width: (t) => 1.94 * (creep(t) - split(t)),
            rotation: (t) => -0.24 * (lunge(t) - repel(t)),
          },
          effect(clawRakeSprite, {
            start: 2.31,
            duration: 0.91,
            x: 1.16,
            y: -1.57,
            width: 3.89,
            facing: 'backward',
          }),
          {
            kind: 'sprite',
            image: props.fateWard,
            x,
            y: -1.62,
            width: (t) => 3.58 * ward(t),
            opacity: 0.91,
            depth: 0.17,
          },
          effect(supportCloudSprite, { start: 2.18, duration: 1.56, x, y: -1.47, width: 4.67 }),
          effect(goldburstSprite, { start: 2.56, duration: 0.79, x: 1.36, y: -1.5, width: 3.32 }),
          effect(jadeStrikeSprite, { start: 3.62, duration: 1.51, x: 2.57, y: -2.44, width: 4.72 }),
          effect(prismHitSprite, {
            start: 3.88,
            duration: 1.39,
            x: mx,
            y: my,
            width: 5.19,
            facing: 'backward',
          }),
          {
            kind: 'sprite',
            image: props.jade,
            x: (t) => mix(2.67, 0.72, recover(t)),
            y: (t) => mix(-2.96, -1.39, recover(t)) - 0.83 * arc(recover(t)),
            width: (t) => 1.09 * split(t),
            rotation: (t) => Math.PI * (1 - recover(t)),
          },
          effect(supportQiSprite, { start: 5.03, duration: 1.69, x: 0.52, y: -1.51, width: 3.94 }),
        ];
      },
    },
    finishSolo('dispel-curse', 'Broke a curse', (p) => {
      p.tags.delete('cursed');
      p.item = 'jade';
      p.state.itemSeed = p.seed;
    }),
  ],
};

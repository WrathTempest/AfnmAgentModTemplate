import type { WorldScene } from '../../../../../types/worldScene';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { supportCloudSprite } from '../../../../vfx/sprites/support-cloud';
import { finishSolo, solo } from '../shared/activities';
import { ease, mix, smoothStep } from '../shared/motion';
import { props } from '../shared/props';
import { actor, effect, supportPose } from '../shared/segments';

export const engraveJadeSealScene: WorldScene = {
  id: 'engrave-jade-seal',
  inputs: solo('engrave-jade-seal', ['explore'], ['stitchwork', 'tempering', 'sunderedSky']),
  steps: [
    {
      kind: 'animation',
      activity: 'Engraving jade',
      duration: 7.8,
      tracks() {
        const focus = (t: number) => ease(t, 0.44, 1.1) * (1 - ease(t, 4.45, 5.33));
        const stroke = smoothStep(1.32, 4.13);
        const carve = smoothStep(3.7, 4.62);
        const lift = smoothStep(4.63, 5.86);
        const pocket = smoothStep(6.2, 7.39);
        const a = (t: number) => stroke(t) * Math.PI * 3;
        return [
          actor({
            pose: (t) => supportPose(t, 0.39, 7.42),
            x: (t) => 0.41 * focus(t),
            y: 0,
            lean: (t) => focus(t) * (0.14 + 0.09 * Math.sin(a(t))),
            crouch: (t) => 0.25 * focus(t),
          }),
          { kind: 'shadow', x: 1.96, y: 0, width: 2.78 },
          { kind: 'sprite', image: props.ledge, x: 1.96, y: -0.79, width: 1.95, depth: -0.16 },
          {
            kind: 'sprite',
            image: props.jade,
            x: 1.96,
            y: -1.73,
            width: 1.76,
            rotation: -0.18,
            opacity: (t) => 1 - carve(t),
          },
          {
            kind: 'sprite',
            image: props.seal,
            x: (t) => mix(1.96, 0.62, pocket(t)),
            y: (t) => -1.73 - 1.34 * lift(t) + 1.65 * pocket(t),
            width: 1.75,
            rotation: (t) => lift(t) * 2 * Math.PI,
            opacity: (t) => carve(t) * (1 - ease(t, 7.21, 7.62)),
          },
          {
            kind: 'sprite',
            image: props.brush,
            x: (t) => 1.38 + 0.4 * Math.sin(a(t)),
            y: (t) => -2.13 + 0.31 * Math.cos(a(t)),
            width: 1.26,
            rotation: (t) => -1.35 + 0.33 * Math.sin(a(t)),
            opacity: focus,
            depth: 0.28,
          },
          effect(goldburstSprite, { start: 3.83, duration: 1.3, x: 1.96, y: -1.75, width: 3.32 }),
          effect(supportCloudSprite, {
            start: 4.76,
            duration: 2.21,
            x: 1.96,
            y: -2.68,
            width: 5.59,
            opacity: 0.93,
            depth: -0.2,
          }),
        ];
      },
    },
    finishSolo('engrave-jade-seal', 'Engraved a jade seal', (p) => {
      p.item = 'seal';
      p.state.itemSeed = p.seed;
    }),
  ],
};

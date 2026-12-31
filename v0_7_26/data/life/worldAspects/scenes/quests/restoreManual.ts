import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { inscriptionSprite } from '../../../../vfx/sprites/inscription';
import { silkKnotSprite } from '../../../../vfx/sprites/silk-knot';
import { finishSolo, solo } from '../shared/activities';
import { arc, ease, smoothStep } from '../shared/motion';
import { props } from '../shared/props';
import { actor, effect, supportPose } from '../shared/segments';

export const restoreManualScene: WorldScene = {
  id: 'restore-manual',
  inputs: solo('restore-manual', ['explore', 'patrol', 'transport']),
  steps: [
    {
      kind: 'animation',
      activity: 'Binding loose pages',
      duration: 7.75,
      reach: 3.7,
      tracks() {
        const open = smoothStep(0.44, 1.44);
        const bind = smoothStep(3.49, 5.19);
        const close = smoothStep(5.96, 6.91);
        const raise = (t: number) => ease(t, 3.74, 4.93) - close(t);
        const kneel = (t: number) => open(t) - ease(t, 3.35, 4.35);
        const x = (t: number) => 0.72 + 1.14 * (open(t) - close(t));
        const y = (t: number) => -1.41 + 0.49 * kneel(t) - 1.44 * raise(t);
        const stitch = (t: number) => Math.sin(6 * Math.PI * bind(t));
        return [
          actor({
            pose: (t) => supportPose(t, 0.41, 7.22),
            x: (t) => 0.32 * kneel(t),
            y: 0,
            lean: (t) => 0.24 * kneel(t) - 0.12 * raise(t),
            crouch: (t) => 0.57 * kneel(t),
          }),
          { kind: 'shadow', x, y: 0, width: 2.63, opacity: (t) => 0.47 * kneel(t) },
          {
            kind: 'sprite',
            image: props.manual,
            x,
            y,
            width: 1.53,
            rotation: -0.17,
            opacity: (t) => 1 - open(t) + close(t),
          },
          {
            kind: 'sprite',
            image: props.book,
            x,
            y,
            width: 2.35,
            rotation: 0.05,
            opacity: (t) => open(t) - raise(t) - close(t),
            depth: 0.01,
          },
          ...[-2.97, 1.54, -0.92, 1.34].flatMap((dx, i): WorldSceneTrack[] => {
            const u = smoothStep(0.61 + i * 0.54, 1.8 + i * 0.54);
            const flutter = (t: number) => Math.sin(t * 6 + i);
            return [
              {
                kind: 'sprite',
                image: props.paper,
                x: (t) => x(t) + dx * (1 - u(t)),
                y: (t) => y(t) - (1 - u(t)) * (2.8 + flutter(t) * 0.6) - arc(u(t)),
                width: 1.07,
                rotation: (t) => dx * (1 - u(t)) + 0.21 * flutter(t),
                opacity: (t) => ease(t, 0.57 + i * 0.54, 1.06 + i * 0.54) - ease(u(t), 0.86, 1),
              },
            ];
          }),
          {
            kind: 'sprite',
            image: props.fateNeedle,
            x: (t) => x(t) + 0.55 * stitch(t),
            y: (t) => y(t) + 0.54 - 1.1 * bind(t),
            width: 1.73,
            rotation: (t) => -0.31 - 0.83 * stitch(t),
            opacity: (t) => ease(t, 3.12, 3.6) - ease(t, 4.84, 5.33),
            depth: 0.24,
          },
          effect(silkKnotSprite, {
            start: 3.29,
            duration: 1.86,
            x,
            y,
            width: 3.49,
            opacity: 0.98,
            depth: -0.1,
          }),
          { kind: 'sprite', image: props.jadeBook, x, y, width: 2.31, opacity: raise },
          effect(inscriptionSprite, {
            start: 4.74,
            duration: 1.91,
            x,
            y: (t) => y(t) - 0.23,
            width: 4.74,
          }),
        ];
      },
    },
    finishSolo('restore-manual', 'Restored a torn manual', (p) => {
      p.item = 'book';
      p.state.itemSeed = p.seed;
    }),
  ],
};

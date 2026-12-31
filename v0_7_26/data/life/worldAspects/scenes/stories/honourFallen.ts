import type { AnimationType } from '../../../../../types/entityImage';
import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { finishSolo, solo } from '../shared/activities';
import { arc, ease, envelope, peak, smoothStep } from '../shared/motion';
import { props } from '../shared/props';
import { actor, effect, supportPose } from '../shared/segments';

export const honourFallenScene: WorldScene = {
  id: 'honour-fallen',
  inputs: solo('honour-fallen', ['explore', 'patrol', 'transport']),
  steps: [
    {
      kind: 'animation',
      activity: 'Honouring the dead',
      duration: 8,
      reach: 3.4,
      tracks() {
        const place = smoothStep(0.44, 1.34);
        const bow = peak(1.19, 2.41, 3.62);
        const kneel = envelope(0.44, 1.24, 2.95, 4.02);
        const raise = smoothStep(3.68, 4.69);
        const release = smoothStep(4.72, 7.84);
        const watch = envelope(4.73, 5.85, 6.63, 7.9);
        const pose = (t: number): AnimationType => supportPose(t, 0.37, 5.22);
        const x = (t: number) => 0.83 + 1.09 * place(t);
        const censer = (t: number) => 1 - ease(t, 6.35, 7.6);
        const lx = (t: number) => 0.88 + release(t) * (1.72 + 0.31 * Math.cos(t * 3));
        const ly = (t: number) => -1.36 - raise(t) * 0.81 - release(t) * 4.43;
        const light = envelope(3.45, 4.07, 6.76, 7.86);
        return [
          actor({
            pose,
            x: (t) => 0.38 * arc(place(t)) - 0.47 * watch(t),
            y: 0,
            lean: (t) => 0.42 * bow(t) - 0.19 * watch(t),
            crouch: (t) => 0.58 * kneel(t),
          }),
          { kind: 'shadow', x, y: 0, width: 2.19, opacity: (t) => 0.53 * place(t) * censer(t) },
          {
            kind: 'sprite',
            image: props.incense,
            x,
            y: (t) => -1.42 + 0.63 * place(t),
            width: 1.53,
            opacity: censer,
          },
          ...[0, 1, 2, 3].flatMap((i): WorldSceneTrack[] => {
            const smoke = smoothStep(0.95 + i * 0.94, 3.94 + i * 0.94);
            return [
              {
                kind: 'sprite',
                image: props.smoke,
                x: (t) => x(t) + smoke(t) * (0.99 + 0.32 * Math.sin(t * 2)),
                y: (t) => -1.33 - 2.71 * smoke(t),
                width: (t) => 0.86 + 2.51 * smoke(t),
                rotation: (t) => -0.56 * smoke(t),
                opacity: (t) => arc(smoke(t)) * 0.71,
                depth: -0.15,
              },
            ];
          }),
          {
            kind: 'sprite',
            image: props.lantern,
            x: lx,
            y: ly,
            width: (t) => 1.24 - release(t) * 0.41,
            rotation: (t) => -0.12 * Math.sin(t * 3.2),
            opacity: light,
          },
          effect(goldburstSprite, {
            start: 4,
            duration: 1.63,
            x: lx,
            y: ly,
            width: 3.63,
            opacity: 0.86,
            depth: -0.09,
          }),
        ];
      },
    },
    finishSolo('honour-fallen', 'Lit a lantern for the dead'),
  ],
};

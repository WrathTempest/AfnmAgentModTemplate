import type { WorldScene } from '../../../../../types/worldScene';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { petalsSprite } from '../../../../vfx/sprites/petals';
import { finishSolo, solo } from '../shared/activities';
import { fadeWindow, smoothStep } from '../shared/motion';
import { props } from '../shared/props';
import { actor, effect, supportPose } from '../shared/segments';

export const floatingLanternScene: WorldScene = {
  id: 'floating-lantern',
  inputs: solo(
    'floating-lantern',
    ['transport', 'explore'],
    ['enlightenment', 'everblack', 'sunderedSky'],
  ),
  steps: [
    {
      kind: 'animation',
      activity: 'Releasing a lantern',
      duration: 7.8,
      reach: 3,
      tracks() {
        const raise = smoothStep(0.62, 2.32);
        const rise = smoothStep(2.74, 7.8);
        const letGo = (t: number) => fadeWindow(t, 2.42, 3.7, 0.32);
        const watch = (t: number) => fadeWindow(t, 3.15, 7.61, 0.73);
        const light = (t: number) => fadeWindow(t, 0.44, 7.61, 0.92);
        const x = (t: number) => 1.27 + rise(t) * (1.34 + 0.62 * Math.sin(t * 2.3));
        const y = (t: number) => -1.08 - 1.3 * raise(t) - rise(t) * 4.86;
        return [
          actor({
            pose: (t) => (letGo(t) > 0.5 ? 'offensive' : supportPose(t, 0.48, 3.8)),
            x: (t) => -0.66 * watch(t),
            y: 0,
            lean: (t) => 0.15 * letGo(t) - 0.16 * watch(t),
          }),
          { kind: 'shadow', x, y: 0, width: 2, opacity: (t) => 0.4 * light(t) * (1 - rise(t)) },
          {
            kind: 'sprite',
            image: props.lantern,
            x,
            y,
            width: (t) => 1.46 - rise(t) * 0.45,
            rotation: (t) => 0.16 * Math.sin(t * 3),
            opacity: light,
          },
          effect(goldburstSprite, {
            start: 1.74,
            duration: 1.14,
            x,
            y,
            width: 3.5,
            opacity: 0.9,
            depth: -0.08,
          }),
          effect(petalsSprite, {
            start: 3.5,
            duration: 2.8,
            x,
            y: (t) => y(t) + 0.72,
            width: 4.55,
            opacity: 0.82,
            depth: -0.08,
          }),
        ];
      },
    },
    finishSolo('floating-lantern', 'Released a sky lantern'),
  ],
};

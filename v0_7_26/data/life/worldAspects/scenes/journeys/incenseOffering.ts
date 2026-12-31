import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { petalsSprite } from '../../../../vfx/sprites/petals';
import { finishSolo, solo } from '../shared/activities';
import { fadeWindow, mix } from '../shared/motion';
import { props } from '../shared/props';
import { actor, effect } from '../shared/segments';

export const incenseOfferingScene: WorldScene = {
  id: 'incense-offering',
  inputs: solo('incense-offering', ['explore'], ['heartland', 'fate', 'everblack']),
  steps: [
    {
      kind: 'animation',
      activity: 'Offering incense',
      duration: 8.4,
      reach: 3,
      tracks() {
        const altar = (t: number) => fadeWindow(t, 0.22, 8.09, 0.77);
        const kneel = (t: number) => fadeWindow(t, 1.34, 6.72, 0.86);
        const bow = (t: number) =>
          fadeWindow(t, 2.47, 3.94, 0.63) + fadeWindow(t, 4.28, 5.93, 0.72);
        const x = (t: number) => mix(0.68, 1.56, altar(t));
        return [
          actor({
            pose: (t) => (altar(t) > 0.17 ? 'support' : 'idle'),
            x: (t) => -0.63 * kneel(t),
            y: 0,
            lean: (t) => 0.43 * bow(t),
            crouch: (t) => kneel(t) * 0.53,
          }),
          { kind: 'shadow', x, y: 0, width: 2.25, opacity: (t) => 0.42 * altar(t) },
          {
            kind: 'sprite',
            image: props.incense,
            x,
            y: (t) => mix(-1.46, -0.79, altar(t)),
            width: 1.69,
            opacity: altar,
          },
          {
            kind: 'sprite',
            image: props.blossom,
            x: (t) => 0.9 - 0.63 * kneel(t),
            y: (t) => mix(-1.31, -0.33, kneel(t)),
            width: 1.14,
            rotation: 0.21,
            opacity: kneel,
          },
          ...[0, 1, 2, 3, 4].flatMap((i): WorldSceneTrack[] => {
            const rise = (t: number) => (t - 0.94 - i * 0.92) / 2.67;
            return [
              {
                kind: 'sprite',
                image: props.smoke,
                x: (t) => 1.56 + rise(t) * (0.58 + 0.34 * Math.sin(t * 2)),
                y: (t) => -1.52 - 3.03 * rise(t),
                width: (t) => 1 + rise(t) * 2.5,
                rotation: (t) => -0.38 * rise(t),
                opacity: (t) =>
                  rise(t) < 0 || rise(t) > 1 ? 0 : 0.72 * Math.sin(rise(t) * Math.PI),
              },
            ];
          }),
          effect(petalsSprite, { start: 5.24, duration: 2.67, x: 1.23, y: -1.58, width: 5.49 }),
        ];
      },
    },
    finishSolo('incense-offering', 'Offered incense'),
  ],
};

import type { WorldScene } from '../../../../../types/worldScene';
import { prismHitSprite } from '../../../../vfx/sprites/prism-hit';
import { supportCloudSprite } from '../../../../vfx/sprites/support-cloud';
import { finishSolo, solo } from '../shared/activities';
import { ease, fadeWindow } from '../shared/motion';
import { props } from '../shared/props';
import { actor, effect } from '../shared/segments';

export const surveyLensScene: WorldScene = {
  id: 'survey-lens',
  inputs: solo(
    'survey-lens',
    ['patrol', 'explore', 'transport'],
    ['illusion', 'spectralAir', 'halfmade'],
  ),
  steps: [
    {
      kind: 'animation',
      activity: 'Surveying a vein of qi',
      duration: 7.3,
      reach: 3,
      tracks() {
        const set = (t: number) => fadeWindow(t, 0.58, 6.72, 0.93);
        const look = (t: number) => fadeWindow(t, 1.53, 5.94, 0.57);
        const scan = (t: number) => Math.sin(2.7 * (t - 2.05)) * fadeWindow(t, 2.05, 4.45);
        const startle = (t: number) => fadeWindow(t, 4.65, 5.86, 0.38);
        const x = (t: number) => 0.57 + set(t) * 1.2;
        const y = (t: number) => -1.41 + 0.38 * set(t);
        return [
          actor({
            pose: (t) => (startle(t) > 0.36 ? 'hit' : set(t) > 0.1 ? 'support' : 'idle'),
            x: (t) => 0.7 * look(t) - 0.98 * startle(t),
            y: 0,
            lift: (t) => 0.43 * Math.sin(Math.PI * ease(t, 4.65, 5.23)),
            lean: (t) => 0.21 * look(t) - 0.33 * startle(t),
            crouch: (t) => 0.51 * look(t) * (1 - startle(t)),
          }),
          { kind: 'shadow', x, y: 0, width: 2.35, opacity: (t) => 0.5 * set(t) },
          {
            kind: 'sprite',
            image: props.lens,
            x,
            y,
            width: 1.78,
            rotation: (t) => scan(t) * 0.35,
            opacity: set,
          },
          effect(supportCloudSprite, {
            start: 2.05,
            duration: 2.45,
            x,
            y,
            width: 3.78,
            opacity: 0.77,
          }),
          effect(prismHitSprite, {
            start: 4.26,
            duration: 1.29,
            x,
            y: (t) => y(t) - 0.55,
            width: 5.7,
          }),
        ];
      },
    },
    finishSolo('survey-lens', 'Surveyed a vein of qi'),
  ],
};

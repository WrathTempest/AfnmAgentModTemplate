import type { AnimationType } from '../../../../../types/entityImage';
import type { WorldScene } from '../../../../../types/worldScene';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { petalsSprite } from '../../../../vfx/sprites/petals';
import { supportQiSprite } from '../../../../vfx/sprites/support-qi';
import { finishSolo, solo } from '../shared/activities';
import { carried } from '../shared/equipment';
import { arc, ease, envelope, peak, smoothStep } from '../shared/motion';
import { actor, effect, supportPose } from '../shared/segments';

export const takeRemedyScene: WorldScene = {
  id: 'take-remedy',
  inputs: solo('take-remedy', ['explore', 'patrol', 'transport']),
  steps: [
    {
      kind: 'animation',
      activity: 'Taking a restorative pill',
      duration: 6.5,
      reach: 2,
      tracks({ participants: { traveller: person } }) {
        const slump = envelope(0.22, 0.84, 3.38, 5.19);
        const sip = peak(1.18, 1.97, 2.57);
        const swallow = smoothStep(2.4, 3.2);
        const breathe = peak(3.2, 3.99, 5.69);
        const pose = (t: number): AnimationType =>
          t > 0.31 && t < 1.25 ? 'hit' : supportPose(t, 1.21, 5.84);
        const shake = (t: number) => slump(t) * 0.03 * Math.sin(29 * t);
        return [
          actor({
            pose,
            x: shake,
            y: 0,
            lean: (t) => 0.26 * slump(t) - sip(t) * 0.42 - 0.19 * breathe(t) + shake(t),
            crouch: (t) => 0.57 * slump(t),
          }),
          {
            kind: 'sprite',
            image: carried(person, 'remedy'),
            x: (t) => 0.91 - 0.42 * sip(t) + shake(t),
            y: (t) => -1.16 - 0.75 * sip(t),
            width: 0.95,
            rotation: (t) => -1.95 * sip(t),
            opacity: (t) => ease(t, 0.72, 1.3) - ease(t, 2.19, 2.6),
          },
          {
            kind: 'sprite',
            image: carried(person, 'pill'),
            x: (t) => 1.31 - 0.95 * swallow(t),
            y: (t) => -1.18 - 0.69 * swallow(t) - 0.66 * arc(swallow(t)),
            width: 0.81,
            rotation: (t) => swallow(t) * 2,
            opacity: (t) => ease(t, 2.16, 2.52) - ease(t, 2.94, 3.21),
          },
          effect(goldburstSprite, { start: 2.97, duration: 0.94, x: 0.29, y: -1.63, width: 2.42 }),
          effect(supportQiSprite, {
            start: 3.03,
            duration: 2.1,
            x: 0,
            y: -1.57,
            width: 4.94,
            depth: -0.23,
          }),
          effect(petalsSprite, {
            start: 4.15,
            duration: 1.85,
            x: 0,
            y: -1.83,
            width: 4.78,
            opacity: 0.74,
          }),
        ];
      },
    },
    finishSolo('take-remedy', 'Took a restorative pill', (p) => {
      p.item = undefined;
    }),
  ],
};

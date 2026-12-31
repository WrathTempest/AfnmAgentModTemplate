import type { WorldScene } from '../../../../../types/worldScene';
import { silkWardSprite } from '../../../../vfx/sprites/silk-ward';
import { supportQiSprite } from '../../../../vfx/sprites/support-qi';
import * as callings from '../shared/callings';
import { ease, peak, smoothStep } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { complete, traveller } from '../shared/traveller';

export const cradleScene: WorldScene = {
  id: 'stitchwork-cradle',
  inputs: traveller([callings.warden, callings.healer], signs.beast, signs.noPet),
  steps: [
    {
      kind: 'animation',
      activity: 'Catching an egg in a silk cradle',
      duration: 7.4,
      reach: 4,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.beast(person);
        const slip = smoothStep(0.78, 2.16);
        const drop = smoothStep(2.08, 3.09);
        const catchEgg = peak(2.7, 3.14, 4.06);
        const reel = smoothStep(4.28, 6.65);
        const rush = (t: number) => ease(t, 1.82, 2.89) - reel(t);
        const x = (t: number) => 2.73 - 0.68 * slip(t) - 1.34 * reel(t);
        const y = (t: number) =>
          -3.47 - 0.57 * slip(t) + 2.84 * drop(t) + 0.39 * catchEgg(t) - 0.24 * reel(t);
        return [
          actor({
            pose: (t) => (catchEgg(t) > 0.45 ? 'offensive' : supportPose(t, 0.48, 6.91)),
            x: (t) => 0.87 * rush(t),
            y: 0,
            lean: (t) => 0.21 * rush(t),
            crouch: (t) => 0.53 * catchEgg(t),
          }),
          { kind: 'shadow', x: 2.34, y: 0, width: 2.41, opacity: (t) => 0.45 * (1 - reel(t)) },
          {
            kind: 'sprite',
            image: props.tornSeam,
            x: 2.71,
            y: -2.37,
            width: (t) => 0.84 * (1 - reel(t)),
            rotation: 0.41,
          },
          {
            kind: 'sprite',
            image: props.egg,
            x,
            y,
            width: 1.19,
            rotation: (t) => 1.3 * drop(t) * (1 - reel(t)) + 0.21 * slip(t),
          },
          {
            kind: 'sprite',
            image: props.coil,
            x,
            y: (t) => y(t) + 0.39,
            width: (t) => 2.22 * rush(t),
            rotation: (t) => -0.48 * drop(t),
            depth: 0.24,
          },
          effect(silkWardSprite, {
            start: 2.34,
            duration: 1.61,
            x: 2.06,
            y: -1.25,
            width: 4.67,
            depth: 0.06,
          }),
          effect(supportQiSprite, {
            start: 4.75,
            duration: 1.91,
            x,
            y,
            width: resonant ? 4.55 : 3.12,
          }),
        ];
      },
    },
    complete(outcomes.egg, 'Saved an egg from a closing seam'),
  ],
};

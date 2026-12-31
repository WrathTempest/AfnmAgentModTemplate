import type { WorldScene } from '../../../../../types/worldScene';
import { hexRadius, residentHeight } from '../../../../../util/worldSceneSite';
import { petalsSprite } from '../../../../vfx/sprites/petals';
import { finishSolo } from '../shared/activities';
import { resident } from '../shared/encounters';
import { equipment } from '../shared/equipment';
import { envelope, mix, smoothStep } from '../shared/motion';
import { props } from '../shared/props';
import { actor, flash } from '../shared/segments';

export const gatherScene: WorldScene = {
  id: 'gather',
  inputs: { participants: { traveller: resident } },
  steps: [
    {
      kind: 'animation',
      activity: 'Gathering herbs',
      duration: 4.6,
      tracks({ participants: { traveller: p } }) {
        const hand = envelope(0, 0.82, 3.6, 4.46),
          pick = smoothStep(1.25, 2.8);
        return [
          actor({
            pose: 'support',
            x: 0,
            y: 0,
            height: (t) => hexRadius * residentHeight - 0.45 * hand(t),
          }),
          { kind: 'sprite', image: props.basket, x: -0.81, y: -0.45, width: (t) => 1.5 * hand(t) },
          {
            kind: 'sprite',
            image: equipment.herb(p),
            x: (t) => mix(1.47, -0.81, pick(t)),
            y: (t) => -0.59 - 1.36 * Math.sin(pick(t) * Math.PI),
            width: (t) => 1.52 * hand(t),
            rotation: (t) => pick(t) * 0.55,
          },
          flash(petalsSprite, { start: 1.25, duration: 1.7, x: 1.47, y: -1.52, width: 3.3 }),
        ];
      },
    },
    finishSolo('gather', 'Gathered medicinal herbs', (p) => {
      p.item = 'herb';
      p.state.itemSeed = p.seed;
    }),
  ],
};

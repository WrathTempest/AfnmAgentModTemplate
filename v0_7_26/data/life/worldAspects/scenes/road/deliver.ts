import type { WorldScene } from '../../../../../types/worldScene';
import { fadeOut, mix, smoothStep } from '../shared/motion';
import { props, parcelWidth } from '../shared/props';
import { actor } from '../shared/segments';

export const deliverScene: WorldScene = {
  id: 'deliver',
  inputs: { participants: { traveller: (p) => p.tags.has('courier') || p.tags.has('working') } },
  steps: [
    {
      kind: 'animation',
      activity: 'Delivering a parcel',
      duration: 3.25,
      tracks() {
        const deposit = smoothStep(0.35, 1.85);
        const shrink = fadeOut(2.35, 3.18);
        return [
          actor({ pose: 'support', x: 0, y: 0 }),
          {
            kind: 'sprite',
            image: props.parcel,
            x: (t) => mix(0.6, 1.47, deposit(t)),
            y: (t) => -1.35 + 0.85 * deposit(t),
            width: (t) => parcelWidth * shrink(t),
          },
        ];
      },
    },
    {
      kind: 'update',
      apply({ participants: { traveller } }) {
        traveller.tags.delete('lostCargo');
      },
    },
  ],
};

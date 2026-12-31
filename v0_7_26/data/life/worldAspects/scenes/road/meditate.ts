import type { WorldScene } from '../../../../../types/worldScene';
import { finishSolo } from '../shared/activities';
import { offering } from '../shared/duties';
import { resident } from '../shared/encounters';

export const meditateScene: WorldScene = {
  id: 'meditate',
  inputs: { participants: { traveller: resident } },
  steps: [
    { kind: 'animation', activity: 'Meditating', duration: 7, tracks: () => offering(7) },
    finishSolo('meditate', 'Meditated'),
  ],
};

import type { WorldScene } from '../../../../../types/worldScene';
import { resident } from '../shared/encounters';
import { duel } from '../shared/skirmish';

export const sparScene: WorldScene = {
  id: 'spar',
  inputs: { participants: { traveller: resident, partner: resident } },
  steps: [
    {
      kind: 'animation',
      duration: 7,
      activity: 'Sparring',
      tracks: (inputs) => duel(inputs, { winner: 'traveller', practice: true }),
    },
  ],
};

import type { WorldScene } from '../../../../../types/worldScene';
import { resident } from '../shared/encounters';
import { contest } from '../shared/skirmish';

export const trialScene: WorldScene = {
  id: 'trial',
  inputs: {
    participants: { traveller: resident, partner: resident },
    location: (l) => l.tags.has('court'),
  },
  steps: [contest(false)],
};

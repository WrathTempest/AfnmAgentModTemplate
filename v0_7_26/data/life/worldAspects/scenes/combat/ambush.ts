import type { WorldScene } from '../../../../../types/worldScene';
import { resident } from '../shared/encounters';
import { clash } from '../shared/skirmish';

export const ambushScene: WorldScene = {
  id: 'ambush',
  inputs: { participants: { traveller: resident } },
  steps: [...clash('traveller', true)],
};

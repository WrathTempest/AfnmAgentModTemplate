import type { WorldScene } from '../../../../../types/worldScene';
import { frontier } from '../shared/defence';
import { resident } from '../shared/encounters';

export const frontierScene: WorldScene = {
  id: 'frontier',
  inputs: { location: (l) => l.tags.has('frontier'), participants: { captain: resident } },
  steps: [...frontier(false)],
};

import type { WorldScene } from '../../../../../types/worldScene';
import { resident } from '../shared/encounters';
import { contest } from '../shared/skirmish';

export const finalScene: WorldScene = {
  id: 'final',
  inputs: {
    participants: { traveller: resident, partner: resident },
    location: (l) => l.tags.has('court'),
    weight: ({ participants: { traveller, partner } }) =>
      traveller.state.opponent === undefined || traveller.state.opponent !== partner.seed ? 1 : 0,
  },
  steps: [contest(true)],
};

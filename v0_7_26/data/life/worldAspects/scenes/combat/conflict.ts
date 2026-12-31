import type { WorldScene } from '../../../../../types/worldScene';
import { resident } from '../shared/encounters';
import { clash } from '../shared/skirmish';

export const conflictScene: WorldScene = {
  id: 'conflict',
  inputs: { participants: { traveller: resident, partner: resident } },
  steps: [
    {
      kind: 'branch',
      when: ({ participants: { traveller: a, partner: b, ally }, random = Math.random }) =>
        random() <
        0.5 -
          (a.tags.has('blade') ? 0.15 : 0) -
          (ally ? 0.18 : 0) +
          (b.tags.has('blade') ? 0.15 : 0),
      then: clash('traveller'),
      otherwise: clash('partner'),
    },
  ],
};

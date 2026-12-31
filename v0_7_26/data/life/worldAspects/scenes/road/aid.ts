import type { WorldScene } from '../../../../../types/worldScene';
import { care } from '../shared/duties';
import { resident } from '../shared/encounters';

export const aidScene: WorldScene = {
  id: 'aid',
  inputs: { participants: { traveller: resident, patient: (p) => p.tags.has('wounded') } },
  steps: [
    care(true),
    {
      kind: 'update',
      apply({ participants: { traveller, patient } }) {
        patient.tags.delete('wounded');
        patient.tags.add('debt');
        patient.tags.add('friend');
        patient.state.rescuer = traveller.seed;
        traveller.tags.add('friend');
        traveller.state.deed = 'Treated a wound';
        if (traveller.item === 'remedy') traveller.item = undefined;
      },
    },
  ],
};

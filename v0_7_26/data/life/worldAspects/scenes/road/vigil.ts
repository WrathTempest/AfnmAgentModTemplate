import type { WorldScene } from '../../../../../types/worldScene';
import { care } from '../shared/duties';
import { resident } from '../shared/encounters';

export const vigilScene: WorldScene = {
  id: 'vigil',
  inputs: {
    participants: {
      traveller: resident,
      patient: (p) => p.tags.has('dead') && !p.tags.has('visited'),
    },
  },
  steps: [
    care(false),
    {
      kind: 'update',
      apply({ participants: { traveller, patient } }) {
        patient.tags.add('visited');
        if (
          patient.tags.has('pet') &&
          !traveller.tags.has('pet') &&
          !traveller.tags.has('courier')
        ) {
          traveller.tags.add('pet');
          patient.tags.delete('pet');
          traveller.state.pet = patient.state.pet;
          traveller.state.growth = patient.state.growth;
          traveller.state.hunts = patient.state.hunts;
          if (patient.tags.delete('grownPet')) traveller.tags.add('grownPet');
        }
        if (traveller.plan?.[0] !== 'honour-fallen')
          traveller.plan = ['honour-fallen', ...(traveller.plan ?? [])];
      },
    },
  ],
};

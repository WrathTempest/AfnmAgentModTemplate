import { ManualItem } from '../../../types';
import { profaneAegis } from '../../techniques/blood/manual/2/profaneAegis';
import { clottedBarrier } from '../../techniques/blood/1/clottedBarrier';
import { profaneVitality } from '../../techniques/blood/2/profaneVitality';
import { congeal } from '../../techniques/blood/1/congeal';
import { profaneBarrage } from '../../techniques/blood/1/profaneBarrage';
import { consumeCorruption } from '../../techniques/blood/1/consumeCorruption';
import { exsanguinate } from '../../techniques/blood/2/exsanguinate';

export const bloodScreenRearguardDrillManual: ManualItem = {
  name: 'Blood Screen Rearguard Drill',
  icon: profaneAegis.icon,
  realm: 'meridianOpening',
  kind: 'manual',
  highlightTechnique: profaneAegis.name,
  style: {
    name: 'Blood Screen Rearguard Drill',
    stances: [
      {
        name: 'Fit the Coat',
        stance: [clottedBarrier.name, profaneVitality.name, profaneAegis.name, congeal.name],
        stanceRule: { kind: 'opener', position: 0 },
      },
      {
        name: 'Turn the First Blade',
        stance: [clottedBarrier.name, profaneBarrage.name, congeal.name, consumeCorruption.name],
        stanceRule: { kind: 'opener', position: 1 },
      },
      {
        name: 'Cover the Withdrawal',
        stance: [clottedBarrier.name, congeal.name, exsanguinate.name, consumeCorruption.name],
        stanceRule: { kind: 'rotation', position: 0 },
      },
    ],
  },
  description:
    'Among the Jade Serpent escorts, the last guard out of a passage has the privilege of choosing who goes ahead of him. For a master of these forms it was once customary to give that place to his youngest pupil. Every Blood technique his master performed drew the aegis tight again, and his pupil could walk ahead of him all the way to the gate. On the next patrol they changed places. A boy who had counted every step to safety soon learned what those steps had cost the man behind him.',
  stacks: 1,
  rarity: 'qitouched',
};

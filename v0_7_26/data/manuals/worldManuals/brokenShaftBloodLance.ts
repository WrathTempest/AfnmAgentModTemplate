import { ManualItem } from '../../../types';
import { lastBloodLance } from '../../techniques/blood/manual/5/lastBloodLance';
import { versatileBlood } from '../../techniques/blood/2/versatileBlood';
import { profaneResonance } from '../../techniques/blood/3/profaneResonance';
import { clottedBarrier } from '../../techniques/blood/1/clottedBarrier';
import { congeal } from '../../techniques/blood/1/congeal';
import { consumeCorruption } from '../../techniques/blood/1/consumeCorruption';

export const brokenShaftBloodLanceManual: ManualItem = {
  name: 'Broken Shaft Blood Lance',
  icon: lastBloodLance.icon,
  realm: 'pillarCreation',
  kind: 'manual',
  highlightTechnique: lastBloodLance.name,
  style: {
    name: 'Broken Shaft Blood Lance',
    stances: [
      {
        name: 'Hold the Shaft',
        stance: [
          versatileBlood.name,
          profaneResonance.name,
          clottedBarrier.name,
          clottedBarrier.name,
          clottedBarrier.name,
          congeal.name,
          consumeCorruption.name,
        ],
        stanceRule: { kind: 'opener', position: 0 },
      },
      {
        name: 'Cast the Lance',
        stance: [
          congeal.name,
          clottedBarrier.name,
          lastBloodLance.name,
          lastBloodLance.name,
          lastBloodLance.name,
          congeal.name,
          consumeCorruption.name,
        ],
        stanceRule: { kind: 'rotation', position: 0 },
      },
    ],
  },
  description:
    "When the Jade Serpent Sect recovered one of its missing escorts, the head of his spear was still on the far side of the ford. The last beast lay dead at his feet with a lance wound through its breast. Badly gored and left with a length of useless wood, he had shaped a fresh point out of his own blood. His account became the foundation of this style. The more grievous the cultivator's wounds, the more terrible the lance he can bring to bear.",
  stacks: 1,
  rarity: 'qitouched',
};

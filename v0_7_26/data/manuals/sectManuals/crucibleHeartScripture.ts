import { ManualItem } from '../../../types';
import { vitalAmplification } from '../../techniques/blood/manual/4/vitalAmplification';
import { versatileBlood } from '../../techniques/blood/2/versatileBlood';
import { congeal } from '../../techniques/blood/1/congeal';
import { corruptExcess } from '../../techniques/blood/3/corruptExcess';
import { consumeCorruption } from '../../techniques/blood/1/consumeCorruption';
import { surgingCorruption } from '../../techniques/blood/3/surgingCorruption';
import { cleanseBlood } from '../../techniques/blood/1/cleanseBlood';
import { ritualOfDestruction } from '../../techniques/blood/4/ritualOfDestruction';
import { exsanguinate } from '../../techniques/blood/2/exsanguinate';
import { clottedBarrier } from '../../techniques/blood/1/clottedBarrier';
import { bleedingMark } from '../../techniques/blood/2/bleedingMark';
import { depravedCulmination } from '../../techniques/blood/3/depravedCulmination';

export const crucibleHeartScriptureManual: ManualItem = {
  name: 'Crucible Heart Scripture',
  icon: vitalAmplification.icon,
  realm: 'coreFormation',
  kind: 'manual',
  highlightTechnique: vitalAmplification.name,
  style: {
    name: 'Crucible Heart Scripture',
    stances: [
      {
        name: 'Vital Awakening',
        stance: [
          versatileBlood.name,
          vitalAmplification.name,
          congeal.name,
          corruptExcess.name,
          corruptExcess.name,
          consumeCorruption.name,
        ],
        stanceRule: { kind: 'opener', position: 0 },
      },
      {
        name: 'Ritual Ascendancy',
        stance: [
          surgingCorruption.name,
          congeal.name,
          cleanseBlood.name,
          ritualOfDestruction.name,
          exsanguinate.name,
          consumeCorruption.name,
        ],
        stanceRule: { kind: 'rotation', position: 0 },
      },
      {
        name: 'Bloodheart Devastation',
        stance: [
          congeal.name,
          ritualOfDestruction.name,
          clottedBarrier.name,
          bleedingMark.name,
          congeal.name,
          depravedCulmination.name,
        ],
        stanceRule: { kind: 'rotation', position: 1 },
      },
    ],
  },
  description:
    "The doctrines of demonic cultivators are universally hated, and their exclusive use of blood has caused the orthodox sects to propose banning the school entirely. Yet the Reaving Blade sect has fiercely opposed such measures by invoking Progenitor Ru Gong's legacy, arguing that wielding one's own body as a weapon carries no inherent evil, and that the sin lies in the acts of demonic cultivators rather than the techniques themselves. Despite these arguments, the shadow of suspicion persists, leaving most blood manuals with only sparse instruction, their true methods stripped away by eons of fear.",
  stacks: 1,
  rarity: 'qitouched',
};

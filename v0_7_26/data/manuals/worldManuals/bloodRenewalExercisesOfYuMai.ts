import { ManualItem } from '../../../types';
import { corruptRegeneration } from '../../techniques/blood/manual/4/corruptRegeneration';
import { clottedBarrier } from '../../techniques/blood/1/clottedBarrier';
import { bleedingMark } from '../../techniques/blood/2/bleedingMark';
import { congeal } from '../../techniques/blood/1/congeal';
import { profaneResonance } from '../../techniques/blood/3/profaneResonance';
import { profaneBarrage } from '../../techniques/blood/1/profaneBarrage';
import { corruptedRepulsion } from '../../techniques/blood/4/corruptedRepulsion';
import { profaneVitality } from '../../techniques/blood/2/profaneVitality';
import { profaneExchange } from '../../techniques/blood/3/profaneExchange';
import { depravedCulmination } from '../../techniques/blood/3/depravedCulmination';
import { surgingCorruption } from '../../techniques/blood/3/surgingCorruption';
import { arterialEjection } from '../../techniques/blood/1/arterialEjection';

export const bloodRenewalExercisesOfYuMaiManual: ManualItem = {
  name: 'Blood Renewal Exercises of Yu Mai',
  icon: corruptRegeneration.icon,
  realm: 'coreFormation',
  kind: 'manual',
  highlightTechnique: corruptRegeneration.name,
  style: {
    name: 'Blood Renewal Exercises of Yu Mai',
    stances: [
      {
        name: 'Enter the Shaft',
        stance: [
          clottedBarrier.name,
          corruptRegeneration.name,
          bleedingMark.name,
          congeal.name,
          profaneResonance.name,
          profaneBarrage.name,
        ],
        stanceRule: { kind: 'opener', position: 0 },
      },
      {
        name: 'Mark the Vein',
        stance: [
          corruptedRepulsion.name,
          congeal.name,
          profaneVitality.name,
          congeal.name,
          profaneExchange.name,
          depravedCulmination.name,
        ],
        stanceRule: { kind: 'opener', position: 1 },
      },
      {
        name: 'Work the Seam',
        stance: [
          surgingCorruption.name,
          congeal.name,
          corruptRegeneration.name,
          bleedingMark.name,
          clottedBarrier.name,
          congeal.name,
        ],
        stanceRule: { kind: 'rotation', position: 0 },
      },
      {
        name: 'Bind the Wound',
        stance: [
          surgingCorruption.name,
          congeal.name,
          arterialEjection.name,
          clottedBarrier.name,
          bleedingMark.name,
          congeal.name,
        ],
        stanceRule: { kind: 'rotation', position: 1 },
      },
      {
        name: 'Answer the Bell',
        stance: [
          surgingCorruption.name,
          congeal.name,
          clottedBarrier.name,
          arterialEjection.name,
          clottedBarrier.name,
          congeal.name,
        ],
        stanceRule: { kind: 'rotation', position: 2 },
      },
    ],
  },
  description:
    'In the old workings of Yu Mai, a miner who could close his own wounds commanded a handsome wage. Men would work a second shift on the strength of this art and come up with green showing beneath the skin they had only just healed. The Jade Serpent Sect still teaches their method. Beside each exercise stands the hour at which its author was due for cleansing, copied from the mine ledger at the insistence of the physician who buried him.',
  stacks: 1,
  rarity: 'qitouched',
};

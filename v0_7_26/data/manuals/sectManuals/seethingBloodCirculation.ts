import { ManualItem } from '../../../types';
import { taintedEruption } from '../../techniques/blood/manual/3/taintedEruption';
import { clottedBarrier } from '../../techniques/blood/1/clottedBarrier';
import { congeal } from '../../techniques/blood/1/congeal';
import { profaneResonance } from '../../techniques/blood/3/profaneResonance';
import { consumeCorruption } from '../../techniques/blood/1/consumeCorruption';
import { bleedingMark } from '../../techniques/blood/2/bleedingMark';
import { corruptExcess } from '../../techniques/blood/3/corruptExcess';

export const seethingBloodCirculationManual: ManualItem = {
  name: 'Seething Blood Circulation',
  icon: taintedEruption.icon,
  realm: 'qiCondensation',
  kind: 'manual',
  highlightTechnique: taintedEruption.name,
  style: {
    name: 'Seething Blood Circulation',
    stances: [
      {
        name: 'Seal the Basin',
        stance: [
          clottedBarrier.name,
          congeal.name,
          profaneResonance.name,
          congeal.name,
          consumeCorruption.name,
        ],
        stanceRule: { kind: 'opener', position: 0 },
      },
      {
        name: 'Fill the Cistern',
        stance: [
          congeal.name,
          bleedingMark.name,
          taintedEruption.name,
          taintedEruption.name,
          taintedEruption.name,
        ],
        stanceRule: {
          kind: 'conditional',
          blocks: [{ conditions: [{ condition: 'Lifeforce Corruption', check: '==', value: 9 }] }],
          rootOperator: 'AND',
        },
      },
      {
        name: 'Break the Rim',
        stance: [
          congeal.name,
          corruptExcess.name,
          corruptExcess.name,
          corruptExcess.name,
          taintedEruption.name,
        ],
        stanceRule: { kind: 'rotation', position: 0 },
      },
    ],
  },
  description:
    'Blood cultivators have long suffered under the weight of prejudice, and not without reason. Many of its fighting styles are said to be needlessly self-destructive, and encourage those who practice such arts to lose any sense of self-preservation, leading them to the darker sides of cultivation. However, the strength such styles can impart is undeniable, and as such it attracts a constant stream of eager new practitioners.',
  stacks: 1,
  rarity: 'qitouched',
};

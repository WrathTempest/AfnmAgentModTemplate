import { ManualItem } from '../../../types';
import { crimsonSafeguard } from '../../techniques/blood/manual/6/crimsonSafeguard';
import { clottedBarrier } from '../../techniques/blood/1/clottedBarrier';
import { congeal } from '../../techniques/blood/1/congeal';
import { crimsonAmplification } from '../../techniques/blood/6/crimsonAmplification';
import { ritualisticAmplification } from '../../techniques/blood/5/ritualisticAmplification';
import { consumeCorruption } from '../../techniques/blood/1/consumeCorruption';
import { profaneVitality } from '../../techniques/blood/2/profaneVitality';
import { profaneResonance } from '../../techniques/blood/3/profaneResonance';
import { profaneBarrage } from '../../techniques/blood/1/profaneBarrage';
import { profaneEnhancement } from '../../techniques/blood/6/profaneEnhancement';
import { scarletEngorgement } from '../../techniques/blood/5/scarletEngorgement';
import { bleedingMark } from '../../techniques/blood/2/bleedingMark';
import { profaneStability } from '../../techniques/blood/5/profaneStability';
import { profaneExchange } from '../../techniques/blood/3/profaneExchange';
import { crimsonPerfection } from '../../techniques/blood/3/crimsonPerfection';
import { ritualOfRegeneration } from '../../techniques/blood/3/ritualOfRegeneration';
import { ritualOfDeflection } from '../../techniques/blood/5/ritualOfDeflection';
import { ritualOfWounding } from '../../techniques/blood/2/ritualOfWounding';
import { ritualOfDestruction } from '../../techniques/blood/4/ritualOfDestruction';
import { ritualOfEvisceration } from '../../techniques/blood/6/ritualOfEviseration';

export const outerWatchBloodGuardManual: ManualItem = {
  name: 'Outer Watch Blood Guard',
  icon: crimsonSafeguard.icon,
  realm: 'lifeFlourishing',
  kind: 'manual',
  highlightTechnique: crimsonSafeguard.name,
  style: {
    name: 'Outer Watch Blood Guard',
    stances: [
      {
        name: 'Leave the Watchhouse',
        stance: [
          clottedBarrier.name,
          congeal.name,
          crimsonAmplification.name,
          congeal.name,
          ritualisticAmplification.name,
          congeal.name,
          crimsonSafeguard.name,
          consumeCorruption.name,
        ],
        stanceRule: { kind: 'opener', position: 0 },
      },
      {
        name: 'Keep the Litter Level',
        stance: [
          crimsonSafeguard.name,
          profaneVitality.name,
          congeal.name,
          profaneResonance.name,
          profaneBarrage.name,
          profaneEnhancement.name,
          congeal.name,
          scarletEngorgement.name,
        ],
        stanceRule: { kind: 'opener', position: 1 },
      },
      {
        name: 'Stanch the Wound',
        stance: [
          congeal.name,
          clottedBarrier.name,
          bleedingMark.name,
          congeal.name,
          profaneStability.name,
          profaneExchange.name,
          crimsonSafeguard.name,
          congeal.name,
        ],
        stanceRule: { kind: 'opener', position: 2 },
      },
      {
        name: 'Cover the Bearers',
        stance: [
          congeal.name,
          crimsonPerfection.name,
          ritualOfRegeneration.name,
          ritualOfDeflection.name,
          ritualOfWounding.name,
          ritualOfDestruction.name,
          ritualOfEvisceration.name,
          crimsonSafeguard.name,
        ],
        stanceRule: { kind: 'rotation', position: 0 },
      },
    ],
  },
  description:
    'The physicians of the Outer Watch could set a broken back or draw the splinters of a shattered rib from a lung, provided the wounded cultivator lived long enough to reach them. Against the larger beasts of the Jade Forest that was a considerable proviso. This discipline grew out of their work with the patrols. A succession of blood screens takes the worst of each impact in turn, giving a guard struck full in the chest the chance to draw another breath.',
  stacks: 1,
  rarity: 'qitouched',
};

import { ManualItem } from '../../../types';
import { martialDaze } from '../../techniques/fist/manual/2/martialDaze';
import { aggressiveAdvance } from '../../techniques/fist/2/aggressiveAdvance';
import { backstep } from '../../techniques/fist/2/backstep';
import { visualiseVictory } from '../../techniques/fist/2/visualiseVictory';
import { craneStance } from '../../techniques/fist/1/craneStance';
import { flashingFootwork } from '../../techniques/fist/2/flashingFootwork';
import { combatMeditation } from '../../techniques/fist/2/combatMeditation';
import { crashingMountain } from '../../techniques/fist/2/crashingMountain';
import { sealMeridian } from '../../techniques/fist/1/sealMeridian';

export const stepsOfTheEmptySleeveManual: ManualItem = {
  name: 'Steps of the Empty Sleeve',
  icon: martialDaze.icon,
  realm: 'meridianOpening',
  kind: 'manual',
  highlightTechnique: martialDaze.name,
  style: {
    name: 'Steps of the Empty Sleeve',
    stances: [
      {
        name: 'Show the Sleeve',
        stance: [
          aggressiveAdvance.name,
          backstep.name,
          aggressiveAdvance.name,
          visualiseVictory.name,
        ],
        stanceRule: { kind: 'opener', position: 0 },
      },
      {
        name: 'Give Ground',
        stance: [craneStance.name, flashingFootwork.name, backstep.name, combatMeditation.name],
        stanceRule: { kind: 'opener', position: 1 },
      },
      {
        name: 'Turn at the Heel',
        stance: [flashingFootwork.name, backstep.name, martialDaze.name, crashingMountain.name],
        stanceRule: { kind: 'rotation', position: 0 },
      },
      {
        name: 'Close the Meridian',
        stance: [flashingFootwork.name, backstep.name, visualiseVictory.name, sealMeridian.name],
        stanceRule: {
          kind: 'conditional',
          blocks: [{ conditions: [{ condition: 'Flow', check: '<', value: 11 }] }],
          rootOperator: 'AND',
        },
      },
    ],
  },
  description:
    'Ying Meihua herself was said to have been a master of both dance and death. Such elegance is captured within the fist arts, where practitioners learn to move with light, flowing footwork that confounds opponents and creates openings for decisive strikes. This manual captures the essence of her style. Dart in and out of combat with effortless grace, leave your adversaries bewildered and vulnerable. Then, crush them with a swift and devastating blow.',
  stacks: 1,
  rarity: 'qitouched',
};

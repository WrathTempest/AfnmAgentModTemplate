import { ManualItem } from '../../../types';
import { flowState } from '../../techniques/fist/manual/4/flowState';
import { turtleInfusion } from '../../techniques/fist/4/turtleInfusion';
import { craneStance } from '../../techniques/fist/1/craneStance';
import { backstep } from '../../techniques/fist/2/backstep';
import { visualiseVictory } from '../../techniques/fist/2/visualiseVictory';
import { retreatingFlash } from '../../techniques/fist/4/retreatingFlash';
import { focusBlast } from '../../techniques/fist/2/focusBlast';
import { spinningKick } from '../../techniques/fist/3/spinningKick';
import { flashingFootwork } from '../../techniques/fist/2/flashingFootwork';
import { sacrificialThrow } from '../../techniques/fist/3/sacrificialThrow';

export const turningHeelFootworkManual: ManualItem = {
  name: 'Turning Heel Footwork',
  icon: flowState.icon,
  realm: 'coreFormation',
  kind: 'manual',
  highlightTechnique: flowState.name,
  style: {
    name: 'Turning Heel Footwork',
    stances: [
      {
        name: 'Tread Lightly',
        stance: [
          turtleInfusion.name,
          craneStance.name,
          backstep.name,
          flowState.name,
          visualiseVictory.name,
          retreatingFlash.name,
        ],
        stanceRule: { kind: 'opener', position: 0 },
      },
      {
        name: 'Turning Heel',
        stance: [
          flowState.name,
          focusBlast.name,
          spinningKick.name,
          spinningKick.name,
          spinningKick.name,
          spinningKick.name,
        ],
        stanceRule: { kind: 'rotation', position: 0 },
      },
      {
        name: 'Recover the Footing',
        stance: [
          turtleInfusion.name,
          flowState.name,
          backstep.name,
          craneStance.name,
          flashingFootwork.name,
          sacrificialThrow.name,
        ],
        stanceRule: {
          kind: 'conditional',
          blocks: [{ conditions: [{ condition: 'Flow', check: '<', value: 5 }] }],
          rootOperator: 'AND',
        },
      },
      {
        name: 'Throw from Stillness',
        stance: [
          spinningKick.name,
          spinningKick.name,
          spinningKick.name,
          spinningKick.name,
          flowState.name,
          sacrificialThrow.name,
        ],
        stanceRule: {
          kind: 'conditional',
          blocks: [
            {
              conditions: [
                { condition: 'Deadly Focus', check: '>', value: 0 },
                { condition: 'Momentum', check: '>', value: 0 },
              ],
            },
          ],
          rootOperator: 'OR',
        },
      },
      {
        name: 'Throw on the Turn',
        stance: [
          spinningKick.name,
          spinningKick.name,
          spinningKick.name,
          spinningKick.name,
          visualiseVictory.name,
          sacrificialThrow.name,
        ],
        stanceRule: {
          kind: 'conditional',
          blocks: [
            {
              conditions: [
                { condition: 'Deadly Focus', check: '<', value: 1 },
                { condition: 'Momentum', check: '>', value: 0 },
              ],
            },
          ],
          rootOperator: 'OR',
        },
      },
    ],
  },
  description:
    'Ying Meihua was not powerful because she was born with extraordinary talent or a prodigious constitution. Instead, it was her mind that set her apart from the rest. Where others saw chaos, she saw patterns, patterns she studied and studied until she could replicate them in battle herself. Each of her stances was clean, precise, flowing into the next over and over to build to an overwhelming crescendo. This manual captures that essence. Complex, sure, but also devastating when executed properly.',
  stacks: 1,
  rarity: 'qitouched',
};

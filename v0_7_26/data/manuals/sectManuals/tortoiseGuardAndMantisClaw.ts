import { ManualItem } from '../../../types';
import { mantisInfusion } from '../../techniques/fist/manual/5/mantisInfusion';
import { turtleInfusion } from '../../techniques/fist/4/turtleInfusion';
import { craneStance } from '../../techniques/fist/1/craneStance';
import { perfectDodge } from '../../techniques/fist/5/perfectDodge';
import { aggressiveAdvance } from '../../techniques/fist/2/aggressiveAdvance';
import { flashingFootwork } from '../../techniques/fist/2/flashingFootwork';
import { retreatingFlash } from '../../techniques/fist/4/retreatingFlash';
import { rippleFist } from '../../techniques/fist/1/rippleFist';
import { concentrateForce } from '../../techniques/fist/5/concentrateForce';
import { sacrificialThrow } from '../../techniques/fist/3/sacrificialThrow';
import { goldenTigerStrike } from '../../techniques/fist/5/goldenTigerStrike';
import { backstep } from '../../techniques/fist/2/backstep';
import { focusBlast } from '../../techniques/fist/2/focusBlast';
import { targetPressurepoint } from '../../techniques/fist/5/targetPressurepoint';
import { rendingClaw } from '../../techniques/fist/3/rendingClaw';

export const tortoiseGuardAndMantisClawManual: ManualItem = {
  name: 'Tortoise Guard and Mantis Claw',
  icon: mantisInfusion.icon,
  realm: 'pillarCreation',
  kind: 'manual',
  highlightTechnique: mantisInfusion.name,
  style: {
    name: 'Tortoise Guard and Mantis Claw',
    stances: [
      {
        name: 'Under the Shell',
        stance: [
          turtleInfusion.name,
          craneStance.name,
          perfectDodge.name,
          aggressiveAdvance.name,
          craneStance.name,
          flashingFootwork.name,
          retreatingFlash.name,
        ],
        stanceRule: { kind: 'opener', position: 0 },
      },
      {
        name: 'Test the Reach',
        stance: [
          turtleInfusion.name,
          flashingFootwork.name,
          rippleFist.name,
          rippleFist.name,
          rippleFist.name,
          concentrateForce.name,
          sacrificialThrow.name,
        ],
        stanceRule: { kind: 'opener', position: 1 },
      },
      {
        name: 'Drive from Cover',
        stance: [
          turtleInfusion.name,
          perfectDodge.name,
          concentrateForce.name,
          flashingFootwork.name,
          goldenTigerStrike.name,
          craneStance.name,
          sacrificialThrow.name,
        ],
        stanceRule: { kind: 'opener', position: 2 },
      },
      {
        name: 'Mantis on the Reed',
        stance: [
          mantisInfusion.name,
          backstep.name,
          perfectDodge.name,
          focusBlast.name,
          flashingFootwork.name,
          targetPressurepoint.name,
          rendingClaw.name,
        ],
        stanceRule: { kind: 'rotation', position: 0 },
      },
      {
        name: 'Withdraw the Claw',
        stance: [
          turtleInfusion.name,
          perfectDodge.name,
          flashingFootwork.name,
          concentrateForce.name,
          goldenTigerStrike.name,
          aggressiveAdvance.name,
          retreatingFlash.name,
        ],
        stanceRule: {
          kind: 'conditional',
          blocks: [
            {
              conditions: [
                { condition: 'Flow', check: '<', value: 21 },
                { condition: 'Ripple Force', check: '<', value: 40 },
              ],
            },
          ],
          rootOperator: 'OR',
        },
      },
      {
        name: 'Skim the Water',
        stance: [
          turtleInfusion.name,
          perfectDodge.name,
          flashingFootwork.name,
          goldenTigerStrike.name,
          aggressiveAdvance.name,
          aggressiveAdvance.name,
          retreatingFlash.name,
        ],
        stanceRule: {
          kind: 'conditional',
          blocks: [{ conditions: [{ condition: 'Flow', check: '<', value: 21 }] }],
          rootOperator: 'AND',
        },
      },
    ],
  },
  description:
    'The tortoise is said to be wise and aged, slow and careful. Yet age brings cunning and careful does not mean passive. Many elders have emulated Progenitor Ying Meihua by studying beasts to glean new insights for Fist affinity techniques, and since her ascension, the turtle and tortoise have become prevalent research subjects. True, they lack the raw edge of the Tiger or Dragon, but their defensive capabilities reign supreme. When the tortoise strikes, it does so only when fully ready, each blow carrying the weight of perfect preparation.',
  stacks: 1,
  rarity: 'qitouched',
};

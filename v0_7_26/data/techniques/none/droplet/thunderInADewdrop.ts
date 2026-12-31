import { pearlState } from '../../../vfx/states/combatStates';
import { thunderVfx } from '../../../vfx/techniques/thunder';
import cascadeIcon from '../../../../assets/techniques/none/thunderInADewdrop.png';
import { Buff, Technique } from '../../../../types';

export const thunderPearl: Buff = {
  vfxState: pearlState,
  vfx: [thunderVfx],
  name: 'Thunder Pearl',
  icon: cascadeIcon,
  type: 'none',
  isDroplet: true,
  canStack: false,
  stacks: 1,
  stats: undefined,
  initialState: {
    damageDealt: '0',
    damageThreshold: 'target.maxhp * 0.25',
  },
  stateTooltip: '<num>{damageDealt}</num> / <num>{damageThreshold}</num> damage dealt',
  tooltip:
    "Increase the damage you deal by {amplifier.percent} until you have dealt bonus damage equal to <num>25%</num> of the enemy's max health. Then remove this buff.",
  techniqueAmplifierEffects: [
    {
      trigger: {
        kind: 'condition',
        condition: 'damageDealt < damageThreshold',
      },
      amplifier: { value: 1.5, stat: undefined },
      appliesTo: ['damage'],
      effects: [
        {
          kind: 'setState',
          key: 'damageDealt',
          mode: 'add',
          value: { value: 1, stat: undefined, eqn: 'modifiedAmount' },
          cantUpgrade: true,
        },
      ],
    },
  ],
  afterTechniqueEffects: [
    {
      kind: 'negate',
      condition: {
        kind: 'condition',
        condition: 'damageDealt >= damageThreshold',
      },
    },
  ],
};

export const thunderInADewdrop: Technique = {
  name: 'Thunder in a Dewdrop',
  realm: 'coreFormation',
  icon: cascadeIcon,
  type: 'none',
  noneType: 'Dry Well',
  disableCrystalDrop: true,
  maxInstances: 1,
  dropletCost: 2,
  effects: [
    {
      kind: 'buffSelf',
      buff: thunderPearl,
      amount: { value: 1, stat: undefined },
      cantUpgrade: true,
    },
  ],
};

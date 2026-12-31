import { shadowVfx } from '../../../../vfx/techniques/shadow';
import { corrosionState } from '../../../../vfx/states/combatStates';
import { Buff } from '../../../../../types';

import icon from '../../../../../assets/techniques/none/Corrosion.png';

/**
 * Corrosion is the enemy-facing half of the Shadow school's corruption economy.
 * Where Shadow Sickness corrodes the caster (self-damage as a fraction of the
 * caster's own max HP), Corrosion is a stacking corrupt damage-over-time on the
 * enemy that scales off the caster's power, so it stays threatening against the
 * enemy's much larger HP pool. Applied as a debuff, its damageSelf resolves
 * against the applying entity's power.
 */
export const corrosion: Buff = {
  vfxState: corrosionState,
  vfx: [shadowVfx],
  name: 'Corrosion',
  icon: icon,
  canStack: true,
  stats: undefined,
  onRoundEffects: [
    {
      kind: 'damageSelf',
      amount: {
        value: 0.1,
        stat: 'power',
        scaling: 'stacks',
      },
      damageType: 'corrupt',
    },
  ],
  stacks: 1,
};

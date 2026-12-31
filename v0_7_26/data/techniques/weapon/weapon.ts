import { weaponVfx } from '../../vfx/techniques/weapon';
import { Buff } from '../../../types/buff';
import { flag } from '../../../util/flag';

import icon from '../../../assets/techniques/weapon/metalShard.png';
import fragmentIcon from '../../../assets/techniques/weapon/metalFragment.png';
import magnetizedIcon from '../../../assets/techniques/weapon/magnetizedMetal.png';
import polarizationIcon from '../../../assets/techniques/weapon/puppetPolarization.png';

export const dancingWeaponFlag = 'Dancing Weapon';
export const dancingWeaponTooltip: string =
  'A <name>Dancing Weapon</name> consumes <name>Metal Shards</name> to attack. Each time it consumes a <name>Metal Shard</name>, you gain <num>1</num> stack of <name>Storm of Steel</name>.';

export const puppetFlag = 'Puppet';

export const metalShard: Buff = {
  vfx: [weaponVfx],
  name: 'Metal Shard',
  icon: icon,
  canStack: true,
  stats: undefined,
  effectHint: 'Spent to activate certain Weapon techniques',
  stacks: 1,
  combatImage: {
    image: icon,
    position: 'scatter',
  },
  cantUpgrade: true,
};

export const metalFragment: Buff = {
  name: 'Metal Fragment',
  icon: fragmentIcon,
  canStack: true,
  stats: undefined,
  tooltip: 'Every <num>3</num> stacks are merged into <num>1</num> {buff}.',
  onStackGainEffects: [
    {
      kind: 'merge',
      sourceStacks: {
        value: 3,
        stat: undefined,
      },
      targetBuff: metalShard,
      targetStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
  cantUpgrade: true,
};

export const magnetizedMetal: Buff = {
  vfx: [weaponVfx],
  name: 'Magnetized Metal',
  icon: magnetizedIcon,
  canStack: true,
  stats: undefined,
  effectHint: 'Spent to activate certain Weapon techniques',
  stacks: 1,
  combatImage: {
    image: magnetizedIcon,
    position: 'scatter',
  },
  cantUpgrade: true,
};

export const puppetPolarizationBuff: Buff = {
  name: 'Puppet Polarization',
  icon: polarizationIcon,
  canStack: true,
  stats: undefined,
  effectHint:
    'Increases <name>Puppet</name> damage interception by <num>5%</num>. At the end of each round lose a stack.',
  onRoundEffects: [
    {
      kind: 'add',
      amount: {
        value: -1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
  type: 'weapon',
  cantUpgrade: true,
};

export const puppetPolarizationInversionBuff: Buff = {
  name: 'Puppet Polarization: Inversion',
  icon: polarizationIcon,
  canStack: true,
  stats: undefined,
  effectHint:
    'Decreases <name>Puppet</name> damage interception by <num>5%</num>. At the end of each round lose a stack.',
  onRoundEffects: [
    {
      kind: 'add',
      amount: {
        value: -1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
  type: 'weapon',
  cantUpgrade: true,
};

export const puppetPolarizationAbsorbEqn = `min(${flag(puppetPolarizationBuff.name)}, 1) * 5 + min(${flag(puppetPolarizationInversionBuff.name)}, 1) * -5`;

export const temperedTrigger = 'Temper';
export const weaponReuseTrigger = 'weaponReuse';

import { Buff, Technique } from '../../../../types';
import { flag } from '../../../../util/flag';
import iconAttack from '../../../../assets/techniques/soul/RoleAttacker.png';
import iconDefend from '../../../../assets/techniques/soul/RoleDefender.png';

const roleAttacker: Buff = {
  name: 'Role: Attacker',
  icon: iconAttack,
  canStack: false,
  stats: {
    damageBoost: {
      value: 90,
      stat: undefined,
    },
    barrierBoost: {
      value: -90,
      stat: undefined,
    },
    healingBoost: {
      value: -90,
      stat: undefined,
    },
    temphpBoost: {
      value: -90,
      stat: undefined,
    },
  },
  stacks: 1,
};

const roleDefender: Buff = {
  name: 'Role: Defender',
  icon: iconDefend,
  canStack: false,
  stats: {
    damageBoost: {
      value: -90,
      stat: undefined,
    },
    barrierBoost: {
      value: 50,
      stat: undefined,
    },
    healingBoost: {
      value: 50,
      stat: undefined,
    },
  },
  stacks: 1,
};

export const roleAssignment: Technique = {
  name: 'Role Assignment',
  icon: iconAttack,
  type: 'none',
  noneType: 'Soul',
  realm: 'lifeFlourishing',
  tooltip:
    'Grant yourself <name>Role: Defender</name> and your allies <name>Role: Attacker</name>. If you already have <name>Role: Defender</name>, then flip the roles.',
  effects: [
    // Cleanup
    {
      kind: 'consumeSelf',
      buff: roleAttacker,
      amount: {
        value: 1,
        stat: undefined,
      },
      targeting: 'all',
    },
    {
      kind: 'consumeSelf',
      buff: roleDefender,
      amount: {
        value: 1,
        stat: undefined,
      },
      targeting: 'all',
    },

    // Self buff
    {
      kind: 'buffSelf',
      condition: {
        kind: 'condition',
        condition: `original_${flag(roleDefender.name)} == 0`,
      },
      buff: roleDefender,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'buffSelf',
      condition: {
        kind: 'condition',
        condition: `original_${flag(roleDefender.name)} == 1`,
      },
      buff: roleAttacker,
      amount: {
        value: 1,
        stat: undefined,
      },
    },

    // Ally buff
    {
      kind: 'buffSelf',
      condition: {
        kind: 'condition',
        condition: `original_${flag(roleDefender.name)} == 1`,
      },
      buff: roleDefender,
      amount: {
        value: 1,
        stat: undefined,
      },
      targeting: 'party',
    },
    {
      kind: 'buffSelf',
      condition: {
        kind: 'condition',
        condition: `original_${flag(roleDefender.name)} == 0`,
      },
      buff: roleAttacker,
      amount: {
        value: 1,
        stat: undefined,
      },
      targeting: 'party',
    },
  ],
};

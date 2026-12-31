import type { EquipmentSetBonus } from '../../../types/item';
import type { Buff } from '../../../types/buff';
import wardIcon from '../../../assets/item/talisman/mountainWardensSeal.png';

export const mountainWardensSetBuff: Buff = {
  name: "Mountain Warden's Regalia",
  icon: wardIcon,
  stacks: 1,
  canStack: false,
  stats: {},
  initialState: { leviedHealth: '0' },
  tooltip:
    'After each technique, if the enemy has no barrier, they take <name>True Damage</name> equal to <num>10%</num> of their current health, then gain barrier equal to <num>twice</num> that amount.',
  afterTechniqueEffects: [
    {
      kind: 'setState',
      key: 'leviedHealth',
      value: {
        value: 1,
        stat: undefined,
        eqn: 'target.barrier <= 0 && target.hp > 0 ? floor(target.hp * 0.1) : 0',
      },
    },
    {
      kind: 'damage',
      condition: { kind: 'condition', condition: 'leviedHealth > 0' },
      damageType: 'true',
      amount: { value: 1, stat: undefined, eqn: 'leviedHealth' },
    },
    {
      kind: 'barrier',
      targeting: 'enemy',
      condition: { kind: 'condition', condition: 'leviedHealth > 0' },
      amount: { value: 2, stat: undefined, eqn: 'leviedHealth' },
    },
  ],
};

export const mountainWardensSetBonus: EquipmentSetBonus = {
  name: 'Mountain Warden',
  requiredItems: ["Mountain Warden's Robe", "Mountain Warden's Seal", "Mountain Warden's Staff"],
  bonuses: [{ pieces: 3, buff: mountainWardensSetBuff }],
};

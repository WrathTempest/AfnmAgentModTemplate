import { ArcCombatImage, Buff, Technique } from '../../../../../types';
import icon from '../../../../../assets/techniques/weapon/myriadBlade1.png';
import tier2Icon from '../../../../../assets/techniques/weapon/myriadBlade2.png';
import tier3Icon from '../../../../../assets/techniques/weapon/myriadBlade3.png';
import tier4Icon from '../../../../../assets/techniques/weapon/myriadBlade4.png';
import tier5Icon from '../../../../../assets/techniques/weapon/myriadBlade5.png';
import formation4 from '../../../../../assets/techniques/weapon/myriadFormation4.png';
import formation5 from '../../../../../assets/techniques/weapon/myriadFormation5.png';
import centralSword from '../../../../../assets/techniques/weapon/myriadCentralSword.png';
import { flag } from '../../../../../util/flag';
import { createPowerUpgradeMap } from '../../../mastery/createUpgradeMap';
import { dancingWeaponFlag, metalShard, temperedTrigger } from '../../weapon';

const bladeCombatImage: ArcCombatImage = {
  image: icon,
  position: 'arc',
  overheadAim: true,
  scaleExpression: '1 + 0.03 * max(0, myriadEdge - 1)',
  maxScale: 2.5,
};

export const myriadBlade: Buff = {
  name: 'Myriad Blade',
  icon,
  type: 'weapon',
  canStack: false,
  stats: undefined,
  stacks: 1,
  flag: dancingWeaponFlag,
  buffType: dancingWeaponFlag,
  initialState: { temper: '0', myriadEdge: '0', bladeActive: '0' },
  tooltip:
    'After each technique consume <num>1</num> {consumeSelf.buff} per <num>3</num> <name>Myriad Edge</name> to deal {damage.amount} damage per <name>Myriad Edge</name>. If there is not enough {consumeSelf.buff}, lose <num>1</num> <name>Myriad Edge</name> instead. When no <name>Myriad Edge</name> remains, this weapon breaks.<br /><br />This is a <name>Dancing Weapon</name>.<br />',
  stateTooltip:
    '<name>Myriad Edge</name>: <num>{myriadEdge}</num><br /><name>Temper</name>: <num>+{temper}</num><br />Each <name>Temper</name> increases the damage of the weapon by <num>10%</num>.',
  additionalTooltip: `The weapon's attacks gain additional effects based on <name>Myriad Edge</name> thresholds:
    <br /><num>11+</num> Deal <num>25%</num> more damage.
    <br /><num>21+</num> Deal <num>50%</num> more damage.
    <br /><num>31+</num> Deal <num>75%</num> more damage.
    <br /><num>41+</num> Deal <num>75%</num> more damage. After each attack, gain <num>1</num> <name>Temper</name>.`,
  iconBadgeValue: { value: 1, stat: undefined, eqn: 'myriadEdge' },
  afterTechniqueEffects: [
    {
      kind: 'setState',
      key: 'bladeActive',
      mode: 'set',
      value: {
        value: 1,
        stat: undefined,
        eqn: `${flag(metalShard.name)} >= ceil(myriadEdge / 3) and myriadEdge > 0`,
      },
    },
    {
      kind: 'consumeSelf',
      buff: metalShard,
      amount: { value: 1, stat: undefined, eqn: 'ceil(myriadEdge / 3)' },
      condition: { kind: 'condition', condition: 'bladeActive > 0' },
    },
    {
      kind: 'damage',
      amount: {
        value: 0.4,
        stat: 'power',
        upgradeKey: 'power',
        eqn: 'myriadEdge * (myriadEdge >= 31 ? 1.75 : myriadEdge >= 21 ? 1.5 : myriadEdge >= 11 ? 1.25 : 1)',
        customScaling: { multiplier: 0.1, scaling: 'temper' },
      },
      condition: { kind: 'condition', condition: 'bladeActive > 0' },
    },
    {
      kind: 'trigger',
      triggerKey: temperedTrigger,
      amount: { value: 1, stat: undefined },
      condition: { kind: 'condition', condition: 'bladeActive > 0 && myriadEdge >= 41' },
    },
    {
      kind: 'setState',
      key: 'myriadEdge',
      mode: 'add',
      value: { value: -1, stat: undefined },
      condition: { kind: 'condition', condition: 'bladeActive == 0' },
    },
    { kind: 'negate', condition: { kind: 'condition', condition: 'myriadEdge <= 0' } },
  ],
  triggeredBuffEffects: [
    {
      trigger: temperedTrigger,
      triggerOnSelfTick: true,
      effects: [
        { kind: 'setState', key: 'temper', mode: 'add', value: { value: 1, stat: undefined } },
      ],
    },
  ],
  priority: -5,
  combatImage: bladeCombatImage,
  combatImageByState: {
    key: 'myriadEdge',
    tiers: [
      { minimum: 11, image: { ...bladeCombatImage, image: tier2Icon } },
      { minimum: 21, image: { ...bladeCombatImage, image: tier3Icon } },
      {
        minimum: 31,
        image: {
          ...bladeCombatImage,
          image: tier4Icon,
          formationImage: formation4,
          weaponImage: centralSword,
        },
      },
      {
        minimum: 41,
        image: {
          ...bladeCombatImage,
          image: tier5Icon,
          formationImage: formation5,
          weaponImage: centralSword,
        },
      },
    ],
  },
};

export const forgeMyriadBlade: Technique = {
  name: 'Forge Myriad Blade',
  icon,
  type: 'weapon',
  realm: 'pillarCreation',
  disableCrystalDrop: true,
  maxInstances: 1,
  tooltip:
    'Consume all your <name>Dancing Weapons</name> to create a <name>Myriad Blade</name>. It inherits their <name>Temper</name> and <name>Myriad Edge</name>. Each consumed weapon adds <num>1</num> <name>Myriad Edge</name>. Each distinct weapon type, including <name>Myriad Blade</name>, adds <num>2</num> more.',
  effects: [
    {
      kind: 'buffSelf',
      buff: myriadBlade,
      amount: { value: 1, stat: undefined },
      consumeGroup: {
        group: dancingWeaponFlag,
        stateKeys: ['temper', 'myriadEdge'],
        countKey: 'myriadEdge',
        bonusPerDistinctIngredient: 2,
      },
    },
  ],
  upgradeMasteries: { basePower: createPowerUpgradeMap('power', 'empowered') },
};

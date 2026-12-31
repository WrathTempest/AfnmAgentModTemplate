import type { Buff, EnemyEntity, Technique } from '../../../types';
import image from '../../../assets/monster/heavenfall/vault-custodian.png';
import biteIcon from '../../../assets/monster/techniques/attack2.png';
import shellIcon from '../../../assets/monster/techniques/block3.png';
import ramIcon from '../../../assets/monster/techniques/attackBig3.png';
import ventIcon from '../../../assets/monster/techniques/buff1.png';
import { pillarFragment } from '../../items/treasure/pillarFragment';
import { marbledBone } from '../../items/material/bone';
import { marbledHide } from '../../items/material/hide';
import { spiritCoreMap } from '../../items/material/spiritCore';
import vaultCustodianOffensiveImageAsset from '../../../assets/monster/heavenfall/vault-custodian-offensive.png';
import vaultCustodianHitImageAsset from '../../../assets/monster/heavenfall/vault-custodian-hit.png';

const ramTrigger = 'vaultCustodian.ram';
const ramMultiplier = 1.5;
const maximumStoredHealthFraction = 0.4;

const bracedShell: Buff = {
  name: 'Braced Shell',
  icon: shellIcon,
  canStack: false,
  stacks: 1,
  stats: { dr: { value: 45, stat: undefined } },
};

const exposedVault: Buff = {
  name: 'Exposed Vault',
  icon: ventIcon,
  canStack: false,
  stacks: 1,
  stats: {
    vulnerability: { value: 50, stat: undefined },
    weakness: { value: 35, stat: undefined },
  },
  onRoundEffects: [{ kind: 'negate' }],
};

const drivingForce: Buff = {
  name: 'Driving Force',
  icon: ramIcon,
  canStack: false,
  stacks: 1,
  stats: undefined,
  initialState: { storedDamage: '0' },
  tooltip: `Store health damage dealt, up to <num>${maximumStoredHealthFraction * 100}%</num> of your opponent's max health.<br><name>Armoured Ram</name> deals {triggered.damage.amount.value} times the stored damage as additional damage, then removes this buff.`,
  stateTooltip: 'Additional ram damage: {triggered.damage.amount}',
  iconBadgeValue: { value: ramMultiplier, stat: undefined, eqn: 'storedDamage' },
  triggeredBuffEffects: [
    {
      trigger: 'damageHp',
      effects: [
        {
          kind: 'setState',
          key: 'storedDamage',
          value: {
            value: 1,
            stat: undefined,
            eqn: `min(target.maxhp * ${maximumStoredHealthFraction}, storedDamage + damage)`,
          },
        },
      ],
    },
    {
      trigger: ramTrigger,
      effects: [
        {
          kind: 'damage',
          condition: { kind: 'condition', condition: 'storedDamage > 0' },
          // Stored health damage already includes power and critical scaling.
          amount: {
            value: ramMultiplier,
            stat: undefined,
            eqn: 'storedDamage',
            keepEqnForTooltip: true,
          },
        },
        { kind: 'negate' },
      ],
    },
  ],
};

const bronzeJaws: Technique = {
  name: 'Bronze Jaws',
  icon: biteIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 1.8, stat: 'power' } }],
};

const closeShell: Technique = {
  name: 'Close the Shell',
  icon: shellIcon,
  type: 'none',
  effects: [
    { kind: 'buffSelf', buff: bracedShell, amount: { value: 1, stat: undefined } },
    { kind: 'buffSelf', buff: drivingForce, amount: { value: 1, stat: undefined } },
  ],
};

const armouredRam: Technique = {
  name: 'Armoured Ram',
  icon: ramIcon,
  type: 'none',
  tooltip: 'Release <name>Driving Force</name>, then deal {damage.amount} damage.',
  effects: [
    { kind: 'trigger', triggerKey: ramTrigger, amount: { value: 1, stat: undefined } },
    { kind: 'damage', amount: { value: 2, stat: 'power' } },
  ],
};

const openShell: Technique = {
  name: 'Open the Shell',
  icon: ventIcon,
  type: 'none',
  effects: [
    {
      kind: 'consumeSelf',
      buff: drivingForce,
      amount: { value: 1, stat: undefined, scaling: drivingForce.name },
    },
    {
      kind: 'consumeSelf',
      buff: bracedShell,
      amount: { value: 1, stat: undefined, scaling: bracedShell.name },
    },
    { kind: 'buffSelf', buff: exposedVault, amount: { value: 1, stat: undefined } },
  ],
};

// Health damage during the two-round advance charges the ram. Barrier,
// temporary health and mitigation deny that charge. The third round exposes
// the vault for a counterattack while the Custodian's own damage is reduced.
// Visuals: Vault Custodian, squat stone tortoise, bronze overlapping shell plates, chest strapped to its back, teal joint light, treasure tortoise, bronze construct, vault guardian
export const vaultCustodian: EnemyEntity = {
  name: 'Vault Custodian',
  image,
  hitImage: { image: vaultCustodianHitImageAsset, scale: 1.1692, imageOffset: { x: 21, y: 59 } },
  offensiveImage: {
    image: vaultCustodianOffensiveImageAsset,
    scale: 1.1154,
    imageOffset: { x: 45, y: 0 },
  },
  imageScale: 1.3,
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'veryhard+++',
  battleLength: 'verylong',
  stances: [
    {
      name: 'Sealed Shell',
      techniques: [
        closeShell,
        bronzeJaws,
        bronzeJaws,
        bronzeJaws,
        bronzeJaws,
        bronzeJaws,
        bronzeJaws,
      ],
    },
    {
      name: 'Driving Ram',
      techniques: [
        bronzeJaws,
        bronzeJaws,
        bronzeJaws,
        bronzeJaws,
        bronzeJaws,
        bronzeJaws,
        armouredRam,
      ],
    },
    {
      name: 'Open Shell',
      techniques: [
        openShell,
        bronzeJaws,
        bronzeJaws,
        bronzeJaws,
        bronzeJaws,
        bronzeJaws,
        bronzeJaws,
      ],
    },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'Sealed Shell' },
    { kind: 'single', stance: 'Driving Ram' },
    { kind: 'single', stance: 'Open Shell' },
  ],
  rotationOverrides: [],
  drops: [
    { item: pillarFragment, amount: 1, chance: 0.7 },
    { item: spiritCoreMap.pillarCreation, amount: 1, chance: 1 },
    { item: marbledBone, amount: 1, chance: 0.5 },
    { item: marbledHide, amount: 1, chance: 0.5 },
  ],
  imageOffset: { x: 0, y: 35 },
};

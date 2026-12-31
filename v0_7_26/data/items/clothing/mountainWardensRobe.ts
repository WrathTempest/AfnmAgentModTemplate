import type { ClothingItem } from '../../../types/item';
import type { Buff } from '../../../types/buff';
import { getClothingDefense } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import { mountainWardensSetBonus } from '../sets/mountainWardensRegalia';
import { harmonyStatUpgrade, harmonyStacksStep } from '../../../util/harmonyUpgradeHelpers';
import robeIcon from '../../../assets/item/clothing/mountainWardensRobe.png';

export const wardensResolve: Buff = {
  name: "Warden's Resolve",
  icon: robeIcon,
  canStack: true,
  stacks: 1,
  stats: {
    damageBoost: { value: 1, stat: undefined, scaling: 'stacks', upgradeKey: 'resolveStrength' },
    dr: { value: 1, stat: undefined, scaling: 'stacks', upgradeKey: 'resolveStrength' },
  },
  onRoundEffects: [
    {
      kind: 'multiply',
      amount: {
        value: -0.5,
        stat: undefined,
      },
    },
  ],
};

const wardensEndurance: Buff = {
  name: "Warden's Endurance",
  icon: robeIcon,
  canStack: false,
  stats: {},
  stacks: 1,
  tooltip:
    "Reduce damage taken by {damageInterceptor.percent}. Each time you take <name>Normal Damage</name> to your health, gain {triggered.buffSelf.amount} of <name>Warden's Resolve</name>.",
  damageInterceptorEffects: [
    {
      damageModifier: {
        kind: 'reduce',
        percent: 15,
        percentScaling: { value: 1, stat: undefined, upgradeKey: 'enduranceReduction' },
      },
    },
  ],
  triggeredBuffEffects: [
    {
      trigger: 'takeDamage-normal',
      effects: [
        {
          kind: 'buffSelf',
          buff: wardensResolve,
          amount: { value: 1, stat: undefined, upgradeKey: 'resolveStacks' },
        },
      ],
    },
  ],
};

export const mountainWardensRobe: ClothingItem = {
  kind: 'clothing',
  name: "Mountain Warden's Robe",
  icon: robeIcon,
  description:
    'The great mountains of the sect have long been a source of power, but also a source of great danger. Few in the world can face a beast of the seventh realm or higher. It is those beasts, bloated and loathesome with the qi of such high places that the mountain wardens were formed to repel. Simple power was never enough to perform such a feat, so they turned to darker arts. Techniques and weapons designed to attack the qi and soul of their opponents. It is said that the knowledge to do this was brought be a stranger in the night, with eyes like the blackest depths of the cosmos.',
  realm: 'pillarCreation',
  rarity: 'incandescent',
  stacks: 1,
  valueTier: 0,
  minimumPotential: 6,
  upgradeHarmonies: {
    forge: harmonyStatUpgrade('enduranceReduction', 'Damage Reduction'),
    resonance: harmonyStatUpgrade('resolveStrength', "Warden's Resolve Strength"),
    inscription: harmonyStacksStep('resolveStacks', "Warden's Resolve", 13),
  },
  setBonus: mountainWardensSetBonus,
  charisma: getClothingCharisma('pillarCreation', 1.2),
  stats: { defense: getClothingDefense('pillarCreation', 1.2) },
  buffs: [{ buff: wardensEndurance, buffStacks: { value: 1, stat: undefined } }],
};

export const mountainWardensRobeVI: ClothingItem = {
  ...mountainWardensRobe,
  name: "Mountain Warden's Robe (VI)",
  realm: 'lifeFlourishing',
  upgradedFrom: mountainWardensRobe,
  minimumPotential: 7,
  charisma: getClothingCharisma('lifeFlourishing', 1.2),
  stats: { defense: getClothingDefense('lifeFlourishing', 1.2) },
  buffs: [
    {
      buff: {
        ...wardensEndurance,
        damageInterceptorEffects: [
          {
            damageModifier: {
              kind: 'reduce',
              percent: 20,
              percentScaling: { value: 1, stat: undefined, upgradeKey: 'enduranceReduction' },
            },
          },
        ],
        triggeredBuffEffects: [
          {
            trigger: 'takeDamage-normal',
            effects: [
              {
                kind: 'buffSelf',
                buff: {
                  ...wardensResolve,
                  stats: {
                    damageBoost: {
                      value: 1.5,
                      stat: undefined,
                      scaling: 'stacks',
                      upgradeKey: 'resolveStrength',
                    },
                    dr: {
                      value: 1.5,
                      stat: undefined,
                      scaling: 'stacks',
                      upgradeKey: 'resolveStrength',
                    },
                  },
                },
                amount: { value: 1, stat: undefined, upgradeKey: 'resolveStacks' },
              },
            ],
          },
        ],
      },
      buffStacks: { value: 1, stat: undefined },
    },
  ],
};

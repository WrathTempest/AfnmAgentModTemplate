import { getFlatHealth } from '../../../util/battleLengthToTTK';
import { ClothingItem } from '../../../types';
import { Buff } from '../../../types/buff';
import { getClothingDefense } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import { harmonyStacksStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';

import icon from '../../../assets/item/clothing/voidPlate.png';

// Void Carapace: armor that externalizes its stored void pressure as a combat barrier.
//
// At combat start, the compressed void in the metal releases outward as barrier HP
// and applies Void Integrity stacks, which grant barrierMitigation and protection.
//
// Void Integrity stacks decay by 1 each round — UNLESS the barrier is at full capacity.
// Keeping the barrier intact preserves the armor's internal lattice and all its bonuses.
// Let it break and the stacks bleed out, taking the mitigation and protection with them.
//
// Pairs with barrier-regenerating artefacts and builds that can sustain the barrier pool.
// Anti-synergy with barrier-ignoring builds that let HP take all the hits.

const maxBarrier = Math.floor(getFlatHealth('lifeFlourishing', 'Early') * 0.18);

// ── Void Integrity inner buff ─────────────────────────────────────────────────

const voidIntegrity: Buff = {
  name: 'Void Integrity',
  icon,
  canStack: true,
  stats: {
    barrierMitigation: {
      value: 2,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  onRoundEffects: [
    {
      kind: 'add',
      amount: { value: -1, stat: undefined },
      condition: {
        kind: 'condition',
        condition: 'barrier < maxbarrier',
        tooltip: 'if your barrier is not full, ',
      },
    },
  ],
  stacks: 1,
};

const voidIntegrityPlus: Buff = {
  ...voidIntegrity,
  name: 'Void Integrity+',
  stats: {
    barrierMitigation: {
      value: 2,
      stat: undefined,
      scaling: 'stacks',
    },
  },
};

const voidIntegrityS: Buff = {
  ...voidIntegrity,
  name: 'Void Integrity S',
  stats: {
    barrierMitigation: {
      value: 2,
      stat: undefined,
      scaling: 'stacks',
    },
  },
};

// ── Items ─────────────────────────────────────────────────────────────────────

const description =
  'Armor worked from the carapaces of void beasts taken from the lowest levels of the Shugou Chasm. The shells of beasts that survive at that depth are denser than anything that can be forged, and armorers who know how to work them are scarce. However, the technique of externalizing the void pressure into the qi projection that provides a barrier to its wearer is more common knowledge, and many have attempted to replicate it with other materials. The results are invariably inferior, but the concept has seen widespread use in various forms.';

export const voidPlate: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 0.65),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 1.2),
    maxbarrier: maxBarrier,
  },
  buffs: [
    {
      buff: {
        name: 'Void Carapace',
        icon,
        canStack: false,
        stats: undefined,
        onCombatStartEffects: [
          {
            kind: 'barrier',
            amount: { value: 0.6, stat: 'maxbarrier' },
          },
          {
            kind: 'buffSelf',
            buff: voidIntegrity,
            amount: { value: 8, stat: undefined },
          },
        ],
        stacks: 1,
      },
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Void Carapace',
  description,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};

export const voidPlatePlus: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 0.75),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 1.4),
    maxbarrier: maxBarrier,
  },
  buffs: [
    {
      buff: {
        name: 'Void Carapace+',
        icon,
        canStack: false,
        stats: undefined,
        onCombatStartEffects: [
          {
            kind: 'barrier',
            amount: { value: 0.65, stat: 'maxbarrier' },
          },
          {
            kind: 'buffSelf',
            buff: voidIntegrityPlus,
            amount: { value: 10, stat: undefined },
          },
        ],
        stacks: 1,
      },
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Void Carapace+',
  description,
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const voidPlateS: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 0.85),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 1.6),
    maxbarrier: maxBarrier,
  },
  buffs: [
    {
      buff: {
        name: 'Void Carapace S',
        icon,
        canStack: false,
        stats: undefined,
        onCombatStartEffects: [
          {
            kind: 'barrier',
            amount: { value: 0.7, stat: 'maxbarrier' },
          },
          {
            kind: 'buffSelf',
            buff: voidIntegrityS,
            amount: { value: 12, stat: undefined, upgradeKey: 'voidIntegrityStacks' },
          },
        ],
        stacks: 1,
      },
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Void Carapace S',
  description,
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  upgradeHarmonies: {
    enhancingEcho: harmonyStatUpgrade('stats_defense', 'Armour'),
    resonance: harmonyStatUpgrade('stats_maxbarrier', 'Max Barrier'),
    eccentricDecree: harmonyStatUpgrade('stats_charisma', 'Charisma'),
    forge: harmonyStacksStep('voidIntegrityStacks', voidIntegrityS.name, 3),
  },
};

export const voidPlates = [voidPlate, voidPlatePlus, voidPlateS];

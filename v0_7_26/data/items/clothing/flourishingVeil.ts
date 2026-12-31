import { Buff, ClothingItem } from '../../../types';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { getClothingDefense } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import iconAsset from '../../../assets/item/clothing/FlourishingVeil.png';

const makeVeilBuff = (healAmount: number, name: string, upgradeKey?: string): Buff => ({
  name,
  icon: iconAsset,
  canStack: false,
  stats: undefined,
  afterTechniqueEffects: [
    { kind: 'heal', amount: { value: healAmount, stat: 'power', upgradeKey } },
  ],
  stacks: 1,
});

const makeSurgeBuff = (healAmount: number, name: string, upgradeKey?: string): Buff => ({
  name,
  icon: iconAsset,
  canStack: false,
  tooltip: `Each time you take damage, if your health is below <num>40%</num>, heal for {heal.amount} health and remove this buff.`,
  condition: { kind: 'condition', condition: 'hp < maxhp * 0.4' },
  removeOnConditionFailed: false,
  stats: undefined,
  triggeredBuffEffects: [
    {
      trigger: 'takeDamage',
      effects: [
        {
          kind: 'heal',
          amount: {
            value: healAmount,
            stat: 'power',
            upgradeKey,
          },
        },
        {
          kind: 'negate',
        },
      ],
    },
  ],
  stacks: 1,
});

const veilBuff = makeVeilBuff(0.08, 'Flourishing Veil');
const surgeBuff = makeSurgeBuff(2.0, 'Flourishing Surge');

const veilBuffPlus = makeVeilBuff(0.1, 'Flourishing Veil+');
const surgeBuffPlus = makeSurgeBuff(2.8, 'Flourishing Surge+');

const veilBuffS = makeVeilBuff(0.12, 'Flourishing Veil S', 'veilHeal');
const surgeBuffS = makeSurgeBuff(3.5, 'Flourishing Surge S', 'surgeHeal');

const description =
  'Woven from the compressed cores of the four great beasts of the peak of the Yanshi Yun island, this veil is lighter than it looks and is filled with an ever-present revitalising warmth. Wearing it, wounds close in the blink of an eye, from minor scrapes to the most severe of injuries. It is said that in the days of the Azurite, these were kept for use by battlefield medics, who would rush into a fray to drape the veil briefly over a fallen comrade to get them back on their feet. Such use, however, brings its own risks as the qi drain on the wearer is immense and can cause more damage than the wounds themselves if used too long or too often.';

export const flourishingVeil: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 1.0),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 0.5),
    barrierMitigation: 8,
  },
  name: 'Flourishing Veil',
  description,
  icon: iconAsset,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
  buffs: [
    { buff: veilBuff, buffStacks: { value: 1, stat: undefined } },
    { buff: surgeBuff, buffStacks: { value: 1, stat: undefined } },
  ],
};

export const flourishingVeilPlus: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 1.3),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 0.5),
    barrierMitigation: 12,
  },
  name: 'Flourishing Veil+',
  description,
  icon: iconAsset,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
  buffs: [
    { buff: veilBuffPlus, buffStacks: { value: 1, stat: undefined } },
    { buff: surgeBuffPlus, buffStacks: { value: 1, stat: undefined } },
  ],
};

export const flourishingVeilS: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 1.6),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 0.5),
    barrierMitigation: 16,
  },
  name: 'Flourishing Veil S',
  description,
  icon: iconAsset,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  upgradeHarmonies: {
    enhancingEcho: harmonyStatUpgrade('stats_defense', 'Armour'),
    alchemical: harmonyStatUpgrade('stats_barrierMitigation', 'Barrier Effectiveness'),
    resonance: harmonyStatUpgrade('stats_charisma', 'Charisma'),
    forge: harmonyStatUpgrade('veilHeal', 'Flourishing Veil Heal'),
    inscription: harmonyStatUpgrade('surgeHeal', 'Flourishing Surge Heal'),
  },
  buffs: [
    { buff: veilBuffS, buffStacks: { value: 1, stat: undefined } },
    { buff: surgeBuffS, buffStacks: { value: 1, stat: undefined } },
  ],
};

export const flourishingVeils = [flourishingVeil, flourishingVeilPlus, flourishingVeilS];

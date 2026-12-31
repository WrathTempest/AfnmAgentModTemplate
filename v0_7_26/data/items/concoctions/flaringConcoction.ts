import { Buff, ConcoctionItem } from '../../../types';
import iconAsset from '../../../assets/item/concoction/FlaringConcoction.png';

const buff: Buff = {
  name: 'Flaming Whirlwind',
  icon: iconAsset,
  canStack: true,
  stats: undefined,
  onRoundEffects: [
    {
      kind: 'damageSelf',
      amount: {
        value: 1.5,
        stat: 'power',
        scaling: 'stacks',
        isItem: true,
      },
    },
    {
      kind: 'add',
      amount: {
        value: -1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
};

export const flaringConcoction: ConcoctionItem = {
  kind: 'concoction',
  effects: [
    {
      kind: 'buffTarget',
      buff: buff,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
  ],
  name: 'Flaring Concoction',
  description:
    "A spirit-forged phial that imprisons a fragment of raging flame, refined through an ancient alchemical art lost to time. It is said the fire within was tempered through countless cycles of qi condensation and bound by sealing scripts etched with runes no longer remembered by the mortal world. Though the method has faded into legend, its power endures—restless, seething, and unwilling to be contained. Even holding it's vessel is to feel one's skin char under its oppressive heat. Should the seal falter, the imprisoned blaze will erupt like a wrathful spirit unchained, devouring all in its path.",
  icon: iconAsset,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
};

export const flaringConcoctionPlus: ConcoctionItem = {
  kind: 'concoction',
  effects: [
    {
      kind: 'buffTarget',
      buff: buff,
      amount: {
        value: 4,
        stat: undefined,
      },
    },
  ],
  name: 'Flaring Concoction+',
  description:
    "A spirit-forged phial that imprisons a fragment of raging flame, refined through an ancient alchemical art lost to time. It is said the fire within was tempered through countless cycles of qi condensation and bound by sealing scripts etched with runes no longer remembered by the mortal world. Though the method has faded into legend, its power endures—restless, seething, and unwilling to be contained. Even holding it's vessel is to feel one's skin char under its oppressive heat. Should the seal falter, the imprisoned blaze will erupt like a wrathful spirit unchained, devouring all in its path.",
  icon: iconAsset,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
};

export const flaringConcoctionS: ConcoctionItem = {
  kind: 'concoction',
  effects: [
    {
      kind: 'buffTarget',
      buff: buff,
      amount: {
        value: 6,
        stat: undefined,
      },
    },
  ],
  name: 'Flaring Concoction S',
  description:
    "A spirit-forged phial that imprisons a fragment of raging flame, refined through an ancient alchemical art lost to time. It is said the fire within was tempered through countless cycles of qi condensation and bound by sealing scripts etched with runes no longer remembered by the mortal world. Though the method has faded into legend, its power endures—restless, seething, and unwilling to be contained. Even holding it's vessel is to feel one's skin char under its oppressive heat. Should the seal falter, the imprisoned blaze will erupt like a wrathful spirit unchained, devouring all in its path.",
  icon: iconAsset,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
};

export const flaringConcoctions = [flaringConcoction, flaringConcoctionPlus, flaringConcoctionS];

import { Buff, MountItem } from '../../../types';
import { getMountSpeed } from '../../../util/getMountSpeed';
import iconAsset from '../../../assets/item/mount/burningEmberLotus.png';

const mountBuff: Buff = {
  name: 'Ember Lotus',
  icon: iconAsset,
  canStack: false,
  stats: {
    healingBoost: {
      value: 15,
      stat: undefined,
    },
  },
  onRoundEffects: [
    {
      kind: 'heal',
      amount: {
        value: 1.3,
        stat: 'artefactpower',
      },
    },
  ],
  stacks: 1,
};

export const burningEmberLotus: MountItem = {
  kind: 'mount',
  speed: getMountSpeed('pillarCreation', 'Late', 0.9),
  masteryPoints: 75,
  buffs: [{ buff: mountBuff, buffStacks: { value: 1, stat: undefined } }],
  name: 'Burning Ember Lotus',
  description:
    "Fashioned after one of the most ubiquitous herbs used amongst their civilization, the burning ember lotus has inscribed channels that gathers the world's scattered yang flame energies. The collected energies are channeled through countless nodes and converted into life energies for the rider. Used commonly by female riders so as to further their understanding of the yang side of flame, both for the explosive power and stunning healing properties. As a last ditch resort, it was also a tool for stabilizing heavily injured cultivators until true treatment could be rendered, although some records show that men who were forced to use this method were often ostracized.",
  icon: iconAsset,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
  customTransform: 'translate3d(0px, 35px, 0) scaleX(-1)',
};

export const burningEmberLotuses = [burningEmberLotus];

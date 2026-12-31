import { CombatPillItem, Realm, realmToTier } from '../../../../types';
import { getToxicity } from '../../../../util/getToxicity';
import { bloomSaturation } from '../../../mine/yuMai/bloomSaturation';
import iconAsset from '../../../../assets/item/pill/BloomPhoenixPillV.png';
import { tr } from '../../../../util/translation';

const createPill = (realm: Realm, endure: number, saturation: number): CombatPillItem => {
  return {
    pillKind: 'combat',
    oncePerFight: true,
    toxicity: getToxicity(realm, 0.6),
    effects: [
      {
        kind: 'buffSelf',
        buff: {
          name: `Bloom Phoenix Pill (${realmToTier[realm]})`,
          icon: iconAsset,
          canStack: false,
          stats: undefined,
          stacks: 1,
          endurePercent: endure,
          tooltip: tr(
            `Upon receiving fatal damage restore health to <num>{num}%</num> of max health and become immune to all damage except <name>True Damage</name> until the end of the round. Then, remove this buff.`,
            { num: endure },
          ),
        },
        amount: {
          value: 1,
          stat: undefined,
        },
      },
      {
        kind: 'buffSelf',
        buff: bloomSaturation,
        amount: {
          value: saturation,
          stat: undefined,
        },
      },
    ],
    kind: 'pill',
    name: `Bloom Phoenix Pill (${realmToTier[realm]})`,
    description:
      'A pill deeply infused with the corruption of the bloom. So deep, in fact, that it can animate a body that would otherwise fall. Powerful though such a pill may be, taking such bloom saturation into oneself is a path that leads many to madness and decay, and beyond into yet darker arts.',
    icon: iconAsset,
    stacks: 1,
    rarity: 'incandescent',
    realm: realm,
  };
};

export const bloomPhoenixPillV = createPill('pillarCreation', 1, 15);
export const bloomPhoenixPillVI = createPill('lifeFlourishing', 50, 15);

export const bloomPhoenixPills = [bloomPhoenixPillV, bloomPhoenixPillVI];

import { TalismanItem } from '../../../types/item';
import { Realm, realmToTier, realms } from '../../../types/realm';
import { shadowResistance } from '../../mine/shadowSickness';
import { harmonyStacksStep } from '../../../util/harmonyUpgradeHelpers';

import icon from '../../../assets/item/talisman/yinyingDelverTalisman.png';

export const yinyingDelverTalismans: TalismanItem[] = realms.map((e, i) => ({
  kind: 'talisman',
  buffs: [
    {
      buff: shadowResistance,
      buffStacks: {
        value: (i - 2) * 2,
        stat: undefined,
      },
    },
  ],
  name: `Yinying Delver Talisman (${realmToTier[e]})`,
  description:
    'This talisman is inscribed with an intricate formation that grants the bearer resistance against the corrupting energies of the Yinying Mine.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: e,
}));

export const yinyingDelverTalismanMap: Record<Realm, TalismanItem> = yinyingDelverTalismans.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, TalismanItem>,
);

export const yinyingDelverTalismansPlus: TalismanItem[] = realms.map((e, i) => ({
  kind: 'talisman',
  buffs: [
    {
      buff: shadowResistance,
      buffStacks: {
        value: (i - 1) * 3,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  name: `Yinying Delver Talisman+ (${realmToTier[e]})`,
  description:
    'This talisman is inscribed with an intricate formation that grants the bearer resistance against the corrupting energies of the Yinying Mine.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: e,
  upgradeHarmonies: {
    resonance: harmonyStacksStep('stacks', shadowResistance.name, 3),
  },
}));

export const yinyingDelverTalismanPlusMap: Record<Realm, TalismanItem> =
  yinyingDelverTalismansPlus.reduce(
    (map, e) => {
      map[e.realm] = e;
      return map;
    },
    {} as Record<Realm, TalismanItem>,
  );

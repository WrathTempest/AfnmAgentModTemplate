import { Buff } from '../../../types/buff';

import icon from '../../../assets/item/talisman/protectionTalisman.png';
import { getScaledStat } from '../../../util/entityUtils';
import { expectedDefensePerSkin } from '../../../types/stat';
import { TalismanItem } from '../../../types/item';
import { harmonyStacksStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { Realm, realmToTier, realms } from '../../../types/realm';
import { tr } from '../../../util/translation';

const createBuff = (realm: Realm): Buff => ({
  name: `Protection Talisman (${realmToTier[realm]})`,
  icon: icon,
  canStack: true,
  stats: {
    defense: {
      value: Math.floor(getScaledStat(realm, 'Early', expectedDefensePerSkin) * 5),
      stat: undefined,
    },
  },
  onRoundEffects: [
    {
      kind: 'add',
      amount: {
        value: -1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
});

export const protectionTalismans: TalismanItem[] = realms.map((e) => ({
  kind: 'talisman',
  buffs: [
    {
      buff: createBuff(e),
      buffStacks: {
        value: 5,
        stat: undefined,
      },
    },
  ],
  name: `Protection Talisman (${realmToTier[e]})`,
  displayName: tr(`Aegis Talisman (${realmToTier[e]})`),
  description: 'A talisman that enhances the wearers defences for as long as the talisman has qi.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: e,
}));

export const protectionTalismanMap: Record<Realm, TalismanItem> = protectionTalismans.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, TalismanItem>,
);

const createBuffPlus = (realm: Realm): Buff => ({
  name: `Protection Talisman+ (${realmToTier[realm]})`,
  icon: icon,
  canStack: true,
  stats: {
    defense: {
      value: Math.floor(getScaledStat(realm, 'Early', expectedDefensePerSkin) * 7),
      stat: undefined,
    },
  },
  onRoundEffects: [
    {
      kind: 'add',
      amount: {
        value: -1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
});

export const protectionTalismansPlus: TalismanItem[] = realms.map((e) => ({
  kind: 'talisman',
  buffs: [
    {
      buff: createBuffPlus(e),
      buffStacks: {
        value: 5,
        stat: undefined,
      },
    },
  ],
  name: `Protection Talisman+ (${realmToTier[e]})`,
  displayName: tr(`Aegis Talisman+ (${realmToTier[e]})`),
  description: 'A talisman that enhances the wearers defences for as long as the talisman has qi.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: e,
}));

export const protectionTalismanPlusMap: Record<Realm, TalismanItem> =
  protectionTalismansPlus.reduce(
    (map, e) => {
      map[e.realm] = e;
      return map;
    },
    {} as Record<Realm, TalismanItem>,
  );

const createBuffS = (realm: Realm): Buff => ({
  name: `Protection Talisman S (${realmToTier[realm]})`,
  icon: icon,
  canStack: true,
  stats: {
    defense: {
      value: Math.floor(getScaledStat(realm, 'Early', expectedDefensePerSkin) * 9),
      stat: undefined,
      upgradeKey: 'defense',
    },
  },
  onRoundEffects: [
    {
      kind: 'add',
      amount: {
        value: -1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
});

export const protectionTalismansS: TalismanItem[] = realms.map((e) => ({
  kind: 'talisman',
  buffs: [
    {
      buff: createBuffS(e),
      buffStacks: {
        value: 5,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  name: `Protection Talisman S (${realmToTier[e]})`,
  displayName: tr(`Aegis Talisman S (${realmToTier[e]})`),
  description: 'A talisman that enhances the wearers defences for as long as the talisman has qi.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: e,
  upgradeHarmonies: {
    forge: harmonyStatUpgrade('defense', 'Armour', { threshold: 3, percent: 10 }),
    resonance: harmonyStacksStep('stacks', createBuffS(e).name, 4, {
        step: 1,
        tooltip: 'Increase stacks gained on combat start by <num>{change}</num>',
      }),
  },
}));

export const protectionTalismanSMap: Record<Realm, TalismanItem> = protectionTalismansS.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, TalismanItem>,
);

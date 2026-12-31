import { describe, expect, test } from 'vitest';
import { cloneDeep } from 'lodash';
import { applyHarmonyAugment } from '../../util/harmonyAugment';
import { diaoGianInsigniasSMap } from './talisman/diaoGianInsignia';
import { yingMeihuaInsigniasSMap } from './talisman/yingMeihuaInsignia';
import { luBuLinInsigniasSMap } from './talisman/luBuLinInsignia';
import { teJinshuInsigniasSMap } from './talisman/teJinshuInsignia';
import { ruGongInsigniasSMap } from './talisman/ruGongInsignia';
import { dongTiangInsigniasSMap } from './talisman/dongTiangInsignia';
import { diaoGianSashesSMap } from './clothing/diaoGianSash';
import { yingMeihuaSashesSMap } from './clothing/yingMeihuaSash';
import { luBuLinSashesSMap } from './clothing/luBuLinSash';
import { teJinshuSashesSMap } from './clothing/teJinshuSash';
import { ruGongSashesSMap } from './clothing/ruGongSash';
import { dongTiangSashesSMap } from './clothing/dongTiangSash';
import type { Realm } from '../../types';
import type { ClothingItem, TalismanItem } from '../../types/item';

// Harmonies are declared on the Sublime tier only, and the Core Formation
// recipe is the one that can reach it. A harmony whose `upgradeKey` matches no
// tagged field silently does nothing, so every declared entry is exercised for
// a real numeric change rather than merely asserted to exist.
const craftRealm: Realm = 'coreFormation';

type FestivalItem = TalismanItem | ClothingItem;

const festivalItems: { label: string; item: FestivalItem }[] = [
  { label: 'Diao Gian Insignia S', item: diaoGianInsigniasSMap[craftRealm] },
  { label: 'Ying Meihua Insignia S', item: yingMeihuaInsigniasSMap[craftRealm] },
  { label: 'Lu Bu Lin Insignia S', item: luBuLinInsigniasSMap[craftRealm] },
  { label: 'Te Jinshu Insignia S', item: teJinshuInsigniasSMap[craftRealm] },
  { label: 'Ru Gong Insignia S', item: ruGongInsigniasSMap[craftRealm] },
  { label: 'Dong Tiang Insignia S', item: dongTiangInsigniasSMap[craftRealm] },
  { label: 'Diao Gian Sash S', item: diaoGianSashesSMap[craftRealm] },
  { label: 'Ying Meihua Sash S', item: yingMeihuaSashesSMap[craftRealm] },
  { label: 'Lu Bu Lin Sash S', item: luBuLinSashesSMap[craftRealm] },
  { label: 'Te Jinshu Sash S', item: teJinshuSashesSMap[craftRealm] },
  { label: 'Ru Gong Sash S', item: ruGongSashesSMap[craftRealm] },
  { label: 'Dong Tiang Sash S', item: dongTiangSashesSMap[craftRealm] },
];

/** A clone tagged with the harmony but NOT yet upgraded. This is the baseline to
 *  diff against: comparing to the raw item would count the `harmonyAugment` field
 *  itself as a change and pass even when the upgrade did nothing. */
const taggedWith = (item: FestivalItem, type: string): FestivalItem => {
  const clone = cloneDeep(item);
  clone.harmonyAugment = { type, quality: 12 } as FestivalItem['harmonyAugment'];
  return clone;
};

/** Apply one harmony type at a quality high enough to clear any threshold. */
const augmentedWith = (item: FestivalItem, type: string): FestivalItem => {
  const augmented = taggedWith(item, type);
  applyHarmonyAugment(augmented);
  return augmented;
};

describe.each(festivalItems)('$label harmonies', ({ item }) => {
  test('applying each declared harmony changes the item', () => {
    for (const type of Object.keys(item.upgradeHarmonies ?? {})) {
      const before = JSON.stringify(taggedWith(item, type));
      const after = JSON.stringify(augmentedWith(item, type));

      expect({ type, changed: after !== before }).toEqual({ type, changed: true });
    }
  });

});

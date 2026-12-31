import type { StoredStyle } from '../../types/entity';
import type { SectDisciple } from '../../types/sect';
import { itemMap } from '../../data/items/items';
import { groupItemsGrid, groupTechniquesGrid } from '../../util/groupItems';
import { guidanceEquipmentStock } from './guidanceBuild';
import { guidanceTechniquePool } from './guidanceData';

type Profile = NonNullable<SectDisciple['guidance']>;
export type GuidanceOffer = NonNullable<Profile['favourPurchases']>[number];

export const guidanceAllowance = 12;
export const remainingFavour = (profile: Profile) =>
  guidanceAllowance - (profile.favourPurchases ?? []).reduce((sum, entry) => sum + entry.cost, 0);

export function guidanceOffers(disciple: SectDisciple, profile: Profile): GuidanceOffer[] {
  const known = new Set(profile.knownTechniques.map(({ name }) => name));
  const gear = profile.equipmentPool ?? [];
  const owned = new Set(gear.map(({ name }) => name));
  const includeMount = gear.some(({ name }) => itemMap[name]?.kind === 'mount');
  const { items } = guidanceEquipmentStock(disciple, includeMount);
  const offers: GuidanceOffer[] = [];
  // Use the same ordering as the technique picker and shop. CSS wraps each realm into rows.
  const pool = guidanceTechniquePool(disciple);
  const techniques = groupTechniquesGrid(pool, pool.length, ({ name }) => !known.has(name));
  for (const technique of techniques.rows.flat()) {
    const primary = Array.isArray(technique.type)
      ? technique.type.includes(disciple.school)
      : technique.type === disciple.school;
    offers.push({
      kind: 'technique',
      name: technique.name,
      cost: (primary ? 2 : 3) + Number(technique.realm === disciple.realm),
    });
  }
  const equipment = groupItemsGrid(items, items.length, disciple.realm, 'all');
  for (const item of equipment.rows.flat()) {
    if (!owned.has(item.name)) offers.push({ kind: 'equipment', name: item.name, cost: 3 });
  }
  return offers;
}

export function buyGuidanceOffer(
  disciple: SectDisciple,
  profile: Profile,
  choice: GuidanceOffer,
): Profile {
  const offer = guidanceOffers(disciple, profile).find(
    (entry) => entry.kind === choice.kind && entry.name === choice.name,
  );
  if (!offer || offer.cost > remainingFavour(profile)) return profile;
  const entry = { name: offer.name };
  return {
    ...profile,
    favourPurchases: [...(profile.favourPurchases ?? []), offer],
    ...(offer.kind === 'technique'
      ? { knownTechniques: [...profile.knownTechniques, entry] }
      : { equipmentPool: [...(profile.equipmentPool ?? []), entry] }),
  };
}

export function guidancePurchaseInUse(
  profile: Profile,
  styles: StoredStyle[],
  purchase: GuidanceOffer,
) {
  if (purchase.kind === 'technique') {
    return [profile.style, ...styles].some((style) =>
      style.stances.some((stance) => stance.techniques.includes(purchase.name)),
    );
  }
  const gear = profile.equipment;
  return (
    !!gear &&
    [gear.clothing, gear.mount, ...gear.talismans, ...gear.artefacts].some(
      (item) => item?.name === purchase.name,
    )
  );
}

export function refundGuidancePurchase(
  profile: Profile,
  styles: StoredStyle[],
  purchase: GuidanceOffer,
): Profile {
  const purchases = profile.favourPurchases;
  if (!purchases?.includes(purchase) || guidancePurchaseInUse(profile, styles, purchase))
    return profile;
  return {
    ...profile,
    favourPurchases: purchases.filter((entry) => entry !== purchase),
    ...(purchase.kind === 'technique'
      ? { knownTechniques: profile.knownTechniques.filter(({ name }) => name !== purchase.name) }
      : { equipmentPool: profile.equipmentPool?.filter(({ name }) => name !== purchase.name) }),
  };
}

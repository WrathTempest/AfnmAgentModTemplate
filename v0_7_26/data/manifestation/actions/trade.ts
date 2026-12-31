import { tr } from '../../../util/translation';
import { itemMap } from '../../../data/items/items';
import type {
  ManifestationAction,
  ManifestationActionResult,
} from './actionTypes';
import type { ShopBuilding } from '../../../types/location';
import { buildingNameFor, findBuilding, pickFrom, pickLine, rollCritical, rollSuccess } from './shared';

export const tradeAction: ManifestationAction = {
  kind: 'trade',
  aspect: 'creativity',
  weight: 0.8,
  precheck: (ctx) =>
    !!(findBuilding(ctx.location, 'market') ?? findBuilding(ctx.location, 'favourExchange')),
  resolve(ctx): ManifestationActionResult | null {
    const market = findBuilding(ctx.location, 'market') as ShopBuilding | undefined;
    const favourExchange = findBuilding(ctx.location, 'favourExchange') as
      | ShopBuilding
      | undefined;
    const candidate = market ?? favourExchange;
    if (!candidate) return null;
    const pool = candidate.itemPool?.[ctx.playerRealm] ?? [];
    if (pool.length === 0) return null;
    const pick = pickFrom(ctx.rng, pool);
    if (!pick) return null;
    const itemName = pick.name;
    const itemCost =
      (itemMap[pick.name] && 'cost' in itemMap[pick.name]
        ? (itemMap[pick.name] as { cost?: number }).cost
        : undefined) ?? 1;
    const sellPrice = Math.max(1, Math.floor(itemCost * 0.4));
    const success = rollSuccess(ctx, 'creativity');
    const critical = success && rollCritical(ctx, 'creativity');
    const building = buildingNameFor(candidate, 'a stall');
    const vars = { item: itemName, building, price: sellPrice };
    return {
      text: pickLine(ctx,
        critical
          ? [
              tr('Sold a {item} at {building} for {price} stones to a passing collector who paid double the asking on a whim.', vars, 'manifestation-log'),
              tr('Caught a noble\'s eye at {building} with a single demonstration of the {item} and walked away with {price} stones and an invitation to court.', vars, 'manifestation-log'),
              tr('Sold the {item} at {building} on a bidding war between two merchants and the price climbed past {price} stones before either could blink.', vars, 'manifestation-log'),
              tr('Sold a {item} at {building} to a clever buyer who realised the worth before the keeper did, paying {price} stones in pure gold leaf.', vars, 'manifestation-log'),
              tr('Parted with a {item} at {building} for {price} stones plus a sealed favour from a buyer they had only that moment learned was watching.', vars, 'manifestation-log'),
            ]
          : success
          ? [
              tr('Sold a {item} at {building} for {price} stones after talking the keeper up twice.', vars, 'manifestation-log'),
              tr('Unloaded a {item} at {building} on a buyer who needed it badly and paid {price} for the favour.', vars, 'manifestation-log'),
              tr('Walked into {building} with a {item} that had sat in their pack for weeks and walked out with {price} stones in hand.', vars, 'manifestation-log'),
              tr('Let the keeper at {building} talk themselves into buying a {item}. The price settled at {price}.', vars, 'manifestation-log'),
              tr('Caught a rival merchant\'s eye at {building} and started a bidding pair over the {item}. The keeper paid {price} just to end it.', vars, 'manifestation-log'),
              tr('Laid the {item} out on the counter at {building} between two cheaper goods and made the price look reasonable. {price} stones changed hands.', vars, 'manifestation-log'),
              tr('Brought a {item} to {building} at the right time of season and the keeper paid {price} stones inside a single minute.', vars, 'manifestation-log'),
              tr('Sold a {item} at {building} for {price} stones by demonstrating its use to a wide-eyed apprentice the keeper could not afford to disappoint.', vars, 'manifestation-log'),
              tr('Walked the {item} from stall to stall at {building} and circled back to the first keeper, who matched the best offer at {price}.', vars, 'manifestation-log'),
              tr('Sold a {item} at {building} for {price} after waiting out the keeper through three customers and two snacks.', vars, 'manifestation-log'),
            ]
          : [
              tr('Got only lowball offers for a {item} at {building} and brought it home again.', vars, 'manifestation-log'),
              tr('Pitched a {item} at {building} all afternoon and ended up giving it away for a tenth of its asking price.', vars, 'manifestation-log'),
              tr('Watched a {item} sit on the counter at {building} until they gave up and packed it away.', vars, 'manifestation-log'),
              tr('Listened to the keeper at {building} explain why a {item} sat hard to sell, for a long, patient hour.', vars, 'manifestation-log'),
              tr('Mistimed the seasonal market at {building} for a {item} and watched the keepers shake their heads in turn.', vars, 'manifestation-log'),
              tr('Dropped the {item} at {building} crossing the threshold and lost half its worth before the keeper had even looked up.', vars, 'manifestation-log'),
              tr('Pitched a {item} at {building} in the wrong dialect and had to pay a translator a stone just to be understood.', vars, 'manifestation-log'),
              tr('Priced a {item} too high at {building} and pulled it back from the counter the moment the keeper started laughing.', vars, 'manifestation-log'),
              tr('Tried to sell a {item} at {building} on the back of a story and the keeper waved them out before the first chapter ended.', vars, 'manifestation-log'),
              tr('Caught a competing seller at {building} with the same {item} on offer for less and slunk out before being noticed.', vars, 'manifestation-log'),
            ],
      ),
      success,
      critical,
      aspect: 'creativity',
    };
  },
};

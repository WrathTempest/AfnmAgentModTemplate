import { tr } from '../../../util/translation';
import { itemMap } from '../../../data/items/items';
import type {
  ManifestationAction,
  ManifestationActionResult,
} from './actionTypes';
import type { ShopBuilding } from '../../../types/location';
import { buildingNameFor, findBuilding, pickFrom, pickLine, rollCritical, rollSuccess } from './shared';

export const barterAction: ManifestationAction = {
  kind: 'barter',
  aspect: 'creativity',
  weight: 1,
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
    const fullPrice = Math.max(1, Math.floor(itemCost * (candidate.costMultiplier ?? 1)));
    const dealPrice = Math.max(1, Math.floor(fullPrice * 0.8));
    const building = buildingNameFor(candidate, 'a stall');
    const success = rollSuccess(ctx, 'creativity');
    const critical = success && rollCritical(ctx, 'creativity');
    const vars = { item: itemName, building, price: dealPrice, full: fullPrice };
    return {
      text: pickLine(ctx,
        critical
          ? [
              tr('Caught the keeper at {building} mid-yawn and bought {item} for {price} stones with the change from breakfast.', vars, 'manifestation-log'),
              tr('Solved a back-room puzzle the keeper at {building} had been stuck on for years and walked out with {item} as the reward.', vars, 'manifestation-log'),
              tr('Traded a worthless trinket and a story to the keeper at {building} for {item} and a handshake on a future favour.', vars, 'manifestation-log'),
              tr('Unmasked a counterfeit on the counter at {building} and was waved through to {item} at a token {price} stones in gratitude.', vars, 'manifestation-log'),
              tr('Matched the keeper at {building} bargaining technique for technique and walked out with {item} and a second free gift pressed into their hand.', vars, 'manifestation-log'),
            ]
          : success
          ? [
              tr('Talked the keeper at {building} down with three patient counters and walked off with {item} for {price} stones.', vars, 'manifestation-log'),
              tr('Traded a story for a story at {building} and pocketed {item} at half the asking price.', vars, 'manifestation-log'),
              tr('Stood at {building} long enough that the keeper laughed and let {item} go for {price} stones.', vars, 'manifestation-log'),
              tr('Stacked {price} stones on the counter at {building} one by one until the keeper sighed and pushed {item} across.', vars, 'manifestation-log'),
              tr('Caught a chip in {item} the keeper at {building} had overlooked and won the price down to {price} stones on the strength of it.', vars, 'manifestation-log'),
              tr('Paid {price} up front for {item} at {building} and walked out with a small extra gift pressed into their other hand.', vars, 'manifestation-log'),
              tr('Caught the keeper at {building} restocking the back room and lifted {item} off the cart for {price} before the shelves had filled.', vars, 'manifestation-log'),
              tr('Wore down two assistants in turn at {building} until the third agreed to {item} for a flat {price} stones.', vars, 'manifestation-log'),
              tr('Matched the keeper at {building} sigh for sigh over {item} and won the price at {price} by sheer endurance.', vars, 'manifestation-log'),
              tr('Let the keeper at {building} pour them tea, listened to a long complaint about a rival, and left holding {item} for {price} stones.', vars, 'manifestation-log'),
            ]
          : [
              tr('Weighed up {item} at {building} for half the morning, then set it back down and walked out into the cold.', vars, 'manifestation-log'),
              tr('Haggled with the keeper at {building} for {item} and walked out empty when the price held at {full} stones.', vars, 'manifestation-log'),
              tr('Circled {building} twice, eyeing {item}, and left when the keeper held the price firm.', vars, 'manifestation-log'),
              tr('Put coin down for {item} at {building} and watched the keeper sweep it back like fallen leaves.', vars, 'manifestation-log'),
              tr('Spotted a flaw in {item} at {building} a beat too late, after they had already counted out {full} stones.', vars, 'manifestation-log'),
              tr('Ran out of fresh arguments at {building} and watched the keeper sell {item} to the next bidder at full {full} stones.', vars, 'manifestation-log'),
              tr('Found the keeper at {building} in a sour mood and saw {item} go straight back into the locked cabinet.', vars, 'manifestation-log'),
              tr('Mistook the asking price at {building} for an opening offer and got steered out the door by a sharp word about manners.', vars, 'manifestation-log'),
              tr('Argued the wrong angle on {item} at {building} and the keeper laughed them off the counter before the third offer.', vars, 'manifestation-log'),
              tr('Left their bid for {item} at {building} on the counter and came back to find a better customer had carried it off.', vars, 'manifestation-log'),
            ],
      ),
      success,
      critical,
      aspect: 'creativity',
    };
  },
};

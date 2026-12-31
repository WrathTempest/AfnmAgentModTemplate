import { getCorruptionName } from './itemCorruption';
import Prando from 'prando';
import { getShopItemCost, isShopItemSellable } from '../components/game/getShopItemCost';
import { itemMap, items } from '../data/items/items';
import { enhancementDust } from '../data/items/technique/dust';
import { buyItemCostMap, type Item, type ItemDesc, type RecipeItem } from '../types/item';
import type { InventoryState } from '../types/reduxState';
import type { Realm } from '../types/realm';
import { realms } from '../types/realm';
import type {
  SectCalendarStamp,
  SectCommissionCraftingService,
  SectDisciple,
  SectMaterialRequestService,
  SectRank,
  SectReforgeService,
  SectServiceHistoryEntry,
  SectServiceKind,
  SectServiceOrder,
  SectState,
} from '../types/sect';
import { sectRanks } from '../types/sect';
import { buildReforgeResultItem } from '../screens/reforge/equipmentUpgradeUtils';
import { getFullItem } from './getFullItem';
import { getCompendiumMaterialNames } from './compendiumMaterialDiscovery';
import { getMaterialSourceProfile } from './materialSources';
import { getRecipeDisplayItem } from './recipeDisplayItem';
import { t } from './translation';

export const MAX_SECT_SERVICE_HISTORY = 100;
const MATERIAL_REQUEST_BULK_DISCOUNTS: ReadonlyArray<{
  minimumQuantity: number;
  multiplier: number;
}> = [
  { minimumQuantity: 50, multiplier: 0.8 },
  { minimumQuantity: 10, multiplier: 0.9 },
];
const MATERIAL_REQUEST_QUANTITY_PER_WORK_UNIT = 10;
const ENHANCEMENT_DUST_REALM_PRICE_MULTIPLIER = 0.9;

/**
 * Services use the normal item-price scale, then charge a premium for the
 * sect's labour, risk, and guaranteed access to a worker. The Favour Exchange
 * itself sells at a discounted building multiplier, so services intentionally
 * use a higher multiplier than the shop.
 */
const SECT_SERVICE_COST_MULTIPLIER = 0.8;

const serviceMinimumRank: Record<SectServiceKind, SectRank> = {
  materialRequest: 'outerDisciple',
  reforge: 'outerDisciple',
  commissionCrafting: 'outerDisciple',
};

const monthIndex = (stamp: Pick<SectCalendarStamp, 'year' | 'month'>): number =>
  stamp.year * 12 + stamp.month - 1;

// Keep three service slots when the sect has enough members, then add one per thirty disciples.
const maxActiveServiceAssignments = (state: SectState): number =>
  Math.min(state.disciples.length, Math.max(3, Math.ceil(state.disciples.length / 30)));

const stampFromMonthIndex = (index: number): SectCalendarStamp => ({
  year: Math.floor(index / 12),
  month: (index % 12) + 1,
  day: 30,
});

const addMonths = (
  stamp: Pick<SectCalendarStamp, 'year' | 'month'>,
  months: number,
): SectCalendarStamp => stampFromMonthIndex(monthIndex(stamp) + months);

const clamp = (value: number, minimum: number, maximum: number): number =>
  Math.min(maximum, Math.max(minimum, value));

const itemRealm = (item: Item): Realm => (item.realm === 'any' ? 'bodyForging' : item.realm);

const rankIndex = (rank: SectRank): number => sectRanks.indexOf(rank);

export const requiredSectRankForRealm = (realm: Realm): SectRank => {
  const index = realms.indexOf(realm);
  if (index <= realms.indexOf('meridianOpening')) return 'outerDisciple';
  if (index <= realms.indexOf('coreFormation')) return 'innerDisciple';
  return 'coreDisciple';
};

export const canRankAccessRealm = (rank: SectRank, realm: Realm): boolean =>
  rankIndex(rank) >= rankIndex(requiredSectRankForRealm(realm));

export const getSectServiceItemRealm = (item: Item): Realm => itemRealm(item);

export const groupSectServiceItems = <T extends Item>(
  items: T[],
  playerRealm: Realm,
): { realm: Realm; items: T[] }[] =>
  [...realms]
    .reverse()
    .map((realm) => ({
      realm,
      items: items
        .filter(
          (item) =>
            (item.name === enhancementDust.name ? playerRealm : getSectServiceItemRealm(item)) ===
            realm,
        )
        .sort(
          (left, right) =>
            Number(right.name === enhancementDust.name) - Number(left.name === enhancementDust.name),
        ),
    }))
    .filter((group) => group.items.length > 0);

export const isSectServiceAvailable = (rank: SectRank, kind: SectServiceKind): boolean =>
  rankIndex(rank) >= rankIndex(serviceMinimumRank[kind]);

export const getDiscoveredMaterialNames = (
  inventory: Pick<InventoryState, 'items' | 'recipes'>,
  playerRealm: Realm,
  flags: Record<string, number>,
): ReadonlySet<string> => getCompendiumMaterialNames(inventory, playerRealm, flags);

export const getSectMaterialRequestItems = (
  rank: SectRank,
  discoveredMaterialNames?: ReadonlySet<string>,
): Item[] =>
  items
    .filter((item) => item.kind === 'material' && isShopItemSellable(item))
    .filter((item) => Boolean(getMaterialSourceProfile(item.name)))
    .filter((item) => canRankAccessRealm(rank, itemRealm(item)))
    .filter((item) => !discoveredMaterialNames || discoveredMaterialNames.has(item.name))
    .sort((left, right) =>
      realms.indexOf(itemRealm(left)) - realms.indexOf(itemRealm(right)) || left.name.localeCompare(right.name),
    );

export const getSectMaterialRequestOptions = (
  rank: SectRank,
  discoveredMaterialNames?: ReadonlySet<string>,
): Item[] =>
  [...getSectMaterialRequestItems(rank, discoveredMaterialNames), enhancementDust]
    .filter((item) => canRankAccessRealm(rank, itemRealm(item)))
    .sort(
      (left, right) =>
        realms.indexOf(itemRealm(left)) - realms.indexOf(itemRealm(right)) ||
        left.name.localeCompare(right.name),
    );

const getSectServiceOrderItem = (order: SectServiceOrder): Item | undefined => {
  if (order.kind === 'materialRequest') return itemMap[order.itemName];
  if (order.kind === 'commissionCrafting') {
    const recipe = itemMap[order.recipeName];
    return recipe?.kind === 'recipe' ? getRecipeDisplayItem(recipe) : undefined;
  }
  return itemMap[order.item.name] ?? getFullItem(order.item);
};

const getSectServiceItemCost = (item: Item): number =>
  getShopItemCost(item, buyItemCostMap, SECT_SERVICE_COST_MULTIPLIER, 1, 1);

const applySectServiceItemCostMultiplier = (item: Item, cost: number): number =>
  Math.max(1, Math.ceil(cost * (item.sectServiceCostMultiplier ?? 1)));

export const getMaterialRequestCost = (
  item: Item,
  quantity: number,
  playerRealm: Realm = 'mundane',
): number => {
  const source = getMaterialSourceProfile(item.name);
  const quantityDiscount =
    MATERIAL_REQUEST_BULK_DISCOUNTS.find((discount) => quantity >= discount.minimumQuantity)
      ?.multiplier ?? 1;
  const realmDiscount =
    item.name === enhancementDust.name
      ? Math.pow(ENHANCEMENT_DUST_REALM_PRICE_MULTIPLIER, realms.indexOf(playerRealm))
      : 1;
  const baseCost = Math.max(
    1,
    Math.ceil(
      getSectServiceItemCost(item) *
        quantity *
        ((source?.difficulty ?? 1) + (source?.waitMonths ?? 0)) *
        quantityDiscount *
        realmDiscount,
    ),
  );
  return applySectServiceItemCostMultiplier(item, baseCost);
};

export const getCommissionCraftingCost = (recipe: RecipeItem, attempts: number): number => {
  const item = getRecipeDisplayItem(recipe);
  const baseCost = Math.max(1, Math.ceil(getSectServiceItemCost(item) * attempts));
  return applySectServiceItemCostMultiplier(item, baseCost);
};

export const getReforgeServiceCost = (item: Item): number =>
  applySectServiceItemCostMultiplier(item, Math.max(1, getSectServiceItemCost(item)));

export const itemToDesc = (item: Item, stacks = item.stacks): ItemDesc => ({
  name: item.name,
  stacks,
  enchantment: item.enchantment
    ? { kind: item.enchantment.kind, rarity: item.enchantment.rarity }
    : undefined,
  hiddenPotential: item.hiddenPotential,
  harmonyAugment: item.harmonyAugment,
  attunements: item.attunements,
  corruption: getCorruptionName(item.corruption),
});

const discipleName = (disciple: SectDisciple): string => `${disciple.surname} ${disciple.forename}`;

const candidateScore = (disciple: SectDisciple): number =>
  realms.indexOf(disciple.realm) / Math.max(1, realms.indexOf('lifeFlourishing'));

export const getServiceRealm = (order: SectServiceOrder): Realm => {
  if (order.kind === 'materialRequest') {
    const item = itemMap[order.itemName];
    return item ? itemRealm(item) : 'bodyForging';
  }
  if (order.kind === 'commissionCrafting') {
    const recipe = itemMap[order.recipeName];
    return recipe?.realm === 'any' || !recipe ? 'bodyForging' : recipe.realm;
  }
  if (order.kind === 'reforge') {
    const item = itemMap[order.item.name];
    return item ? itemRealm(item) : 'bodyForging';
  }
  return 'bodyForging';
};

/** Months of work after assignment, using the same worker the simulation assigns. */
export const getSectServiceDurationMonths = (
  order: SectServiceOrder,
  disciple: SectDisciple,
): number => {
  const realmGap = realms.indexOf(getServiceRealm(order)) - realms.indexOf('bodyForging');
  const source = order.kind === 'materialRequest' ? getMaterialSourceProfile(order.itemName) : undefined;
  const difficulty =
    order.kind === 'materialRequest'
      ? (1 + Math.ceil(order.requestedQuantity / MATERIAL_REQUEST_QUANTITY_PER_WORK_UNIT)) *
        (source?.difficulty ?? 1)
      : order.kind === 'commissionCrafting'
        ? 1 + Math.ceil(order.attempts / 3)
        : 2 + Math.pow((order.item.harmonyAugment?.quality ?? 0) + 1, 1.35);
  const workerRealmGap = realms.indexOf(disciple.realm) - realms.indexOf(getServiceRealm(order));
  const capability =
    1 + Math.max(0, workerRealmGap) * 0.3 +
    disciple.aptitude * 0.25;
  const underqualifiedPenalty = 1 + Math.max(0, -workerRealmGap) * 0.65;
  const workMonths = Math.ceil((difficulty + Math.max(0, realmGap) * 1.5) * underqualifiedPenalty / capability);
  const duration = Math.max(1, workMonths + Math.ceil(source?.waitMonths ?? 0));
  const serviceItem = getSectServiceOrderItem(order);
  return Math.ceil(duration * (serviceItem?.sectServiceDurationMultiplier ?? 1));
};

const serviceCandidate = (
  state: SectState,
  order: SectServiceOrder,
  assignedIds: ReadonlySet<string>,
): SectDisciple | undefined => {
  const targetRealm = getServiceRealm(order);
  const targetRealmIndex = realms.indexOf(targetRealm);

  const candidates = state.disciples
    .filter((disciple) => !assignedIds.has(disciple.id))
    .filter((disciple) => realms.indexOf(disciple.realm) >= targetRealmIndex)
    .sort(
      (left, right) =>
        candidateScore(right) - candidateScore(left) || left.id.localeCompare(right.id),
    );
  if (candidates.length > 0) return candidates[0];

  // There are no generated Elder-rank workers in the background population,
  // so higher-rank orders fall back to the strongest free disciple. The lower
  // realm is reflected in the material search delay or crafting outcome rather
  // than blocking the service forever.
  return state.disciples
    .filter((disciple) => !assignedIds.has(disciple.id))
    .sort(
      (left, right) =>
        candidateScore(right) - candidateScore(left) || left.id.localeCompare(right.id),
    )[0];
};

const appendHistory = (state: SectState, entry: SectServiceHistoryEntry): void => {
  state.serviceHistory ??= [];
  state.serviceHistory.push(entry);
  if (state.serviceHistory.length > MAX_SECT_SERVICE_HISTORY) {
    state.serviceHistory.splice(0, state.serviceHistory.length - MAX_SECT_SERVICE_HISTORY);
  }
};

const serviceNarratives: Record<SectServiceKind, readonly string[]> = {
  materialRequest: [
    'The disciple found the requested material beneath a shelf of damp stone and returned before the next beast tide.',
    'The search crossed two abandoned workings. The disciple came back with the requested material wrapped in waxed cloth.',
    'A rival gatherer reached the vein first, but the disciple traded for a portion and brought it safely to the sect.',
    'The disciple followed a qi trail into a thicket and returned with the material marked by fresh claw scratches.',
    'The first trail ended at an empty nest. A second search found the material in the mud beside a cold stream.',
    'The request led through an old Yinying Mine tunnel, where the disciple cleared loose shale from beneath a collapsed brace.',
    'The disciple searched the herb fields at dawn, checking each patch by hand before cutting the requested material cleanly.',
    'A cave-in closed the shortest route, so the disciple carried the search around the mountain and reached the deposit from below.',
    'The disciple found a travelling supplier with the material sealed in a dry clay jar and paid for the whole jar before returning.',
    'Rain flooded the lower path during the search. The disciple packed the material in oiled hide and crossed the slope after dark.',
    'A mountain beast had dragged the first cache into its den. The disciple recovered what remained after driving it into the ravine.',
    'The requested material lay scattered across a scree field, and the disciple spent two days sorting usable pieces from broken stone.',
    'The disciple entered a cold qi pocket below the fifth mountain and found the material growing along the wall in brittle clusters.',
    'The Mission Hall record pointed to an abandoned camp. The disciple found the material under the cook fire and brought the ash-covered bundle home.',
    'The disciple reached the market before the other buyers and secured the material from a merchant who had kept it behind the counter.',
    'A false trail led into a dead-end ravine. The disciple returned to the last marker, followed the stream uphill, and found the real source.',
    'The requested material had been taken by a junior expedition. The disciple met them at the ridge and arranged a fair division of the find.',
    'A formation concealed the deposit from ordinary senses. The disciple mapped its boundary with chalk before reaching through the safe gap.',
    'The disciple found the material beneath the roots of a fallen tree, with fresh bite marks on the bark and a nest of sleeping insects nearby.',
    'The disciple followed lantern marks left by an earlier expedition and found the requested material in a dry chamber behind the last marker.',
  ],
  commissionCrafting: [
    'The sect crafters kept the furnace under watch through the night, recording every change in the material before cooling it.',
    'The commission passed between the preparation bench and the main furnace. The final pieces arrived wrapped in numbered cloth.',
    'A senior crafter rejected the first arrangement and rebuilt it from the same materials before the order left the workshop.',
    'The furnace cracked during one attempt, but the crafters salvaged the remaining work and sealed the useful results in a case.',
    'The assigned disciple compared the finished pieces against the recipe record twice before sending the commission to the exchange.',
    'The crafters weighed every ingredient on the old brass scale before feeding the first attempt into the furnace.',
    'The workshop kept three attempts on separate shelves, each marked with its start time and the name of the supervising crafter.',
    'A batch cooled too quickly at the edge, so the crafters moved the mould beside the furnace and began the next attempt at a lower heat.',
    'The commission reached the Needle Fairy workshop, where the crafters used fine tools to clear impurities from each prepared piece.',
    'The furnace smoke changed colour halfway through the work. The crafters opened the vents, saved the batch, and logged the warning.',
    'The recipe called for careful layering, and the assigned disciple rebuilt the stack after finding two ingredients pressed too closely together.',
    'The finished pieces rested on a stone cooling rack until dawn, with the recipe sheet pinned beneath the tray.',
    'A cracked mould cost one attempt. The workshop replaced it with a clay mould from the stores and continued the remaining work.',
    'The crafters tested each result against a small qi current before wrapping the pieces and sending them to the exchange.',
    'The commission used the last clean furnace in the workshop, so the team worked in shifts while the other hearths were being scrubbed.',
    'The assigned crafter found a trace of grit in the preparation bowl and washed every ingredient again before restarting the attempt.',
    'The workshop ledger records a long pause while the crafters waited for the material to stop steaming before sealing the vessel.',
    'The final attempt held its shape through cooling, and the crafters set the successful pieces apart from the flawed results for collection.',
    'The crafters borrowed a heatstone from the First Mountain stores and used it to keep the last stage of the commission at a steady temperature.',
    'The commission occupied the centre bench for several days, surrounded by labelled jars, cooling trays, and the recipe copied in fresh ink.',
  ],
  reforge: [
    'The sect reforge team opened the item along an existing seam and drew the hidden potential out through a lattice of copper pins.',
    'The item spent three weeks beneath a formation that pulsed once each dawn. The finished piece carried a cleaner qi response.',
    'The reforge team worked around a stubborn fracture and returned the item with its old marks still visible beneath the new strength.',
    'The first heating exposed a second weak point. The team stopped before the item broke and returned it in its original state.',
    'The Forge Spirit reviewed the reforge record before the item was released, adding a final correction to the binding pattern.',
    'The item rested in a bed of black sand while the reforge team drew its buried qi toward the surface with silver needles.',
    'The team found the hidden potential beneath three layers of old binding and removed each layer into a separate clay dish.',
    'A copper frame held the item above the furnace for nine days, allowing the crafters to work on the inner channels without touching the edge.',
    'The reforge began in the First Mountain workshop, where the Forge Spirit kept the furnace heat steady during the most delicate stage.',
    'The item gave off a sharp mineral smell when the team opened its core seam, and the room stayed clear until the vapour had dispersed.',
    'The first inspection showed more hidden potential than the request described, so the team extended the formation cycle and recorded the change.',
    'The reforge team pinned the item to a cedar board and traced every old crack before deciding where the new strength could safely settle.',
    'A loose fragment broke free during the second heating. The team sealed it in a numbered envelope and continued with the intact item.',
    'The item sat beneath a rotating ring of jade plates, each one turning a fraction at sunrise as the formation drew out its buried power.',
    'The crafters submerged the item in cold spirit-water between heating stages, leaving a skin of white mineral salt along its edges.',
    'The reforge team used a narrow chisel to follow an old maker’s channel and exposed a second line of potential beneath the first.',
    'The item returned from the workshop wrapped in oilcloth, with the old wear still visible and the qi response stronger beneath the surface.',
    'The formation failed to catch on the first day, so the team replaced two cracked anchors and began the cycle again from the beginning.',
    'The reforge record lists six inspections, each made after the item cooled enough for the team to touch it with bare fingers.',
    'A senior crafter held the item over a basin of water and watched the ripples before marking the safe depth for the final binding.',
  ],
};

const chooseServiceNarrative = (order: SectServiceOrder, at: SectCalendarStamp): string => {
  const lines = serviceNarratives[order.kind];
  const index = new Prando(`${order.id}:narrative:${at.year}:${at.month}`).nextInt(0, lines.length - 1);
  return lines[index];
};

const assignedDisciple = (state: SectState, order: SectServiceOrder): SectDisciple | undefined =>
  order.assignedDiscipleId
    ? state.disciples.find((disciple) => disciple.id === order.assignedDiscipleId)
    : undefined;

const resolveMaterialRequest = (
  order: SectMaterialRequestService,
  disciple: SectDisciple,
): boolean => {
  const item = itemMap[order.itemName];
  if (!item) return false;

  const targetRealmIndex = realms.indexOf(itemRealm(item));
  const discipleRealmIndex = realms.indexOf(disciple.realm);
  const strength = clamp(
    0.35 + (discipleRealmIndex - targetRealmIndex) * 0.2 + candidateScore(disciple) * 0.45,
    0.15,
    0.98,
  );
  if (!order.retrievalDelayed && new Prando(`sect-service:${order.id}:material`).next() >= strength) {
    order.retrievalDelayed = true;
    return false;
  }

  order.deliveredQuantity = order.requestedQuantity;
  order.outcome = 'success';
  return true;
};

const resolveCommissionCrafting = (
  order: SectCommissionCraftingService,
  disciple: SectDisciple,
): void => {
  const recipe = itemMap[order.recipeName];
  if (!recipe || recipe.kind !== 'recipe') {
    order.outcome = 'failure';
    order.resultItems = [];
    return;
  }

  const recipeRealm = recipe.realm === 'any' ? 'bodyForging' : recipe.realm;
  const realmDifference = realms.indexOf(disciple.realm) - realms.indexOf(recipeRealm);
  const baseChance = clamp(0.4 + realmDifference * 0.12 + candidateScore(disciple) * 0.45, 0.18, 0.98);
  const perfectChance = clamp(baseChance - 0.28, 0.04, 0.72);
  const sublimeChance = recipe.sublimeItem ? clamp(perfectChance - 0.25, 0.01, 0.5) : 0;
  const rng = new Prando(`sect-service:${order.id}:craft`);
  const results: ItemDesc[] = [];

  for (let attempt = 0; attempt < order.attempts; attempt += 1) {
    if (rng.next() >= baseChance) {
      continue;
    }
    const result = recipe.sublimeItem && rng.next() < sublimeChance
      ? recipe.sublimeItem
      : rng.next() < perfectChance
        ? recipe.perfectItem
        : recipe.baseItem;
    results.push(itemToDesc(result, 1));
  }

  order.resultItems = results;
  order.outcome = results.length === 0
    ? 'failure'
    : results.length === order.attempts
      ? 'success'
      : 'partial';
};

const resolveReforge = (order: SectReforgeService, disciple: SectDisciple): void => {
  const item = getFullItem(order.item);
  const successChance = clamp(0.7 + candidateScore(disciple) * 0.28, 0.7, 0.98);
  if (new Prando(`sect-service:${order.id}:reforge`).next() >= successChance) {
    order.resultItem = itemToDesc(item, 1);
    order.outcome = 'failure';
    return;
  }

  order.resultItem = itemToDesc(buildReforgeResultItem(item), 1);
  order.outcome = 'success';
};

const resolveOrder = (state: SectState, order: SectServiceOrder, at: SectCalendarStamp): void => {
  const disciple = assignedDisciple(state, order);
  if (order.kind === 'materialRequest') {
    if (!disciple) {
      order.assignedDiscipleId = undefined;
      order.assignedDiscipleName = undefined;
      order.assignedAt = undefined;
      order.resolvesAt = undefined;
      return;
    }
    if (!resolveMaterialRequest(order, disciple)) {
      order.resolvesAt = addMonths(at, getSectServiceDurationMonths(order, disciple));
      return;
    }
  } else if (!disciple) {
    order.outcome = 'failure';
    if (order.kind === 'commissionCrafting') order.resultItems = [];
    if (order.kind === 'reforge') order.resultItem = order.item;
  } else if (order.kind === 'commissionCrafting') {
    resolveCommissionCrafting(order, disciple);
  } else if (order.kind === 'reforge') {
    resolveReforge(order, disciple);
  }

  order.status = 'ready';
  appendHistory(state, {
    id: `${order.id}:delivered`,
    serviceId: order.id,
    kind: order.kind,
    outcome: 'delivered',
    at,
    text: `${order.assignedDiscipleName ?? 'The assigned disciple'}: ${chooseServiceNarrative(order, at)}${
      order.kind === 'materialRequest'
        ? ` Delivered ${order.deliveredQuantity ?? 0} of ${order.requestedQuantity} requested units.`
        : order.kind === 'commissionCrafting'
          ? ` Produced ${order.resultItems?.length ?? 0} of ${order.attempts} commissioned attempts.`
          : ''
    }`,
  });
};

/** Forecast the next assignment slots without mutating the persisted simulation. */
export const estimateSectServiceDelivery = (
  state: SectState,
  requestedAt: Pick<SectCalendarStamp, 'year' | 'month'>,
  order: SectServiceOrder,
): SectCalendarStamp | undefined => {
  if (order.resolvesAt) return order.resolvesAt;
  const active = (state.services ?? [])
    .flatMap((entry) => entry.status === 'active' && entry.assignedDiscipleId && entry.resolvesAt
      ? [{ discipleId: entry.assignedDiscipleId, resolvesAt: entry.resolvesAt }]
      : []);
  const pending = (state.services ?? [])
    .filter((entry) => entry.status === 'active' && !entry.assignedDiscipleId && entry.id !== order.id)
    .concat(order)
    .sort((left, right) => left.id.localeCompare(right.id));
  let at = addMonths(requestedAt, 1);

  while (pending.length > 0) {
    for (let index = active.length - 1; index >= 0; index -= 1) {
      if (monthIndex(active[index].resolvesAt) <= monthIndex(at)) active.splice(index, 1);
    }
    const assignedIds = new Set(active.map((entry) => entry.discipleId));
    let slots = Math.max(0, maxActiveServiceAssignments(state) - active.length);
    while (slots > 0 && pending.length > 0) {
      const next = pending[0];
      const disciple = serviceCandidate(state, next, assignedIds);
      if (!disciple) break;
      pending.shift();
      const resolvesAt = addMonths(at, getSectServiceDurationMonths(next, disciple));
      if (next.id === order.id) return resolvesAt;
      active.push({ discipleId: disciple.id, resolvesAt });
      assignedIds.add(disciple.id);
      slots -= 1;
    }
    if (active.length === 0) return undefined;
    at = active.reduce(
      (next, entry) => monthIndex(entry.resolvesAt) < monthIndex(next) ? entry.resolvesAt : next,
      active[0].resolvesAt,
    );
  }
  return undefined;
};

/** Resolve persisted service orders as part of the deterministic sect month simulation. */
export const resolveSectServicesForMonth = (state: SectState, at: SectCalendarStamp): void => {
  state.services ??= [];
  state.serviceHistory ??= [];
  state.nextServiceSequence ??= 0;

  for (const order of state.services) {
    if (order.status === 'active' && order.resolvesAt && monthIndex(order.resolvesAt) <= monthIndex(at)) {
      resolveOrder(state, order, at);
    }
  }

  const assignedIds = new Set(
    state.services
      .filter((order) => order.status === 'active' && order.assignedDiscipleId)
      .map((order) => order.assignedDiscipleId as string),
  );
  const assignedCount = state.services.filter(
    (order) => order.status === 'active' && order.assignedDiscipleId,
  ).length;

  const pending = state.services
    .filter((order) => order.status === 'active' && !order.assignedDiscipleId)
    .sort((left, right) => left.id.localeCompare(right.id));
  let slots = Math.max(0, maxActiveServiceAssignments(state) - assignedCount);
  for (const order of pending) {
    if (slots <= 0) break;
    const disciple = serviceCandidate(state, order, assignedIds);
    if (!disciple) break;
    order.assignedDiscipleId = disciple.id;
    order.assignedDiscipleName = discipleName(disciple);
    order.assignedAt = { ...at };
    order.resolvesAt = addMonths(at, getSectServiceDurationMonths(order, disciple));
    if (!order.assignedDiscipleId) break;
    assignedIds.add(order.assignedDiscipleId);
    slots -= 1;
    appendHistory(state, {
      id: `${order.id}:assigned`,
      serviceId: order.id,
      kind: order.kind,
      outcome: 'assigned',
      at: { ...at },
      text: `${order.assignedDiscipleName} accepted the sect service.`,
    });
  }
};

export const makeMaterialRequestService = (
  id: string,
  at: SectCalendarStamp,
  itemName: string,
  quantity: number,
  cost: number,
): SectMaterialRequestService => ({
  id,
  kind: 'materialRequest',
  status: 'active',
  cost,
  requestedAt: { ...at },
  itemName,
  requestedQuantity: quantity,
});

export const makeCommissionCraftingService = (
  id: string,
  at: SectCalendarStamp,
  recipe: RecipeItem,
  attempts: number,
  cost: number,
): SectCommissionCraftingService => ({
  id,
  kind: 'commissionCrafting',
  status: 'active',
  cost,
  requestedAt: { ...at },
  recipeName: recipe.name,
  attempts,
  ingredientCosts: recipe.ingredients.map((ingredient) => ({
    name: ingredient.item.name,
    stacks: ingredient.quantity * attempts,
  })),
});

export const makeReforgeService = (
  id: string,
  at: SectCalendarStamp,
  item: Item,
  cost: number,
  materialCosts: ItemDesc[],
): SectReforgeService => ({
  id,
  kind: 'reforge',
  status: 'active',
  cost,
  requestedAt: { ...at },
  item: itemToDesc(item, 1),
  materialCosts,
});

export const serviceHistoryFor = (
  state: Pick<SectState, 'serviceHistory'>,
  serviceId: string,
): SectServiceHistoryEntry[] =>
  (state.serviceHistory ?? []).filter((entry) => entry.serviceId === serviceId);

export const formatServiceDeliveryEstimate = (
  delivery: Pick<SectCalendarStamp, 'year' | 'month'>,
  current: Pick<SectCalendarStamp, 'year' | 'month'>,
): string => {
  const months = Math.max(0, monthIndex(delivery) - monthIndex(current));
  return months === 0
    ? t('Under 1 month')
    : t('About {count} [[{count} | 1 : month | months]]', { count: months });
};

export const getServiceProgressLabel = (
  order: SectServiceOrder,
  current: Pick<SectCalendarStamp, 'year' | 'month'>,
): string => {
  if (order.status === 'collected') return 'Collected';
  if (order.status === 'ready') return 'Ready to collect';
  if (!order.resolvesAt) return 'Awaiting a disciple';
  if (order.kind === 'materialRequest' && order.retrievalDelayed) {
    return `Search delayed · Estimated delivery: ${formatServiceDeliveryEstimate(order.resolvesAt, current)}`;
  }
  return `Estimated delivery: ${formatServiceDeliveryEstimate(order.resolvesAt, current)}`;
};

export const getOpenSectServiceAmounts = (orders: readonly SectServiceOrder[]): {
  materials: Record<string, number>;
  commissions: Record<string, number>;
} => {
  const materials: Record<string, number> = {};
  const commissions: Record<string, number> = {};
  for (const order of orders) {
    if (order.status === 'collected') continue;
    if (order.kind === 'materialRequest') {
      materials[order.itemName] = (materials[order.itemName] ?? 0) + order.requestedQuantity;
    } else if (order.kind === 'commissionCrafting') {
      commissions[order.recipeName] = (commissions[order.recipeName] ?? 0) + order.attempts;
    }
  }
  return { materials, commissions };
};

export const getSectServiceCollectionItems = (order: SectServiceOrder): ItemDesc[] => {
  if (order.kind === 'materialRequest') {
    const quantity = order.deliveredQuantity ?? 0;
    return quantity > 0
      ? [{ name: order.itemName, stacks: quantity }]
      : [];
  }
  if (order.kind === 'commissionCrafting') return order.resultItems ?? [];
  return order.resultItem ? [order.resultItem] : [];
};

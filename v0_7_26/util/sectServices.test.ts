import Prando from 'prando';
import { describe, expect, it } from 'vitest';
import { getShopItemCost } from '../components/game/getShopItemCost';
import { buyItemCostMap } from '../types/item';
import { realms } from '../types/realm';
import { itemMap } from '../data/items/items';
import { enhancementDust } from '../data/items/technique/dust';
import { temperedMarrow } from '../data/items/material/temperedMarrow';
import sectReducer, {
  addSectServiceOrder,
  createInitialSectState,
  markSectServiceCollected,
  replaceSectState,
  resumeFailedSectMaterialRequests,
} from '../store/slices/sectSlice';
import type { SectDisciple, SectState } from '../types/sect';
import { getMaterialSourceProfile } from './materialSources';
import {
  canRankAccessRealm,
  estimateSectServiceDelivery,
  getCommissionCraftingCost,
  getMaterialRequestCost,
  getOpenSectServiceAmounts,
  getSectMaterialRequestItems,
  groupSectServiceItems,
  getSectServiceDurationMonths,
  getSectServiceCollectionItems,
  getServiceProgressLabel,
  makeCommissionCraftingService,
  makeMaterialRequestService,
  makeReforgeService,
  MAX_SECT_SERVICE_HISTORY,
  resolveSectServicesForMonth,
} from './sectServices';

const cloneInitialState = (): SectState => structuredClone(createInitialSectState());

describe('sect favour services', () => {
  it('groups enhancement dust with the player realm and pins it first in that group', () => {
    const realmPeer = Object.values(itemMap).find(
      (item) => item.realm === 'pillarCreation' && item.kind === 'technique',
    );
    if (!realmPeer) throw new Error('Expected a Pillar Creation technique.');

    const groups = groupSectServiceItems([realmPeer, enhancementDust], 'pillarCreation');
    const playerRealmGroup = groups.find((group) => group.realm === 'pillarCreation');

    expect(playerRealmGroup?.items.map((item) => item.name)).toEqual([
      enhancementDust.name,
      realmPeer.name,
    ]);
    expect(groups.some((group) => group.realm === 'bodyForging')).toBe(false);
  });

  it('prices a commission by the item displayed as its recipe target', () => {
    const breakthroughRecipe = itemMap['Earthwood Nectar Recipe'];
    const healingPillRecipe = itemMap['Healing Pill (I) Recipe'];
    if (
      !breakthroughRecipe || breakthroughRecipe.kind !== 'recipe' ||
      !healingPillRecipe || healingPillRecipe.kind !== 'recipe'
    ) {
      throw new Error('Expected the Body Forging breakthrough and healing pill recipes.');
    }

    expect(getCommissionCraftingCost(breakthroughRecipe, 1))
      .toBeGreaterThan(getCommissionCraftingCost(healingPillRecipe, 1));
  });

  it('prices battle treasure commissions in line with same-realm equipment', () => {
    const wardStakesRecipe = itemMap['Ward Stakes (VI) Recipe'];
    const artefactRecipe = itemMap['Fatescribe Brush Recipe'];
    if (
      !wardStakesRecipe || wardStakesRecipe.kind !== 'recipe' ||
      !artefactRecipe || artefactRecipe.kind !== 'recipe'
    ) {
      throw new Error('Expected the Life Flourishing Ward Stakes and Fatescribe Brush recipes.');
    }

    expect(getCommissionCraftingCost(wardStakesRecipe, 1))
      .toBeLessThanOrEqual(getCommissionCraftingCost(artefactRecipe, 1));
  });

  it('delays an unsuccessful material search, then delivers the full requested amount', () => {
    const state = cloneInitialState();
    const disciple = state.disciples[0];
    if (!disciple) throw new Error('Expected a sect disciple.');
    const orderId = Array.from({ length: 1000 }, (_unused, index) => `material-delay-${index}`)
      .find((id) => new Prando(`sect-service:${id}:material`).next() >= 0.98);
    if (!orderId) throw new Error('Expected a deterministic delayed material search.');
    const due = { year: 1066, month: 2, day: 1 };
    const order = makeMaterialRequestService(orderId, { year: 1066, month: 1, day: 1 }, 'Tough Iron Ore', 5, 10);
    order.assignedDiscipleId = disciple.id;
    order.resolvesAt = due;
    state.services = [order];

    resolveSectServicesForMonth(state, due);
    expect(order.status).toBe('active');
    expect(order.outcome).toBeUndefined();
    expect(order.deliveredQuantity).toBeUndefined();
    expect(order.retrievalDelayed).toBe(true);
    expect(order.resolvesAt).not.toEqual(due);
    expect(getServiceProgressLabel(order, due)).toContain('Search delayed');
    expect(state.serviceHistory?.some((entry) => entry.id === `${order.id}:delivered`)).toBe(false);

    const nextDue = order.resolvesAt;
    if (!nextDue) throw new Error('Expected a later delivery date.');
    resolveSectServicesForMonth(state, nextDue);
    expect(order.status).toBe('ready');
    expect(order.outcome).toBe('success');
    expect(order.deliveredQuantity).toBe(5);
    expect(getSectServiceCollectionItems(order)).toEqual([{ name: 'Tough Iron Ore', stacks: 5 }]);
  });

  it('resumes previously failed material requests instead of leaving them ready with no items', () => {
    const state = cloneInitialState();
    const order = makeMaterialRequestService('old-failure', { year: 1066, month: 1, day: 1 }, 'Tough Iron Ore', 3, 10);
    order.status = 'ready';
    order.outcome = 'failure';
    order.deliveredQuantity = 0;
    order.assignedDiscipleId = state.disciples[0]?.id;
    state.services = [order];

    const resumed = sectReducer(state, resumeFailedSectMaterialRequests()).services?.[0];
    if (resumed?.kind !== 'materialRequest') throw new Error('Expected a material request.');
    expect(resumed?.status).toBe('active');
    expect(resumed?.outcome).toBeUndefined();
    expect(resumed?.deliveredQuantity).toBeUndefined();
    expect(resumed?.retrievalDelayed).toBe(true);
    expect(resumed?.assignedDiscipleId).toBeUndefined();
  });

  it('reassigns a material search if its disciple is no longer available', () => {
    const state = cloneInitialState();
    const due = { year: 1066, month: 2, day: 1 };
    const order = makeMaterialRequestService('missing-worker', { year: 1066, month: 1, day: 1 }, 'Tough Iron Ore', 2, 10);
    order.assignedDiscipleId = 'missing-disciple';
    order.resolvesAt = due;
    state.services = [order];

    resolveSectServicesForMonth(state, due);
    expect(order.status).toBe('active');
    expect(order.outcome).toBeUndefined();
    expect(order.assignedDiscipleId).not.toBe('missing-disciple');
  });

  it('keeps only the newest 100 history entries across requests, collection, and simulation', () => {
    const at = { year: 1066, month: 1, day: 1 };
    const order = makeMaterialRequestService('new-request', at, 'Tough Iron Ore', 1, 10);
    const initial = cloneInitialState();
    initial.serviceHistory = Array.from({ length: MAX_SECT_SERVICE_HISTORY }, (_unused, index) => ({
      id: `old-${index}`,
      serviceId: `old-${index}`,
      kind: 'materialRequest',
      outcome: 'requested',
      at,
      text: 'Old request.',
    }));

    const restored = cloneInitialState();
    restored.serviceHistory = [...initial.serviceHistory, ...initial.serviceHistory];
    expect(sectReducer(restored, replaceSectState(restored)).serviceHistory)
      .toHaveLength(MAX_SECT_SERVICE_HISTORY);

    let state = sectReducer(initial, addSectServiceOrder(order));
    expect(state.serviceHistory).toHaveLength(MAX_SECT_SERVICE_HISTORY);
    expect(state.serviceHistory?.[0].id).toBe('old-1');
    expect(state.serviceHistory?.at(-1)?.id).toBe('new-request:requested');

    state = structuredClone(state);
    if (!state.services?.[0]) throw new Error('Expected the new service order.');
    state.services[0].status = 'ready';
    state = sectReducer(state, markSectServiceCollected({ serviceId: order.id, collectedAt: at }));
    expect(state.serviceHistory).toHaveLength(MAX_SECT_SERVICE_HISTORY);
    expect(state.serviceHistory?.[0].id).toBe('old-2');
    expect(state.serviceHistory?.at(-1)?.id).toBe('new-request:collected');

    const simulation = structuredClone(state);
    simulation.services ??= [];
    simulation.services.push(makeMaterialRequestService('simulated', at, 'Tough Iron Ore', 1, 10));
    resolveSectServicesForMonth(simulation, { year: 1066, month: 2, day: 1 });
    expect(simulation.serviceHistory).toHaveLength(MAX_SECT_SERVICE_HISTORY);
    expect(simulation.serviceHistory?.some((entry) => entry.id === 'simulated:assigned')).toBe(true);
  });

  it('uses the delivered results, not the request, when collecting a service', () => {
    const at = { year: 1066, month: 1, day: 1 };
    const material = makeMaterialRequestService('material', at, 'Tough Iron Ore', 5, 10);
    material.deliveredQuantity = 2;
    expect(getSectServiceCollectionItems(material)).toEqual([{ name: 'Tough Iron Ore', stacks: 2 }]);
    material.deliveredQuantity = 0;
    expect(getSectServiceCollectionItems(material)).toEqual([]);

    const recipe = itemMap['Artefact Blank (II) Recipe'];
    const item = Object.values(itemMap).find((entry) => entry.kind === 'clothing' && entry.realm === 'bodyForging');
    if (!recipe || recipe.kind !== 'recipe' || !item) throw new Error('Expected service items.');
    const crafting = makeCommissionCraftingService('craft', at, recipe, 3, 10);
    crafting.resultItems = [{ name: recipe.baseItem.name, stacks: 1 }];
    expect(getSectServiceCollectionItems(crafting)).toEqual(crafting.resultItems);

    const reforge = makeReforgeService('reforge', at, item, 10, []);
    reforge.resultItem = { name: item.name, hiddenPotential: 1, stacks: 1 };
    expect(getSectServiceCollectionItems(reforge)).toEqual([reforge.resultItem]);
  });

  it('totals uncollected requests and crafting attempts by item', () => {
    const at = { year: 1066, month: 1, day: 1 };
    const recipe = itemMap['Artefact Blank (II) Recipe'];
    if (!recipe || recipe.kind !== 'recipe') throw new Error('Expected a recipe.');
    const material = makeMaterialRequestService('material-a', at, 'Tough Iron Ore', 3, 10);
    const ready = makeMaterialRequestService('material-b', at, 'Tough Iron Ore', 2, 10);
    ready.status = 'ready';
    const collected = makeMaterialRequestService('material-c', at, 'Tough Iron Ore', 9, 10);
    collected.status = 'collected';
    const commission = makeCommissionCraftingService('craft-a', at, recipe, 4, 10);
    const amounts = getOpenSectServiceAmounts([material, ready, collected, commission]);

    expect(amounts.materials['Tough Iron Ore']).toBe(5);
    expect(amounts.commissions[recipe.name]).toBe(4);
  });

  it('lists sourced, discovered materials at the permitted sect realms', () => {
    const innerItems = getSectMaterialRequestItems('innerDisciple');
    const coreItems = getSectMaterialRequestItems('coreDisciple');

    expect(innerItems.length).toBeGreaterThan(0);
    expect(coreItems.length).toBeGreaterThan(38);
    expect(innerItems.every((item) => item.kind === 'material')).toBe(true);
    expect(coreItems.every((item) => getMaterialSourceProfile(item.name))).toBe(true);
    expect(innerItems.every((item) => item.valueTier !== 0)).toBe(true);
    expect(innerItems.every((item) => item.realm !== 'pillarCreation')).toBe(true);
    const discovered = new Set(['Tough Iron Ore']);
    expect(getSectMaterialRequestItems('coreDisciple', discovered).map((item) => item.name))
      .toEqual(['Tough Iron Ore']);
  });

  it('charges more and takes longer for scarce mystical-region boss materials', () => {
    const crop = itemMap['Lesser Spirit Grass'];
    const bossDrop = itemMap['Fragment of the Ruler'];
    const worker = cloneInitialState().disciples[0];
    if (!crop || !bossDrop || !worker) throw new Error('Expected sourced materials and a disciple.');
    const cropSource = getMaterialSourceProfile(crop.name);
    const bossSource = getMaterialSourceProfile(bossDrop.name);
    if (!cropSource || !bossSource) throw new Error('Expected source profiles.');
    expect(bossSource.difficulty).toBeGreaterThan(cropSource.difficulty);
    expect(getMaterialRequestCost(bossDrop, 1)).toBeGreaterThan(getMaterialRequestCost(crop, 1));
    const cropOrder = makeMaterialRequestService('crop', { year: 1066, month: 1, day: 1 }, crop.name, 1, 100);
    const bossOrder = makeMaterialRequestService('boss', { year: 1066, month: 1, day: 1 }, bossDrop.name, 1, 100);
    expect(getSectServiceDurationMonths(bossOrder, worker))
      .toBeGreaterThan(getSectServiceDurationMonths(cropOrder, worker));
  });

  it('doubles the favour cost and delivery time for Tempered Marrow Drops', () => {
    const source = getMaterialSourceProfile(temperedMarrow.name);
    const worker = cloneInitialState().disciples[0];
    if (!source || !worker) throw new Error('Expected a marrow source and a sect disciple.');

    const baseCost = Math.max(
      1,
      Math.ceil(
        getShopItemCost(temperedMarrow, buyItemCostMap, 0.8, 1, 1) *
          (source.difficulty + source.waitMonths),
      ),
    );
    expect(temperedMarrow.sectServiceCostMultiplier).toBe(2);
    expect(getMaterialRequestCost(temperedMarrow, 1)).toBe(
      baseCost * (temperedMarrow.sectServiceCostMultiplier ?? 1),
    );

    const order = makeMaterialRequestService(
      'tempered-marrow',
      { year: 1066, month: 1, day: 1 },
      temperedMarrow.name,
      1,
      baseCost * 2,
    );
    const marrowRealm = temperedMarrow.realm === 'any' ? 'bodyForging' : temperedMarrow.realm;
    const realmGap = realms.indexOf(marrowRealm) - realms.indexOf('bodyForging');
    const workerRealmGap = realms.indexOf(worker.realm) - realms.indexOf(marrowRealm);
    const capability =
      1 +
      Math.max(0, workerRealmGap) * 0.3 +
      worker.aptitude * 0.25;
    const underqualifiedPenalty = 1 + Math.max(0, -workerRealmGap) * 0.65;
    const baseDuration = Math.max(
      1,
      Math.ceil(
        ((2 * source.difficulty + Math.max(0, realmGap) * 1.5) * underqualifiedPenalty) /
          capability,
      ) + Math.ceil(source.waitMonths),
    );
    expect(temperedMarrow.sectServiceDurationMultiplier).toBe(2);
    expect(getSectServiceDurationMonths(order, worker)).toBe(
      baseDuration * (temperedMarrow.sectServiceDurationMultiplier ?? 1),
    );
  });

  it('discounts bulk crop requests and keeps their preparation time manageable', () => {
    const bud = itemMap['Flaring Yang Bud'];
    const worker = cloneInitialState().disciples[0];
    if (!bud || !worker) throw new Error('Expected the crop material and a sect disciple.');

    const singleCost = getMaterialRequestCost(bud, 1);
    const bulkCost = getMaterialRequestCost(bud, 100);
    const bulkOrder = makeMaterialRequestService(
      'bulk-yang-bud',
      { year: 1066, month: 1, day: 1 },
      bud.name,
      100,
      bulkCost,
    );

    expect(bulkCost).toBeLessThan(singleCost * 100);
    expect(getSectServiceDurationMonths(bulkOrder, worker)).toBeLessThan(12);
  });

  it('distinguishes simple blank recipes from rare cache and timed beast sources', () => {
    const armour = itemMap['Armour Blank (II)'];
    const artefact = itemMap['Artefact Blank (II)'];
    const shard = itemMap['Ancient Artefact Shard (II)'];
    const gallbladder = itemMap['Gallbladder'];
    const worker = cloneInitialState().disciples[0];
    if (!armour || !artefact || !shard || !gallbladder || !worker) {
      throw new Error('Expected materials and a disciple.');
    }
    const artefactSource = getMaterialSourceProfile(artefact.name);
    const shardSource = getMaterialSourceProfile(shard.name);
    const gallbladderSource = getMaterialSourceProfile(gallbladder.name);
    if (!artefactSource || !shardSource || !gallbladderSource) {
      throw new Error('Expected material source profiles.');
    }
    const orderFor = (name: string) =>
      makeMaterialRequestService(name, { year: 1066, month: 1, day: 1 }, name, 1, 100);

    expect(getSectServiceDurationMonths(orderFor(artefact.name), worker))
      .toBe(getSectServiceDurationMonths(orderFor(armour.name), worker));
    expect(shardSource.difficulty).toBeGreaterThan(artefactSource.difficulty);
    expect(getSectServiceDurationMonths(orderFor(shard.name), worker))
      .toBeGreaterThan(getSectServiceDurationMonths(orderFor(artefact.name), worker));
    expect(getMaterialRequestCost(shard, 1)).toBeGreaterThan(getMaterialRequestCost(artefact, 1));
    expect(gallbladderSource.waitMonths).toBeGreaterThan(5);
    expect(getSectServiceDurationMonths(orderFor(gallbladder.name), worker)).toBeGreaterThan(6);
  });

  it('gates all three services by the same realm bands', () => {
    expect(canRankAccessRealm('outerDisciple', 'meridianOpening')).toBe(true);
    expect(canRankAccessRealm('outerDisciple', 'qiCondensation')).toBe(false);
    expect(canRankAccessRealm('innerDisciple', 'coreFormation')).toBe(true);
    expect(canRankAccessRealm('innerDisciple', 'pillarCreation')).toBe(false);
    expect(canRankAccessRealm('coreDisciple', 'soulAscension')).toBe(true);
    expect(getSectMaterialRequestItems('coreDisciple')).toEqual(getSectMaterialRequestItems('elder'));
  });

  it('forecasts the assigned delivery date and takes longer for higher reforge quality', () => {
    const state = cloneInitialState();
    const source = Object.values(itemMap).find((item) => item.kind === 'clothing' && item.realm === 'bodyForging');
    if (!source || !state.disciples[0]) throw new Error('Expected a worker and body forging item.');
    const early = makeReforgeService('early', { year: 1066, month: 1, day: 1 }, {
      ...source, hiddenPotential: 1, harmonyAugment: { type: 'forge', quality: 1 },
    }, 100, []);
    const late = makeReforgeService('late', { year: 1066, month: 1, day: 1 }, {
      ...source, hiddenPotential: 1, harmonyAugment: { type: 'forge', quality: 10 },
    }, 100, []);
    expect(getSectServiceDurationMonths(late, state.disciples[0]))
      .toBeGreaterThan(getSectServiceDurationMonths(early, state.disciples[0]));

    const estimate = estimateSectServiceDelivery(state, early.requestedAt, early);
    state.services = [early];
    resolveSectServicesForMonth(state, { year: 1066, month: 2, day: 1 });
    expect(estimate).toEqual(state.services[0].resolvesAt);
  });

  it('makes higher realm work slower and stronger disciples faster', () => {
    const state = cloneInitialState();
    const bodyItem = getSectMaterialRequestItems('outerDisciple').find((item) => item.realm === 'bodyForging');
    const pillarItem = getSectMaterialRequestItems('coreDisciple').find((item) => item.realm === 'pillarCreation');
    const worker = state.disciples[0];
    if (!bodyItem || !pillarItem || !worker) throw new Error('Expected materials and a worker.');
    const bodyOrder = makeMaterialRequestService('body', { year: 1066, month: 1, day: 1 }, bodyItem.name, 1, 100);
    const pillarOrder = makeMaterialRequestService('pillar', { year: 1066, month: 1, day: 1 }, pillarItem.name, 1, 100);
    const strongWorker: SectDisciple = {
      ...worker,
      realm: 'pillarCreation',
      aptitude: 1,
    };
    expect(getSectServiceDurationMonths(pillarOrder, worker))
      .toBeGreaterThan(getSectServiceDurationMonths(bodyOrder, worker));
    expect(getSectServiceDurationMonths(pillarOrder, strongWorker))
      .toBeLessThan(getSectServiceDurationMonths(pillarOrder, worker));
  });

  it('includes busy assignment slots in the delivery estimate', () => {
    const state = cloneInitialState();
    state.disciples = state.disciples.slice(0, 3);
    const item = getSectMaterialRequestItems('outerDisciple')[0];
    const requestedAt = { year: 1066, month: 1, day: 1 };
    const target = makeMaterialRequestService('service-9', requestedAt, item.name, 1, 100);
    const freeEstimate = estimateSectServiceDelivery(state, requestedAt, target);
    state.services = Array.from({ length: 3 }, (_unused, index) =>
      makeMaterialRequestService(`service-${index}`, requestedAt, item.name, 10, 100),
    );
    resolveSectServicesForMonth(state, { year: 1066, month: 2, day: 1 });
    const busyEstimate = estimateSectServiceDelivery(state, requestedAt, target);
    if (!freeEstimate || !busyEstimate) throw new Error('Expected both delivery estimates.');
    expect(busyEstimate.year * 12 + busyEstimate.month)
      .toBeGreaterThan(freeEstimate.year * 12 + freeEstimate.month);
  });

  it('assigns at most three requests at a time and delivers them deterministically', () => {
    const state = cloneInitialState();
    state.rank = 'innerDisciple';
    state.disciples = state.disciples.slice(0, 3);
    for (const worker of state.disciples) worker.realm = 'coreFormation';
    const requestedItem = getSectMaterialRequestItems(state.rank).find(
      (item) => item.realm === 'bodyForging',
    );
    if (!requestedItem) throw new Error('Expected a Body Forging material.');
    state.services = Array.from({ length: 5 }, (_unused, index) =>
      makeMaterialRequestService(
        `service-${index}`,
        { year: 1066, month: 1, day: 1 },
        requestedItem.name,
        2,
        10,
      ),
    );

    resolveSectServicesForMonth(state, { year: 1066, month: 2, day: 1 });

    expect(state.services.filter((service) => service.assignedDiscipleId)).toHaveLength(3);
    expect(state.services.filter((service) => service.status === 'active')).toHaveLength(5);

    resolveSectServicesForMonth(state, { year: 1066, month: 4, day: 1 });

    expect(state.services.filter((service) => service.status === 'ready')).toHaveLength(3);
    expect(state.services.filter((service) => service.status === 'active')).toHaveLength(2);
    expect((state.serviceHistory ?? []).some((entry) => entry.outcome === 'delivered')).toBe(true);
  });

  it('scales service capacity modestly with the sect workforce', () => {
    const state = cloneInitialState();
    const worker = state.disciples[0];
    if (!worker) throw new Error('Expected a sect disciple.');
    state.disciples = Array.from({ length: 141 }, (_unused, index) => ({
      ...worker,
      id: `service-worker-${index}`,
    }));
    const item = getSectMaterialRequestItems('outerDisciple')[0];
    const requestedAt = { year: 1066, month: 1, day: 1 };
    state.services = Array.from({ length: 118 }, (_unused, index) =>
      makeMaterialRequestService(
        `service-${String(index).padStart(3, '0')}`,
        requestedAt,
        item.name,
        index === 0 ? 200 : 1,
        10,
      ),
    );
    const lastOrder = state.services[state.services.length - 1];
    if (!lastOrder) throw new Error('Expected a queued service order.');

    const estimate = estimateSectServiceDelivery(state, requestedAt, lastOrder);
    if (!estimate) throw new Error('Expected a delivery estimate for the queued order.');
    const smallerWorkforce = { ...state, disciples: state.disciples.slice(0, 90) };
    const slower = estimateSectServiceDelivery(smallerWorkforce, requestedAt, lastOrder);
    if (!slower) throw new Error('Expected a delivery estimate with three slots.');
    expect(estimate.year * 12 + estimate.month).toBeLessThan(slower.year * 12 + slower.month);

    resolveSectServicesForMonth(state, { year: 1066, month: 2, day: 1 });
    expect(state.services.filter((service) => service.assignedDiscipleId)).toHaveLength(5);
  });

  it('stores a result for a commissioned recipe instead of resolving twice', () => {
    const state = cloneInitialState();
    state.rank = 'innerDisciple';
    const recipe = Object.values(itemMap).find(
      (item) => item.kind === 'recipe' && item.realm === 'bodyForging',
    );
    if (!recipe || recipe.kind !== 'recipe') {
      throw new Error('Expected a body forging recipe in the item catalogue.');
    }
    state.services = [
      makeCommissionCraftingService(
        'commission-0',
        { year: 1066, month: 1, day: 1 },
        recipe,
        3,
        100,
      ),
    ];

    resolveSectServicesForMonth(state, { year: 1066, month: 2, day: 1 });
    resolveSectServicesForMonth(state, { year: 1066, month: 3, day: 1 });

    const order = state.services[0];
    expect(order.status).toBe('ready');
    if (order.kind !== 'commissionCrafting') {
      throw new Error('Expected a commissioned crafting service.');
    }
    expect(order.resultItems).toBeDefined();
    const historyLength = (state.serviceHistory ?? []).length;

    resolveSectServicesForMonth(state, { year: 1066, month: 3, day: 1 });

    expect(state.serviceHistory ?? []).toHaveLength(historyLength);
  });

  it('returns the original item when a reforge attempt fails', () => {
    const state = cloneInitialState();
    state.rank = 'coreDisciple';
    const source = Object.values(itemMap).find((item) => item.kind === 'clothing');
    if (!source) {
      throw new Error('Expected a clothing item in the item catalogue.');
    }
    state.services = [
      makeReforgeService(
        'reforge-0',
        { year: 1066, month: 1, day: 1 },
        { ...source, hiddenPotential: 1, stacks: 1 },
        100,
        [],
      ),
    ];

    resolveSectServicesForMonth(state, { year: 1066, month: 2, day: 1 });
    const delivery = state.services[0].resolvesAt;
    if (!delivery) throw new Error('Expected an assigned delivery date.');
    resolveSectServicesForMonth(state, delivery);

    const order = state.services[0];
    expect(order.status).toBe('ready');
    if (order.kind !== 'reforge') {
      throw new Error('Expected a reforge service.');
    }
    expect(order.resultItem?.name).toBe(source.name);
    expect(order.resultItem?.hiddenPotential).toBe(order.outcome === 'failure' ? 1 : 0);
  });
});

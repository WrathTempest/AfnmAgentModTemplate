import { addMetric } from '../util/playerMetrics';
import type { ThunkAction, UnknownAction } from '@reduxjs/toolkit';
import type { RootState } from '../store';
import { locationMap } from '../data/locations/locations';
import { getVaultPaymentPlan } from '../data/locations/sect/sectTreasureVault';
import { getSlipMissionHallQuests, updateBuildingState } from '../store/slices/locationSlice';
import { itemMap } from '../data/items/items';
import {
  addFavour,
  addItemBatch,
  addRecipe,
  removeItemBatch,
  setFavoriteItems,
} from '../store/slices/inventorySlice';
import {
  addCraftingTechnique,
  addTechnique,
  learnManual,
} from '../store/slices/playerSlice';
import type { Item } from '../types/item';
import type {
  VaultBuilding,
  VaultBuildingState,
  VaultOffering,
  MissionBuildingState,
} from '../types/location';
import { realms, type Realm } from '../types/realm';
import type { CalendarState } from '../types/reduxState';
import { getFullItem } from '../util/getFullItem';
import { getFlags } from '../util/getFlags';
import { getGlobalModFlags } from '../util/globalModFlags';
import { getItemKey } from '../util/itemMatching';
import { resonantMeditationRoom } from '../data/house/resonantMeditationRoom';
import { blueprintMap } from '../data/items/blueprints/blueprints';

export const getReclaimableVaultOfferingId = (
  purchased: readonly string[],
  inventory: RootState['inventory'],
  locations: RootState['location']['locations'],
): string | undefined => {
  const roomName = resonantMeditationRoom.name;
  if (!purchased.includes(roomName)) return undefined;

  const blueprintName = blueprintMap[roomName].name;
  const hasBlueprint = [inventory.items, inventory.storage ?? []].some((items) =>
    items.some((item) => item.name === blueprintName && item.stacks > 0),
  );
  if (hasBlueprint) return undefined;

  const hasRoom = Object.values(locations).some(({ buildingState }) => {
    const house = buildingState?.house;
    return house?.kind === 'house' && house.houseData.rooms.some((room) => room?.name === roomName);
  });
  return hasRoom ? undefined : roomName;
};

export type ClaimVaultResult =
  | { ok: true; rewards: Item[]; offering: VaultOffering }
  | {
      ok: false;
      reason: 'already_purchased' | 'no_vault' | 'no_slip' | 'empty_offering' | 'realm_locked';
    };

export const getAvailableVaultMissionSlipRealms = (
  flags: Record<string, number>,
  calendar: CalendarState,
  effectiveContentRealm: Realm,
  existingMissionState: MissionBuildingState | undefined,
  locationName: string,
): Realm[] =>
  getSlipMissionHallQuests(
    flags,
    calendar,
    effectiveContentRealm,
    existingMissionState,
    locationName,
  ).map((mission) => mission.realm);

export const canAccessVaultFloor = (
  floorRealm: Realm,
  hasFloorSlip: boolean,
  availableMissionSlipRealms: readonly Realm[],
): boolean =>
  hasFloorSlip ||
  availableMissionSlipRealms.some(
    (missionRealm) => realms.indexOf(missionRealm) >= realms.indexOf(floorRealm),
  );

/**
 * True if any item has `upgradedFrom` pointing at `itemName`. Mirrors the
 * auto-favorite rule from `handleAddItem` so the vault claim path flags the
 * same items the event-drop path would flag.
 */
export const isItemUpgradeable = (itemName: string): boolean => {
  for (const item of Object.values(itemMap)) {
    if (item.upgradedFrom?.name === itemName) {
      return true;
    }
  }
  return false;
};

/**
 * True for permanent-bonus pills (e.g. Ninefold Reservoir Pill) that grant
 * lifetime stat boosts on consumption.
 */
export const isPermanentBonusPill = (itemName: string): boolean => {
  const item = itemMap[itemName];
  return item?.kind === 'pill' && item.pillKind === 'consumable';
};

/**
 * Returns the item keys the vault claim should auto-favorite. Issue #11101:
 * vault rewards previously reached the inventory without this flag.
 */
export const autoFavoriteKeysForRewards = (rewards: Item[]): string[] =>
  rewards
    .filter((reward) => isItemUpgradeable(reward.name) || isPermanentBonusPill(reward.name))
    .map(getItemKey);

const balanceFor = (inventory: RootState['inventory'], vault: VaultBuilding, realm: Realm): number =>
  inventory.items.find((item) => item.name === vault.slips[realm].name)?.stacks ?? 0;

/**
 * Thunk that processes a vault offering claim: deducts the slip payment,
 * lands each reward in the inventory, learns non-inventory rewards, and
 * auto-favorites upgradeable items and permanent-bonus pills (issue #11101).
 */
export const claimVaultOffering = (
  offering: VaultOffering,
  activeRealm: Realm,
): ThunkAction<ClaimVaultResult, RootState, unknown, UnknownAction> =>
  (dispatch, getState): ClaimVaultResult => {
    const state = getState();
    const locationData = state.location;
    const inventory = state.inventory;
    const location = locationMap[locationData.current];
    const vault = location.buildings?.find(
      (building): building is VaultBuilding => building.kind === 'vault',
    );
    if (!vault) return { ok: false, reason: 'no_vault' };

    const offeringRealm = realms.find((realm) =>
      vault.itemPool[realm].some((vaultOffering) => vaultOffering.id === offering.id),
    );
    if (offeringRealm && offeringRealm !== activeRealm) {
      return { ok: false, reason: 'empty_offering' };
    }
    const realmForClaim = offeringRealm ?? activeRealm;
    if (vault.itemPool[realmForClaim].length === 0) {
      return { ok: false, reason: 'empty_offering' };
    }
    const reward = vault.itemPool[realmForClaim].find((entry) => entry.id === offering.id);
    if (reward?.repeatableFavour !== undefined) {
      // A higher slip has its own, more valuable exchange on its floor.
      if (balanceFor(inventory, vault, realmForClaim) < reward.cost) {
        return { ok: false, reason: 'no_slip' };
      }
      dispatch(removeItemBatch([{ name: vault.slips[realmForClaim].name, stacks: reward.cost }]));
      dispatch(addFavour(reward.repeatableFavour));
      addMetric('vaultSlipsSpent/' + realmForClaim, reward.cost);
      return { ok: true, rewards: [], offering: reward };
    }
    const player = state.player.player;
    const actualRealm = player.realmOverride ?? player.realm;
    const contentRealmOverride = player.contentRealmOverride;
    const effectiveContentRealm =
      contentRealmOverride &&
      realms.indexOf(contentRealmOverride) > realms.indexOf(actualRealm)
        ? contentRealmOverride
        : actualRealm;
    const missionBuildingState =
      locationData.locations[locationData.current]?.buildingState.mission;
    const existingMissionState =
      missionBuildingState?.kind === 'mission' ? missionBuildingState : undefined;
    const availableMissionSlipRealms = getAvailableVaultMissionSlipRealms(
      getFlags(state, getGlobalModFlags()),
      state.calendar,
      effectiveContentRealm,
      existingMissionState,
      locationData.current,
    );
    if (
      !canAccessVaultFloor(
        realmForClaim,
        balanceFor(inventory, vault, realmForClaim) > 0,
        availableMissionSlipRealms,
      )
    ) {
      return { ok: false, reason: 'realm_locked' };
    }

    const vaultState = locationData.locations[locationData.current]?.buildingState.vault;
    const purchased = vaultState?.kind === 'vault' ? vaultState.purchased : [];
    if (purchased.includes(offering.id)) {
      const reclaimableId = getReclaimableVaultOfferingId(purchased, inventory, locationData.locations);
      if (offering.id !== reclaimableId) {
        return { ok: false, reason: 'already_purchased' };
      }
      const blueprint = blueprintMap[resonantMeditationRoom.name];
      dispatch(addItemBatch([{ name: blueprint.name, stacks: 1 }]));
      return { ok: true, rewards: [blueprint], offering };
    }

    const paymentPlan = getVaultPaymentPlan(realmForClaim, offering.cost, (realm) =>
      balanceFor(inventory, vault, realm),
    );
    const planEntries = (Object.entries(paymentPlan) as [Realm, number][]).filter(
      ([, stacks]) => stacks > 0,
    );
    if (planEntries.length === 0) return { ok: false, reason: 'no_slip' };

    const rewards = offering.rewards.map(getFullItem);
    const toInventory: Item[] = [];
    for (const reward of rewards) {
      if (reward.kind === 'action') {
        dispatch(addCraftingTechnique(reward.technique));
      } else if (reward.kind === 'technique' && reward.subKind === 'technique') {
        dispatch(addTechnique({ name: reward.technique }));
      } else if (reward.kind === 'manual') {
        dispatch(learnManual(reward));
      } else if (reward.kind === 'recipe') {
        dispatch(addRecipe(reward.name));
      } else {
        toInventory.push(reward);
      }
    }

    dispatch(
      removeItemBatch(
        planEntries.map(([slipRealm, stacks]) => ({
          name: vault.slips[slipRealm].name,
          stacks,
        })),
      ),
    );
    if (toInventory.length > 0) {
      dispatch(addItemBatch(toInventory));
      const autoFavoriteKeys = autoFavoriteKeysForRewards(toInventory);
      if (autoFavoriteKeys.length > 0) {
        dispatch(setFavoriteItems(autoFavoriteKeys));
      }
    }
    const nextState: VaultBuildingState = {
      kind: 'vault',
      purchased: [...purchased, offering.id],
    };
    dispatch(
      updateBuildingState({ location: locationData.current, building: 'vault', state: nextState }),
    );
    addMetric('vaultOfferingsClaimed/' + realmForClaim);
    for (const [slipRealm, stacks] of planEntries) addMetric('vaultSlipsSpent/' + slipRealm, stacks);
    return { ok: true, rewards, offering };
  };

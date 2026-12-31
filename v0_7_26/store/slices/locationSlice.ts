import { Action, PayloadAction, ThunkAction, createSlice } from '@reduxjs/toolkit';
import Prando from 'prando';
import type { RootState } from '..';
import { locationMap } from '../../data/locations/locations';
import { nineMountainSect } from '../../data/locations/sect/nineMountainSect';
import { questMap } from '../../data/quests/quests';
import {
  AcceptedRequest,
  CraftingMission,
  EnchantmentShopBuilding,
  FavourExchangeBuilding,
  GameLocation,
  HouseBuildingState,
  LocationBuilding,
  LocationBuildingState,
  MarketBuilding,
  MarketTokenStock,
  MissionBuildingState,
  Request,
  RequestBoardBuilding,
  RequestBoardBuildingState,
  RumoursBuildingState,
  SectMission,
  ShopBuildingState,
  ShopItem,
} from '../../types/location';
import {
  LocationState,
  LocationContentsState,
  GameDataState,
  PlayerState,
  QuestState,
} from '../../types/reduxState';
import { Quest } from '../../types/quest';
import { rarities } from '../../types/rarity';
import { Realm, RealmProgress, realms } from '../../types/realm';
import { evalExp } from '../../util/evalExpNoFloor';
import { selectMapEvent } from '../../util/mapEventUtils';
import { getFlags } from '../../util/getFlags';
import { itemMap } from '../../data/items/items';
import { craftingActionMasteryFlag, learnedManualFlag, techniqueMasteryFlag } from '../../util/flag';
import { getGlobalModFlags } from '../../util/globalModFlags';
import { discoverUnlockedLocations } from '../../util/locationUtils';
import type { CalendarState } from '../../types/reduxState';
import { enchantmentItems } from '../../data/items/enchantment/enchantments';
import { mysticalRegionKeys } from '../../data/mysticalRegion/keys/keys';
import { rewardPoolMap } from '../../data/mysticalRegion/keys/rewardPools/rewardsPools';
import { modHooksRegistry } from '../../mod/modHooks';
import { getAllPartyMembers } from '../../util/isCharacterInParty';
import { updateCharacterNotifications } from './charactersSlice';
import { sectRanks, type SectRank } from '../../types/sect';
import { sectBattleMissionOffers } from '../../data/quests/sectBattleQuests';
import { getRotatingTokenShopStock } from '../../util/getRotatingTokenShopStock';

// The Tomb of Lu Bu Lin enchantment shop is intended to sell only the
// enchants that are reachable from the keys the player can use to open a
// Mystical Region. Build that allowlist once at module load: walk every
// key, follow its `rewardPools` references through `rewardPoolMap`, and
// collect every reward item name. The pool item names are produced by the
// same `enchantmentToItemName(enchant)` helper that builds the master
// `enchantmentItems` list, so a plain name lookup is the right bridge.
//
// The pool items are the canonical source of truth for what the keys can
// reward: Celadon Flame enchants (`flame`), Part Recovery enchants
// (`partRecovery_*` from `moEnchants/formationRecovery`), and other
// `moEnchants` / `mine` enchants are simply not referenced by any
// reward pool, so they're naturally absent from the shop without needing
// ad-hoc exclusion filters. The Mo Haolang token shop and the auction's
// natural enchantment roll on equipment both bypass this filter entirely
// and continue to surface those enchants (per Lyeeedar, issue #8453:
// "The shop should ONLY contain enchants available from the KEYS you can
// use, no other ones.").
const keyReachableEnchantmentItemNames: ReadonlySet<string> = new Set(
  mysticalRegionKeys.flatMap((key) =>
    key.rewardPools
      .map((poolName) => rewardPoolMap[poolName])
      .filter((pool): pool is NonNullable<typeof pool> => pool !== undefined)
      .flatMap((pool) => pool.rewards.map((reward) => reward.item.name)),
  ),
);

export const getMissionHallQuests = (
  gameData: GameDataState,
  flags: Record<string, number>,
  quests: QuestState,
  calendar: CalendarState,
  playerRealm: Realm,
  playerRealmProgress: RealmProgress,
  locationName = '',
) => {
  const unlockedLocations: GameLocation[] = [];
  discoverUnlockedLocations(flags, unlockedLocations);

  const acceptedQuests = quests.quests
    .map((e) => questMap[e.name] as Quest)
    .filter((e) => e?.category === 'missionHall');
  const acceptedSet = new Set(acceptedQuests.map((e) => e.name));

  // Walk the realm ladder by whether missions are *defined* at the tier, not
  // by whether any are unaccepted. A bodyForging player who accepted their
  // only culling missions must still see bodyForging entries (issue #11069),
  // not have meridianOpening collection tasks pulled in to fill the hall.
  // The walks only fire when the tier has literally nothing defined.
  const realmIndex = realms.indexOf(playerRealm);
  const hasMissionsAt = (realm: Realm): boolean =>
    unlockedLocations.some((loc) =>
      loc.missions?.some(
        (m) => !m.missionType && m.realm === realm && evalExp(m.condition, flags),
      ),
    );

  let servingRealm: Realm = playerRealm;
  if (!hasMissionsAt(playerRealm)) {
    // Search downward through realms below the player's, closest first.
    for (let i = realmIndex - 1; i >= 1; i--) {
      if (hasMissionsAt(realms[i])) {
        servingRealm = realms[i];
        break;
      }
    }
  }
  // Only walk upward when the player's tier (and the downward search) found
  // nothing defined. Mundane and lifeFlourishing+ players fall upward here;
  // bodyForging+ players only land here if their tier really is empty, so
  // they cannot leak higher-realm content into the hall.
  if (!hasMissionsAt(servingRealm)) {
    for (let i = 1; i < realms.length; i++) {
      if (hasMissionsAt(realms[i])) {
        servingRealm = realms[i];
        break;
      }
    }
  }
  // bodyForging is the final defensive fallback so mundane players with
  // nothing defined anywhere still see entries.
  if (!hasMissionsAt(servingRealm)) {
    servingRealm = 'bodyForging';
  }

  const servingRealmMissions = unlockedLocations.flatMap(
    (loc) =>
      loc.missions?.filter(
        (m) => !m.missionType && m.realm === servingRealm && evalExp(m.condition, flags),
      ) ?? [],
  );

  // Get previous realm missions if available. bodyForging is the minimum
  // realm with hall content, so use it as the "previous" fallback for
  // mundane players instead of returning empty.
  const previousRealm = realmIndex > 0 ? realms[realmIndex - 1] : 'bodyForging';
  const previousRealmMissions = unlockedLocations.flatMap(
    (loc) =>
      loc.missions?.filter(
        (m) => !m.missionType && m.realm === previousRealm && evalExp(m.condition, flags),
      ) ?? [],
  );

  // Combine missions based on realm progress
  let validMissions: SectMission[] = [];

  // If we're in Late progress, use only the serving realm
  if (playerRealmProgress === 'Late') {
    validMissions = servingRealmMissions;
  }
  // If we're in Middle progress, use 3:1 ratio (75% current, 25% previous)
  else if (playerRealmProgress === 'Middle') {
    validMissions = [...servingRealmMissions, ...previousRealmMissions];
  }
  // If we're in Early progress, use 1:1 ratio (50% current, 50% previous)
  else {
    validMissions = [...servingRealmMissions, ...previousRealmMissions];
  }

  let weightedMissions: SectMission[] = [];
  for (const mission of validMissions) {
    if (acceptedSet.has(mission.quest)) {
      continue;
    }

    // Base weight from mission rarity
    const baseWeight = rarities.length - rarities.indexOf(mission.rarity);
    let finalWeight = baseWeight;

    // Apply realm progress-based weighting
    if (playerRealmProgress === 'Late') {
      // In Late progress, we've already filtered out previous realm missions
      finalWeight = baseWeight;
    } else if (playerRealmProgress === 'Middle') {
      // In Middle progress, aim for 75% current, 25% previous
      if (mission.realm === servingRealm) {
        finalWeight = baseWeight * 3; // 3:1 ratio for serving realm
      } else {
        finalWeight = baseWeight;
      }
    } else {
      // In Early progress, aim for 50% current, 50% previous
      finalWeight = baseWeight; // Equal weighting
    }

    // Add the mission to the weighted pool multiple times based on its weight
    for (let i = 0; i < finalWeight; i++) {
      weightedMissions.push(mission);
    }
  }

  // Pull up to 8 available missions from the weighted pool. Previously the
  // loop was bounded by 8 - acceptedQuests.length, which goes negative
  // once the player has 8+ active missionHall quests in their log. That
  // drops the hall to zero entries until enough quests are completed to
  // fall back below the threshold, even though more missions are available
  // to accept. The MissionHallScreen already filters the chosen set by
  // what's in the quest log, so showing a full set here is safe (accepted
  // ones are just not rendered as Accept buttons).
  const rng = new Prando(calendar.year + ':' + calendar.month + ':' + locationName);
  const chosenMissions: SectMission[] = [];
  for (let i = 0; i < 8 && weightedMissions.length > 0; i++) {
    const chosen = weightedMissions[rng.nextInt(0, weightedMissions.length - 1)];

    weightedMissions = weightedMissions.filter((e) => e.quest !== chosen.quest);
    chosenMissions.push(chosen);
  }

  return chosenMissions;
};

/**
 * Select the quarterly vault missions. The selected offers are kept
 * in the mission building state, so ordinary monthly building updates cannot
 * reroll them during the quarter.
 */
export const getSlipMissionHallQuests = (
  flags: Record<string, number>,
  calendar: CalendarState,
  playerRealm: Realm,
  existingState?: MissionBuildingState,
  locationName = '',
): SectMission[] => {
  const refreshKey = Math.floor((calendar.year * 12 + calendar.month - 1) / 3);
  const unlockedLocations: GameLocation[] = [];
  discoverUnlockedLocations(flags, unlockedLocations);

  const existingBattleMission = existingState?.slipMissionRefreshKey === refreshKey
    ? existingState.slipMissions?.find((mission) => mission.missionType === 'slipBattle')
    : undefined;
  const battleMissions = sectBattleMissionOffers(
    existingBattleMission?.realm ?? (playerRealm === 'mundane' ? 'bodyForging' : playerRealm),
    flags,
  );
  const available = [
    ...unlockedLocations.flatMap(
      (location) =>
        location.missions?.filter(
          (mission) => mission.missionType !== undefined && evalExp(mission.condition, flags),
        ) ?? [],
    ),
    ...battleMissions,
  ];

  const playerRealmIndex = Math.max(realms.indexOf(playerRealm), 1);
  const servingRealm =
    [...realms.slice(1, playerRealmIndex + 1)]
      .reverse()
      .find((realm) => available.some(
        (mission) => mission.realm === realm && mission.missionType !== 'slipBattle',
      )) ??
    realms.slice(1).find((realm) => available.some(
      (mission) => mission.realm === realm && mission.missionType !== 'slipBattle',
    ));

  const servingRealmIndex = servingRealm ? realms.indexOf(servingRealm) : -1;
  const previousRealm = servingRealmIndex > 1 ? realms[servingRealmIndex - 1] : undefined;
  const offerRealms = servingRealm
    ? (previousRealm ? [servingRealm, previousRealm] : [servingRealm])
    : [];
  const missionTypes: NonNullable<SectMission['missionType']>[] = ['slipCombat', 'slipCrafting'];
  const offerPairs = offerRealms.flatMap((realm) =>
    missionTypes
      .filter((missionType) =>
        available.some((mission) => mission.realm === realm && mission.missionType === missionType),
      )
      .map((missionType) => ({ realm, missionType })),
  );

  if (battleMissions.length) {
    offerPairs.push({ realm: battleMissions[0].realm, missionType: 'slipBattle' });
  }

  if (
    existingState?.slipMissionRefreshKey === refreshKey &&
    existingState.slipMissions?.length === offerPairs.length &&
    offerPairs.every(({ realm, missionType }) =>
      existingState.slipMissions?.some(
        (mission) =>
          mission.realm === realm &&
          mission.missionType === missionType &&
          available.some((offer) => offer.quest === mission.quest),
      ),
    )
  ) {
    return existingState.slipMissions;
  }

  const rng = new Prando(`slip-missions:${refreshKey}:${locationName}`);
  return offerPairs.map(({ realm, missionType }) => {
    const matching = available.filter(
      (mission) => mission.realm === realm && mission.missionType === missionType,
    );
    const existingMission = existingState?.slipMissionRefreshKey === refreshKey
      ? existingState.slipMissions?.find(
          (mission) => matching.some((offer) => offer.quest === mission.quest),
        )
      : undefined;
    if (existingMission) return existingMission;
    return matching[rng.nextInt(0, matching.length - 1)];
  });
};

export const getCraftingMissions = (
  gameData: GameDataState,
  flags: Record<string, number>,
  quests: QuestState,
  calendar: CalendarState,
  playerRealm: Realm,
  playerRealmProgress: RealmProgress = 'Middle',
) => {
  const unlockedLocations: GameLocation[] = [];
  discoverUnlockedLocations(flags, unlockedLocations);

  const acceptedQuests = quests.quests
    .map((e) => questMap[e.name] as Quest)
    .filter((e) => e?.category === 'craftingMission');
  const acceptedSet = new Set(acceptedQuests.map((e) => e.name));

  // Mirror getMissionHallQuests: walk by whether crafting missions are
  // defined at the tier (issue #11069). Walks only fire when the tier has
  // literally nothing defined.
  const realmIndex = realms.indexOf(playerRealm);
  const hasMissionsAt = (realm: Realm): boolean =>
    unlockedLocations.some((loc) =>
      loc.crafting?.some((m) => m.realm === realm && evalExp(m.condition, flags)),
    );

  let servingRealm: Realm = playerRealm;
  if (!hasMissionsAt(playerRealm)) {
    // Search downward through realms below the player's, closest first.
    for (let i = realmIndex - 1; i >= 1; i--) {
      if (hasMissionsAt(realms[i])) {
        servingRealm = realms[i];
        break;
      }
    }
  }
  // Only walk upward when the player's tier (and the downward search) found
  // nothing defined. See getMissionHallQuests for the matching comment.
  if (!hasMissionsAt(servingRealm)) {
    for (let i = 1; i < realms.length; i++) {
      if (hasMissionsAt(realms[i])) {
        servingRealm = realms[i];
        break;
      }
    }
  }
  // bodyForging is the final defensive fallback so mundane players with
  // nothing defined anywhere still see entries.
  if (!hasMissionsAt(servingRealm)) {
    servingRealm = 'bodyForging';
  }

  const servingRealmMissions = unlockedLocations.flatMap(
    (loc) =>
      loc.crafting?.filter((m) => m.realm === servingRealm && evalExp(m.condition, flags)) ?? [],
  );

  // Get previous realm missions if available. bodyForging is the minimum
  // realm with hall content, so use it as the "previous" fallback for
  // mundane players instead of returning empty.
  const previousRealm = realmIndex > 0 ? realms[realmIndex - 1] : 'bodyForging';
  const previousRealmMissions = unlockedLocations.flatMap(
    (loc) =>
      loc.crafting?.filter((m) => m.realm === previousRealm && evalExp(m.condition, flags)) ?? [],
  );

  // Combine missions based on realm progress
  let validMissions: CraftingMission[] = [];

  // If we're in Late progress, use only the serving realm
  if (playerRealmProgress === 'Late') {
    validMissions = servingRealmMissions;
  }
  // If we're in Middle progress, use 3:1 ratio (75% current, 25% previous)
  else if (playerRealmProgress === 'Middle') {
    validMissions = [...servingRealmMissions, ...previousRealmMissions];
  }
  // If we're in Early progress, use 1:1 ratio (50% current, 50% previous)
  else {
    validMissions = [...servingRealmMissions, ...previousRealmMissions];
  }

  let weightedMissions: CraftingMission[] = [];
  for (const mission of validMissions) {
    if (acceptedSet.has(mission.quest)) {
      continue;
    }

    // Base weight from mission rarity
    const baseWeight = rarities.length - rarities.indexOf(mission.rarity);
    let finalWeight = baseWeight;

    // Apply realm progress-based weighting
    if (playerRealmProgress === 'Late') {
      // In Late progress, we've already filtered out previous realm missions
      finalWeight = baseWeight;
    } else if (playerRealmProgress === 'Middle') {
      // In Middle progress, aim for 75% current, 25% previous
      if (mission.realm === servingRealm) {
        finalWeight = baseWeight * 3; // 3:1 ratio for serving realm
      } else {
        finalWeight = baseWeight;
      }
    } else {
      // In Early progress, aim for 50% current, 50% previous
      finalWeight = baseWeight; // Equal weighting
    }

    // Add the mission to the weighted pool multiple times based on its weight
    for (let i = 0; i < finalWeight; i++) {
      weightedMissions.push(mission);
    }
  }

  // Pull up to 8 available missions from the weighted pool. See the
  // matching comment in getMissionHallQuests for why the upper bound was
  // decoupled from acceptedQuests.length.
  const rng = new Prando(calendar.year + ':' + calendar.month);
  const chosenMissions: CraftingMission[] = [];
  for (let i = 0; i < 8 && weightedMissions.length > 0; i++) {
    const chosen = weightedMissions[rng.nextInt(0, weightedMissions.length - 1)];

    weightedMissions = weightedMissions.filter((e) => e.quest !== chosen.quest);
    chosenMissions.push(chosen);
  }

  return chosenMissions;
};

export const getRequestBoardQuests = (
  locationName: string,
  flags: Record<string, number>,
  quests: QuestState,
  calendar: CalendarState,
  playerRealm: Realm,
  buildingDef: RequestBoardBuilding,
  locationState: LocationState,
): { requests: Request[]; accepted: AcceptedRequest[] } => {
  let servingRealm: Realm | undefined;
  for (let i = realms.indexOf(playerRealm); i >= 0; i--) {
    const realmRequests = buildingDef.requests[realms[i]].filter((e) =>
      evalExp(e.condition, flags),
    );
    if (realmRequests.length > 0) {
      servingRealm = realms[i];
      break;
    }
  }

  // If no valid mission, iterate up instead
  if (!servingRealm) {
    for (let i = realms.indexOf(playerRealm) + 1; i < realms.length; i++) {
      const realmRequests = buildingDef.requests[realms[i]].filter((e) =>
        evalExp(e.condition, flags),
      );
      if (realmRequests.length > 0) {
        servingRealm = realms[i];
        break;
      }
    }
  }

  const servingRealmRequests = servingRealm
    ? buildingDef.requests[servingRealm].filter((request) => evalExp(request.condition, flags))
    : [];
  const servingRealmIndex = servingRealm ? realms.indexOf(servingRealm) : -1;
  const previousRealm = servingRealmIndex > 1 ? realms[servingRealmIndex - 1] : undefined;
  const previousRealmRequests = previousRealm
    ? buildingDef.requests[previousRealm].filter((request) => evalExp(request.condition, flags))
    : [];
  const validMissions = [...servingRealmRequests, ...previousRealmRequests];

  // Get accepted quests for this specific location
  const locationBuildingState = locationState.locations[locationName]?.buildingState
    ?.requestBoard as RequestBoardBuildingState;
  const acceptedAtThisLocation = locationBuildingState?.accepted ?? [];
  const filteredAccepted = acceptedAtThisLocation.filter((e) =>
    quests.quests.some((q) => q.name === e.quest),
  );
  const acceptedSet = new Set(filteredAccepted.map((e) => e.quest));

  if (buildingDef.offerAll) {
    return {
      requests: validMissions.filter((mission) => !acceptedSet.has(mission.quest)),
      accepted: filteredAccepted,
    };
  }

  const rng = new Prando(calendar.year + ':' + calendar.month + ':' + locationName);
  const chosenMissions: Request[] = [];
  const chosenSet = new Set<string>();
  const requestLimit = Math.max(0, 3 - filteredAccepted.length);
  const chooseFrom = (requests: Request[], count: number): void => {
    let weightedMissions: Request[] = [];
    for (const mission of requests) {
      if (acceptedSet.has(mission.quest) || chosenSet.has(mission.quest)) continue;

      const weight = rarities.length - rarities.indexOf(mission.rarity);
      for (let i = 0; i < weight; i++) {
        weightedMissions.push(mission);
      }
    }

    for (let i = 0; i < count && weightedMissions.length > 0; i++) {
      const chosen = weightedMissions[rng.nextInt(0, weightedMissions.length - 1)];
      weightedMissions = weightedMissions.filter((mission) => mission.quest !== chosen.quest);
      chosenMissions.push(chosen);
      chosenSet.add(chosen.quest);
    }
  };

  // Keep one posting from the previous realm on the board when possible,
  // then fill the remaining slots with requests from the serving realm.
  // Previous-realm requests can fill any slots left by an exhausted serving
  // realm pool.
  chooseFrom(previousRealmRequests, Math.min(1, requestLimit));
  chooseFrom(servingRealmRequests, requestLimit - chosenMissions.length);
  chooseFrom(validMissions, requestLimit - chosenMissions.length);

  return { requests: chosenMissions, accepted: filteredAccepted };
};

function isKnownMarketTeaching(name: string, flags: Record<string, number>): boolean {
  const item = itemMap[name];
  if (item?.kind === 'action') return craftingActionMasteryFlag(item.technique) in flags;
  if (item?.kind === 'technique' && item.subKind === 'technique') {
    return techniqueMasteryFlag(item.technique) in flags;
  }
  return Boolean(flags[learnedManualFlag(name)]);
}

/**
 * Apply one update tick to a `market` or `favourExchange` building and
 * return the resulting `ShopBuildingState`. Exported for direct unit
 * testing.
 *
 * Behaviour:
 *  - The existing `refreshCountdown` is decremented once per call.
 *  - Stock is regenerated when any of these is true:
 *      * `refreshCountdown` has reached 0 or below;
 *      * the saved state has no items (defensive first-vis path);
 *      * the caller asked for a forced refresh (`force === true`).
 *
 * The caller is responsible for any realm-change trigger: both the
 * monthly tick (`advanceBuildingsMonth`) and the breakthrough-time
 * force-refresh (`forceUpdateBuildings`) already use this helper with the
 * correct `force` flag, so a realm change that needs to bump stock
 * immediately must go through one of those dispatchers rather than
 * inferring it from per-shop state here.
 *
 * Token-currency markets (`building.tokenCurrency` set) are regenerated
 * from the per-realm token stock list, mirroring the previous in-place
 * logic.
 */
export const getUpdatedMarketShopState = (
  shopBuilding: MarketBuilding | FavourExchangeBuilding,
  previousState: ShopBuildingState | undefined,
  calendar: CalendarState,
  playerRealm: Realm,
  force: boolean,
  sectRank: SectRank = 'outerDisciple',
  flags: Record<string, number> = {},
): ShopBuildingState => {
  const rotation = shopBuilding.kind === 'market' ? shopBuilding.rotation : undefined;
  const refreshFlag = shopBuilding.kind === 'market' ? shopBuilding.refreshOnFlagChange : undefined;
  const stockFlagValue = refreshFlag ? (flags[refreshFlag] ?? 0) : undefined;
  const stockFlagChanged = previousState?.stockFlagValue !== stockFlagValue;
  const rotationMonth = calendar.year * 12 + calendar.month - 1;
  // Reopening or forcing a building refresh must not refill purchased monthly offers.
  const sameMonth = previousState?.rotationMonth === rotationMonth;
  if (
    rotation &&
    sameMonth &&
    previousState?.rotationOffers &&
    !stockFlagChanged &&
    !previousState.items.some((item) => isKnownMarketTeaching(item.name, flags))
  ) {
    return previousState;
  }
  const previousShopFavorites =
    previousState?.kind === 'shop' ? (previousState.favorites ?? []) : [];
  let shopState: ShopBuildingState =
    previousState?.kind === 'shop'
      ? { ...previousState, favorites: previousShopFavorites }
      : { kind: 'shop', items: [], refreshCountdown: 0, favorites: previousShopFavorites };
  shopState.refreshCountdown--;

  if (
    shopState.refreshCountdown <= 0 ||
    shopState.items.length === 0 ||
    force ||
    stockFlagChanged
  ) {
    if (shopBuilding.kind === 'market') {
      const tokenCurrency = shopBuilding.tokenCurrency;
      if (tokenCurrency) {
        const marketBuilding = shopBuilding;
        const flatStock: MarketTokenStock[] = [];
        for (let i = 0; i < realms.length; i++) {
          const r = realms[i];
          for (const entry of tokenCurrency.tokenStock[r]) {
            if (entry.item.condition && !evalExp(entry.item.condition, flags)) continue;
            flatStock.push(entry);
          }
          if (flatStock.length > 0 && i >= realms.indexOf(playerRealm)) {
            break;
          }
        }
        const eligible = flatStock.filter(
          (entry) => !isKnownMarketTeaching(entry.item.name, flags),
        );
        const shopKey = shopBuilding.id ?? 'market';
        const toShopItem = (entry: MarketTokenStock) => ({
          ...entry.item,
          tokenCost: entry.tokenCost,
        });
        const offers = rotation
          ? getRotatingTokenShopStock(eligible, rotation.stockCount, calendar, shopKey)
          : eligible;
        let items: ShopItem[] = offers.map(toShopItem);
        let rotationOffers = items.map((item) => item.name);
        if (rotation && sameMonth && previousState && !stockFlagChanged) {
          const unsold = new Set(previousState.items.map((item) => item.name));
          const sold = previousState.rotationOffers?.filter((name) => !unsold.has(name)) ?? [];
          items = previousState.items
            .filter((item) => !isKnownMarketTeaching(item.name, flags))
            .slice(0, Math.max(0, rotation.stockCount - sold.length));
          const reserved = new Set([...sold, ...items.map((item) => item.name)]);
          const replacements = getRotatingTokenShopStock(
            eligible.filter((entry) => !reserved.has(entry.item.name)),
            rotation.stockCount - reserved.size,
            calendar,
            shopKey,
          );
          items.push(...replacements.map(toShopItem));
          rotationOffers = [...sold, ...items.map((item) => item.name)];
        }
        shopState = {
          kind: 'shop',
          items,
          refreshCountdown: marketBuilding.refreshMonths,
          favorites: previousShopFavorites,
          ...(rotation ? { rotationMonth, rotationOffers } : {}),
        };
      } else {
        // eslint-disable-next-line @typescript-eslint/no-use-before-define
        const regenerated = getShopStock(shopBuilding, calendar, playerRealm, sectRank, flags);
        regenerated.favorites = previousShopFavorites;
        shopState = regenerated;
      }
    } else {
      // `favourExchange` buildings share the standard item pool path.
      // eslint-disable-next-line @typescript-eslint/no-use-before-define
      const regenerated = getShopStock(shopBuilding, calendar, playerRealm, sectRank, flags);
      regenerated.favorites = previousShopFavorites;
      shopState = regenerated;
    }
  }

  if (refreshFlag) shopState.stockFlagValue = stockFlagValue;
  return shopState;
};

const getShopStock = (
  shopBuilding: MarketBuilding | FavourExchangeBuilding,
  calendar: CalendarState,
  playerRealm: Realm,
  sectRank: SectRank,
  flags: Record<string, number>,
): ShopBuildingState => {
  const itemMap: Map<string, ShopItem> = new Map();
  let highestStockRealmIndex: number | undefined;
  for (let i = 0; i < realms.length; i++) {
    const realm = realms[i];

    const realmPool = shopBuilding.itemPool[realm];
    if (realmPool.length > 0) {
      for (const item of realmPool) {
        if (item.condition && !evalExp(item.condition, flags)) continue;
        itemMap.set(item.name, item);
      }
    }

    if (itemMap.size > 0 && i >= realms.indexOf(playerRealm)) {
      highestStockRealmIndex = i;
      break;
    }
  }

  const output: ShopBuildingState = {
    kind: 'shop',
    items: [],
    refreshCountdown: shopBuilding.refreshMonths,
    favorites: [],
  };

  for (const item of itemMap.values()) {
    output.items.push({ name: item.name, stacks: item.stacks, valueModifier: item.valueModifier });
  }

  if (shopBuilding.reputationPool) {
    const playerRealmIndex = realms.indexOf(playerRealm);
    let hasReputationItems = false;
    const reputationRealmLimit = highestStockRealmIndex ?? realms.length - 1;
    for (let i = 0; i <= reputationRealmLimit; i++) {
      const realm = realms[i];

      const realmPool = shopBuilding.reputationPool[realm];
      if (realmPool.length > 0) {
        hasReputationItems = true;
        realmPool
          .filter((e) => !e.condition || evalExp(e.condition, flags))
          .forEach((e) =>
            output.items.push({
              name: e.name,
              stacks: e.stacks,
              reputation: e.reputation,
              valueModifier: e.valueModifier,
            }),
          );
      }

      if (highestStockRealmIndex === undefined && hasReputationItems && i >= playerRealmIndex) {
        break;
      }
    }
  }

  if (shopBuilding.kind === 'favourExchange' && shopBuilding.rankPools) {
    const currentRankIndex = sectRanks.indexOf(sectRank);
    for (let i = 0; i <= currentRankIndex; i++) {
      const rank = sectRanks[i];
      for (const item of shopBuilding.rankPools[rank] ?? []) {
        if (item.condition && !evalExp(item.condition, flags)) continue;
        output.items.push({ ...item });
      }
    }
  }

  output.items = output.items.filter((item) => !flags[learnedManualFlag(item.name)]);
  return output;
};

export const getEnchantmentShopStock = (
  building: EnchantmentShopBuilding,
  calendar: CalendarState,
  playerRealm: Realm,
): ShopBuildingState => {
  const minIdx = realms.indexOf('qiCondensation');
  const maxIdx = realms.indexOf('lifeFlourishing');
  const playerIdx = Math.min(Math.max(realms.indexOf(playerRealm), minIdx), maxIdx);

  const rng = new Prando(`enchantmentShop_${calendar.month}_${calendar.year}_${playerRealm}`);

  const items: ShopItem[] = [];

  for (let ri = minIdx; ri <= playerIdx; ri++) {
    const realm = realms[ri];
    const resplendentIdx = rarities.indexOf('resplendent');
    const pool = enchantmentItems.filter(
      (e) =>
        e.realm === realm &&
        rarities.indexOf(e.rarity) <= resplendentIdx &&
        // Only enchants reachable from a Mystical Region key's reward pool
        // are eligible (see `keyReachableEnchantmentItemNames` above). This
        // naturally excludes flame/moEnchants/mine/partRecovery without
        // ad-hoc targetKind or enchantmentKind filters.
        keyReachableEnchantmentItemNames.has(e.name),
    );
    if (pool.length === 0) continue;

    const count = Math.min(rng.nextInt(4, 7), pool.length);
    const remaining = pool.map((e, idx) => ({
      e,
      idx,
      weight: rarities.length - rarities.indexOf(e.rarity),
    }));

    for (let j = 0; j < count; j++) {
      const totalWeight = remaining.reduce((s, r) => s + r.weight, 0);
      let roll = rng.next() * totalWeight;
      let chosen = remaining.length - 1;
      for (let k = 0; k < remaining.length; k++) {
        roll -= remaining[k].weight;
        if (roll <= 0) {
          chosen = k;
          break;
        }
      }
      const picked = remaining[chosen];
      items.push({
        name: picked.e.name,
        stacks: 1,
        valueModifier: 1 + realms.indexOf(picked.e.realm as Realm) * 0.6,
      });
      remaining.splice(chosen, 1);
    }
  }

  return {
    kind: 'shop',
    items,
    refreshCountdown: building.refreshMonths,
    favorites: [],
  };
};

const doUpdateBuilding = (
  building: LocationBuilding,
  buildingState: LocationBuildingState | undefined,
  gameData: GameDataState,
  calendar: CalendarState,
  quests: QuestState,
  player: PlayerState,
  flags: Record<string, number>,
  force: boolean,
  locationName: string,
  locationState: LocationState,
): LocationBuildingState | undefined => {
  // Use the higher of the player's effective realm (accounting for realmOverride) or the content realm override
  // (contentRealmOverride only affects markets/missions, not the realm NPCs see the player as).
  const effectiveContentRealm = (() => {
    const actual = player.player.realmOverride ?? player.player.realm;
    const override = player.player.contentRealmOverride;
    if (!override) return actual;
    return realms.indexOf(override) > realms.indexOf(actual) ? override : actual;
  })();
  switch (building.kind) {
    case 'crafting':
    case 'cultivation':
    case 'manual':
    case 'healer':
    case 'vault':
    case 'recipe':
    case 'mine':
    case 'herbField':
    case 'custom':
    case 'compendium':
    case 'mysticalRegion':
    case 'trainingGround':
    case 'sectRegistry':
    case 'library':
    case 'tenThousandFlames':
    case 'reforge':
    case 'research':
    case 'guild':
      return undefined;
    case 'rumours': {
      const rumoursState: RumoursBuildingState =
        buildingState?.kind === 'rumours'
          ? { ...buildingState, purchased: [...buildingState.purchased] }
          : { kind: 'rumours', purchased: [] };
      return rumoursState;
    }
    case 'enchantmentShop': {
      const previousFavorites =
        buildingState?.kind === 'shop' ? (buildingState.favorites ?? []) : [];
      let enchShopState: ShopBuildingState =
        buildingState?.kind === 'shop'
          ? { ...buildingState, favorites: previousFavorites }
          : { kind: 'shop', items: [], refreshCountdown: 0, favorites: previousFavorites };
      enchShopState.refreshCountdown--;
      if (enchShopState.refreshCountdown <= 0 || enchShopState.items.length === 0 || force) {
        const regenerated = getEnchantmentShopStock(building, calendar, effectiveContentRealm);
        regenerated.favorites = previousFavorites;
        enchShopState = regenerated;
      }
      return enchShopState;
    }
    case 'market':
    case 'favourExchange':
      // The market update path is implemented in `getUpdatedMarketShopState`
      // so it can be unit tested in isolation. Callers that change the
      // player's effective realm (cultivation breakthrough, event-step realm
      // overrides) must call `forceRefreshAllBuildings` to bump stock
      // immediately rather than waiting for the next monthly tick.
      return getUpdatedMarketShopState(
        building,
        buildingState?.kind === 'shop' ? buildingState : undefined,
        calendar,
        effectiveContentRealm,
        force,
        sectRanks[flags.sectRank] ?? 'outerDisciple',
        flags,
      );
    case 'mission': {
      const previousMissionState = buildingState?.kind === 'mission' ? buildingState : undefined;
      const slipMissionRefreshKey = Math.floor((calendar.year * 12 + calendar.month - 1) / 3);
      const slipMissions = getSlipMissionHallQuests(
        flags,
        calendar,
        effectiveContentRealm,
        previousMissionState,
        locationName,
      );
      const acceptedSlipMissions =
        previousMissionState?.slipMissionRefreshKey === slipMissionRefreshKey
          ? previousMissionState.accepted.filter(
              (mission) =>
                mission.missionType !== undefined &&
                slipMissions.some((slipMission) => slipMission.quest === mission.quest),
            )
          : [];
      const missionHallState: MissionBuildingState = {
        kind: 'mission',
        missions: [
          ...getMissionHallQuests(
            gameData,
            flags,
            quests,
            calendar,
            effectiveContentRealm,
            player.player.realmProgress,
            locationName,
          ),
          ...slipMissions,
        ],
        accepted: acceptedSlipMissions,
        craftingMissions: building.offersCraftingMissions
          ? getCraftingMissions(
              gameData,
              flags,
              quests,
              calendar,
              effectiveContentRealm,
              player.player.realmProgress,
            )
          : undefined,
        craftingAccepted: building.offersCraftingMissions ? [] : undefined,
        slipMissions,
        slipMissionRefreshKey,
      };
      return missionHallState;
    }
    case 'requestBoard':
      const requestBoardState: RequestBoardBuildingState = {
        kind: 'requestBoard',
        ...getRequestBoardQuests(
          locationName,
          flags,
          quests,
          calendar,
          effectiveContentRealm,
          building,
          locationState,
        ),
      };
      return requestBoardState;
    case 'house':
      let state: HouseBuildingState =
        buildingState?.kind === 'house'
          ? { ...buildingState }
          : { kind: 'house', houseData: { rooms: [], densityFormation: undefined } };

      state.houseData = { ...state.houseData };
      state.houseData.rooms = state.houseData.rooms.map((e) =>
        e
          ? {
              ...e,
              buildingMonths: Math.max(0, e.buildingMonths - 1),
            }
          : undefined,
      );

      return state;

    case 'altar':
      return buildingState?.kind === 'altar' ? buildingState : { kind: 'altar' };
  }
};

const doUpdateMapEvents = (
  location: GameLocation,
  locationData: LocationContentsState,
  calendar: CalendarState,
  force: boolean,
  flags: Record<string, number>,
) => {
  locationData.mapEventCooldown = { ...locationData.mapEventCooldown };
  if (location.mapEventSettings) {
    const month = calendar.year * 12 + calendar.month;
    const elapsed = locationData.mapEventsUpdatedMonth === undefined
      ? 0
      : Math.max(0, month - locationData.mapEventsUpdatedMonth);
    const rng = new Prando(`${month}:${location.name}`);
    locationData.activeMapEvents = (locationData.activeMapEvents ?? []).flatMap((active) => {
      const event = location.mapEvents?.find((entry) => entry.name === active.name);
      const duration = active.duration + elapsed;
      return event && duration <= event.persist && evalExp(event.condition, flags)
        ? [{ name: active.name, duration }]
        : [];
    });
    locationData.mapEventsUpdatedMonth = month;
    locationData.mapEventSpawnCooldown = Math.max(
      0, (locationData.mapEventSpawnCooldown ?? 0) - elapsed,
    );
    if (locationData.mapEventSpawnCooldown === 0 &&
      locationData.activeMapEvents.length < location.mapEventSettings.maxActive) {
      const event = selectMapEvent(location, locationData, flags, rng.next());
      if (event) {
        locationData.activeMapEvents.push({ name: event.name, duration: 0 });
        locationData.mapEventHistory = [event.name, ...(locationData.mapEventHistory ?? [])].slice(0, 4);
        const { min, max } = location.mapEventSettings.spawnMonths;
        locationData.mapEventSpawnCooldown = rng.nextInt(min, max);
      }
    }
    return;
  }
  if (force) {
    locationData.mapEventCooldown = {};
    locationData.currentMapEventName = undefined;
  }

  const rng = new Prando(calendar.year + ':' + calendar.month + ':' + location.name);

  for (const event of location.mapEvents!) {
    const prev = locationData.mapEventCooldown[event.name];

    if (prev === undefined) {
      locationData.mapEventCooldown[event.name] = rng.nextInt(0, event.cooldown.max);
    } else {
      locationData.mapEventCooldown[event.name] = prev - 1;
    }
  }

  const currentEventName = locationData.currentMapEventName;
  if (currentEventName) {
    const currentEvent = location.mapEvents!.find((e) => e.name === currentEventName);
    if (currentEvent) {
      locationData.currentMapEventDuration += 1;

      if (
        locationData.currentMapEventDuration > currentEvent.persist ||
        !evalExp(currentEvent.condition, flags)
      ) {
        locationData.currentMapEventName = undefined;
        locationData.currentMapEventDuration = 0;

        locationData.mapEventCooldown[currentEvent.name] = rng.nextInt(
          currentEvent.cooldown.min,
          currentEvent.cooldown.max,
        );
      }
    } else {
      // Event no longer exists in data, clear it
      locationData.currentMapEventName = undefined;
      locationData.currentMapEventDuration = 0;
    }
  }

  if (locationData.currentMapEventName === undefined) {
    for (const event of location.mapEvents!.filter((e) => evalExp(e.condition, flags))) {
      const cooldown = locationData.mapEventCooldown[event.name];

      if (cooldown <= 0) {
        locationData.currentMapEventName = event.name;
        locationData.currentMapEventDuration = 0;
        break;
      }
    }
  }
};

const doUpdateLocation = (
  location: string,
  locationData: LocationState,
  gameData: GameDataState,
  calendar: CalendarState,
  quests: QuestState,
  player: PlayerState,
  flags: Record<string, number>,
  force: boolean,
) => {
  // The persisted entry may exist but be missing required fields (e.g. an
  // older save, a shallow-copied entry from another slice, or any code path
  // that wrote the location key without `buildingState`). Seed defaults
  // FIRST then merge the existing entry so a missing field falls back to its
  // default instead of leaving the entry undefined and crashing the
  // `newContents.buildingState = { ...newContents.buildingState }` below.
  const existingEntry = locationData.locations[location] as
    Partial<LocationContentsState> | undefined;
  const newContents: LocationContentsState = {
    buildingState: existingEntry?.buildingState ?? {},
    currentMapEventName: existingEntry?.currentMapEventName,
    currentMapEventDuration: existingEntry?.currentMapEventDuration ?? 0,
    mapEventCooldown: existingEntry?.mapEventCooldown ?? {},
    activeMapEvents: existingEntry?.activeMapEvents,
    mapEventSpawnCooldown: existingEntry?.mapEventSpawnCooldown,
    mapEventHistory: existingEntry?.mapEventHistory,
    mapEventsUpdatedMonth: existingEntry?.mapEventsUpdatedMonth,
  };

  const foundLocation = locationMap[location];
  if (!foundLocation) {
    return;
  }

  if (foundLocation.buildings) {
    newContents.buildingState = { ...newContents.buildingState };

    for (let i = 0; i < foundLocation.buildings.length; i++) {
      const building = foundLocation.buildings[i];
      const buildingKey =
        building.kind === 'market' ? (building.id ?? building.kind) : building.kind;
      const state = newContents.buildingState[buildingKey];

      const newState = doUpdateBuilding(
        building,
        state,
        gameData,
        calendar,
        quests,
        player,
        flags,
        force,
        location,
        locationData,
      );

      if (newState) {
        newContents.buildingState[buildingKey] = newState;
      }
    }
  }

  if (foundLocation.mapEvents) {
    doUpdateMapEvents(foundLocation, newContents, calendar, force, flags);
  }

  locationData.locations[location] = newContents;
};

const doUpdateLocations = (locationData: LocationState, state: RootState, force: boolean) => {
  const flags = getFlags(state, getGlobalModFlags());

  const unlockedLocations: GameLocation[] = [];
  discoverUnlockedLocations(flags, unlockedLocations);

  for (const location of unlockedLocations) {
    doUpdateLocation(
      location.name,
      locationData,
      state.gameData,
      state.calendar,
      state.quests,
      state.player,
      flags,
      force,
    );
  }
};

/**
 * Force-refresh every location's buildings (shops, missions, crafting
 * halls, etc.) against the player's current effective realm. Mutates
 * `state.location` in place. Mirrors what `forceUpdateBuildings` does but
 * runs on an externally-owned `RootState`, so event-step handlers that are
 * already mutating `state` mid-advance can trigger an immediate shop
 * refresh without dispatching a thunk.
 *
 * Used when an event step changes the player's effective realm (e.g.
 * `overridePlayerRealm`, `setContentRealmOverride`) so higher-realm stock
 * is visible immediately instead of after the next monthly tick. See
 * issue #8916.
 */
export const forceRefreshAllBuildings = (state: RootState): void => {
  // `state` typically arrives from processAdvance's clone, which shallow-copies
  // the location slice but leaves the inner `locations` map as the frozen
  // reference from the live store. Mutating it directly would throw
  // "Cannot add property <location>, object is not extensible" and abort the
  // calling event-step handler mid-advance, stranding the player on a
  // dialogue that can only be cleared by a manual save/load (issue #9125).
  // Mirror `forceUpdateBuildings` below: swap in a fresh, unfrozen locations
  // map before the in-place mutation.
  state.location = { ...state.location };
  state.location.locations = { ...state.location.locations };
  doUpdateLocations(state.location, state, true);
};

const initialState: LocationState = {
  current: nineMountainSect.name,
  locations: {},
  visited: [],
  currentLocationLastEvent: undefined,
  currentLocationLastEventCount: 0,
};

const locationSlice = createSlice({
  name: 'location',
  initialState,
  reducers: {
    updateLocations: (state, payload: PayloadAction<LocationState>) => {
      state.current = payload.payload.current;
      state.locations = payload.payload.locations;
      state.visited = payload.payload.visited;
      state.currentLocationLastEvent = payload.payload.currentLocationLastEvent;
      state.currentLocationLastEventCount = payload.payload.currentLocationLastEventCount;
    },
    updateBuildingState: (
      state,
      payload: PayloadAction<{
        location: string;
        building: string;
        state: LocationBuildingState;
      }>,
    ) => {
      state.locations = { ...state.locations };

      // Same defensive seeding as `doUpdateLocation` above: the persisted entry
      // may exist but be missing `buildingState`, which would crash the spread
      // on the next line with "Cannot read properties of undefined (reading
      // 'buildingState')".
      const existingEntry = state.locations[payload.payload.location] as
        Partial<LocationContentsState> | undefined;
      const locationState: LocationContentsState = {
        buildingState: existingEntry?.buildingState ?? {},
        currentMapEventName: existingEntry?.currentMapEventName,
        currentMapEventDuration: existingEntry?.currentMapEventDuration ?? 0,
        mapEventCooldown: existingEntry?.mapEventCooldown ?? {},
        activeMapEvents: existingEntry?.activeMapEvents,
        mapEventSpawnCooldown: existingEntry?.mapEventSpawnCooldown,
        mapEventHistory: existingEntry?.mapEventHistory,
        mapEventsUpdatedMonth: existingEntry?.mapEventsUpdatedMonth,
      };
      locationState.buildingState = { ...locationState.buildingState };
      locationState.buildingState[payload.payload.building] = payload.payload.state;

      state.locations[payload.payload.location] = locationState;
    },
    completeMapEvent: (
      state,
      payload: PayloadAction<{ locationName: string; eventName: string }>,
    ) => {
      state.locations = { ...state.locations };

      const locationData = { ...state.locations[payload.payload.locationName] };
      state.locations[payload.payload.locationName] = locationData;

      const rng = new Prando();

      const location = locationMap[payload.payload.locationName];
      const currentEvent = location?.mapEvents?.find((e) => e.name === payload.payload.eventName);

      if (location?.mapEventSettings) {
        locationData.activeMapEvents = locationData.activeMapEvents?.filter(
          (event) => event.name !== payload.payload.eventName,
        );
        return;
      }

      locationData.currentMapEventName = undefined;
      locationData.currentMapEventDuration = 0;

      if (currentEvent) {
        locationData.mapEventCooldown = { ...locationData.mapEventCooldown };
        locationData.mapEventCooldown[currentEvent.name] = rng.nextInt(
          currentEvent.cooldown.min,
          currentEvent.cooldown.max,
        );
      }
    },
    markCurrentLocationEvent: (state, payload: PayloadAction<number>) => {
      if (state.currentLocationLastEvent === payload.payload) {
        state.currentLocationLastEventCount++;
      } else {
        state.currentLocationLastEvent = payload.payload;
        state.currentLocationLastEventCount = 1;
      }
    },
    toggleShopItemFavorite: (
      state,
      payload: PayloadAction<{
        location: string;
        building: string;
        itemKey: string;
      }>,
    ) => {
      const locationData = state.locations[payload.payload.location];
      if (!locationData) {
        return;
      }
      const shopState = locationData.buildingState[payload.payload.building];
      if (!shopState || shopState.kind !== 'shop') {
        return;
      }
      const favorites = shopState.favorites ?? [];
      const index = favorites.indexOf(payload.payload.itemKey);
      const nextFavorites =
        index === -1 ? [...favorites, payload.payload.itemKey] : favorites.toSpliced(index, 1);
      shopState.favorites = nextFavorites;
    },
    /**
     * Toggle favourites on a batch of items at once. Each key is added if
     * missing, removed if present, independent of the others. The intended
     * use is the "Favourite all" / "Unfavourite all" affordances on shop
     * screens; passing both adds and removes in the same call produces a
     * no-op for the overlap.
     */
    setShopItemFavorites: (
      state,
      payload: PayloadAction<{
        location: string;
        building: string;
        itemKeys: string[];
        favorite: boolean;
      }>,
    ) => {
      const locationData = state.locations[payload.payload.location];
      if (!locationData) {
        return;
      }
      const shopState = locationData.buildingState[payload.payload.building];
      if (!shopState || shopState.kind !== 'shop') {
        return;
      }
      const existing = new Set(shopState.favorites ?? []);
      for (const key of payload.payload.itemKeys) {
        if (payload.payload.favorite) {
          existing.add(key);
        } else {
          existing.delete(key);
        }
      }
      shopState.favorites = Array.from(existing);
    },
  },
});

export const {
  updateLocations,
  updateBuildingState,
  completeMapEvent,
  markCurrentLocationEvent,
  toggleShopItemFavorite,
  setShopItemFavorites,
} = locationSlice.actions;

export const changeCurrentLocation = (
  location: string,
): ThunkAction<void, RootState, unknown, Action<string>> => {
  return (dispatch, getState) => {
    const state = getState();
    const locationState = { ...state.location };
    locationState.current = location;
    locationState.locations = { ...locationState.locations };
    locationState.currentLocationLastEvent = undefined;
    locationState.currentLocationLastEventCount = 0;

    if (!locationState.visited.includes(location)) {
      const flags = getFlags(state, getGlobalModFlags());
      doUpdateLocation(
        location,
        locationState,
        state.gameData,
        state.calendar,
        state.quests,
        state.player,
        flags,
        false,
      );
      locationState.visited = [...locationState.visited, location];
    }

    // Notify mod hooks of location change
    const modHooks = modHooksRegistry.getHooks();
    if (modHooks.onLocationEnter.length > 0) {
      const flags = getFlags(state, getGlobalModFlags());
      for (const interceptor of modHooks.onLocationEnter) {
        try {
          interceptor(location, flags);
        } catch (e) {
          console.error('[Mod API] onLocationEnter hook error:', e);
        }
      }
    }

    dispatch(updateLocations(locationState));

    // For every character currently following the player, the effective
    // location just changed, so their talk-notification location filter is
    // now evaluated against the new location. Share the flags calculation
    // across the party without recomputing every character in the world.
    dispatch(
      updateCharacterNotifications(getAllPartyMembers(state.characters).map((m) => m.character)),
    );
  };
};

export const advanceBuildingsMonth = (): ThunkAction<void, RootState, unknown, Action<string>> => {
  return (dispatch, getState) => {
    const state = getState();
    const locationState = { ...state.location };
    locationState.locations = { ...locationState.locations };

    doUpdateLocations(locationState, state, false);

    dispatch(updateLocations(locationState));
  };
};

export const forceUpdateBuildings = (): ThunkAction<void, RootState, unknown, Action<string>> => {
  return (dispatch, getState) => {
    const state = getState();
    const locationState = { ...state.location };
    locationState.locations = { ...locationState.locations };

    doUpdateLocations(locationState, state, true);

    dispatch(updateLocations(locationState));
  };
};

export default locationSlice.reducer;

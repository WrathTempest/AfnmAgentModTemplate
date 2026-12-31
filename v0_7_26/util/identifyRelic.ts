import type { AppDispatch, RootState } from '../store';
import type { Item, ItemDesc } from '../types/item';
import type { InventoryItemState } from '../types/reduxState';
import { locationMap } from '../data/locations/locations';
import { identifyRelicItem } from '../store/slices/inventorySlice';
import { getFullItem } from './getFullItem';
import { getItemKey, itemsMatch } from './itemMatching';
import { isUnidentifiedRelic, revealRelic, rollRelic } from './relics';
import { getNumericReward } from './getNumericReward';
import { evalExp } from './evalExpNoFloor';
import { getFlags } from './getFlags';
import { getGlobalModFlags } from './globalModFlags';

export interface RelicIdentificationPlan {
  changes: { previous: InventoryItemState; next: InventoryItemState }[];
  cost: number;
}

export const getRelicIdentificationCost = (item: Item): number =>
  getNumericReward(500, item.realm === 'any' ? 'coreFormation' : item.realm, 'Early');

export function isRelicAppraiserAvailable(state: RootState): boolean {
  const flags = getFlags(state, getGlobalModFlags());
  return locationMap[state.location.current]?.buildings?.some((building) =>
    building.kind === 'relicAppraiser' && evalExp(building.condition ?? '1', flags),
  ) ?? false;
}

const canAppraise = (state: RootState): boolean =>
  isRelicAppraiserAvailable(state) && !state.gameEvent.gameEvent && !state.combat.playerState &&
  !state.auction.auction && !state.mysticalRegion.key && !state.expedition.name &&
  state.tournament.currentRound === undefined;

export const planRelicIdentification = (selection: { item: ItemDesc; count: number }[]) =>
  (_dispatch: AppDispatch, getState: () => RootState): RelicIdentificationPlan | undefined => {
    const state = getState();
    if (!canAppraise(state)) return undefined;
    const selected = new Map<string, { item: InventoryItemState; count: number }>();
    let cost = 0;
    for (const request of selection) {
      if (!Number.isSafeInteger(request.count) || request.count <= 0) return undefined;
      const held = state.inventory.items.find((item) => item.stacks > 0 && itemsMatch(item, request.item));
      if (!held) return undefined;
      const item = getFullItem(held);
      if (!isUnidentifiedRelic(item)) return undefined;
      const key = getItemKey(held);
      const count = (selected.get(key)?.count ?? 0) + request.count;
      if (count > held.stacks) return undefined;
      selected.set(key, { item: held, count });
      cost += getRelicIdentificationCost(item) * request.count;
    }
    if (!selected.size || !Number.isSafeInteger(cost) || state.inventory.money < cost) return undefined;
    const changes: RelicIdentificationPlan['changes'] = [];
    const bias = state.gameData.combatUsageBias;
    for (const { item: held, count } of selected.values()) {
      for (let index = 0; index < count; index++) {
        let relic = getFullItem(held);
        if (!relic.relic) {
          const rolled = rollRelic('coreFormation', bias);
          if (!rolled) return undefined;
          relic = getFullItem(rolled);
        }
        const identified = revealRelic(relic, bias);
        if (!identified) return undefined;
        changes.push({ previous: { ...held, stacks: 1 }, next: { ...identified, stacks: 1 } });
      }
    }
    return { cost, changes };
  };

/** Commit before the first contents become visible, so cancelling cannot reroll a reveal for free. */
export const commitRelicIdentification = (plan: RelicIdentificationPlan) =>
  (dispatch: AppDispatch, getState: () => RootState): boolean => {
    const state = getState();
    if (!canAppraise(state) || !plan.changes.length) return false;
    let cost = 0;
    const required = new Map<string, number>();
    for (const { previous } of plan.changes) {
      const relic = getFullItem(previous);
      if (!isUnidentifiedRelic(relic)) return false;
      const key = getItemKey(previous);
      required.set(key, (required.get(key) ?? 0) + 1);
      cost += getRelicIdentificationCost(relic);
    }
    if (cost !== plan.cost || state.inventory.money < cost) return false;
    for (const [key, count] of required) {
      const held = state.inventory.items.find((item) => getItemKey(item) === key);
      if (!held || held.stacks < count) return false;
    }
    dispatch(identifyRelicItem(plan));
    return true;
  };

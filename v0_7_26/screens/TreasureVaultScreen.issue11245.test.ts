// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import { rootReducer } from '../store';
import { addItemBatch } from '../store/slices/inventorySlice';
import { updateLocations } from '../store/slices/locationSlice';
import { convergingJadeCauldron } from '../data/items/cauldron/convergingJadeCauldron';
import { treasureSlips } from '../data/items/tokens/treasureSlips';
import type { VaultOffering } from '../types/location';
import { claimVaultOffering } from './TreasureVaultScreen.claim';
import { thirdMountainName } from '../data/locations/locationNames';
import {
  getVaultPaymentPlan,
  getVaultPaymentRealm,
  sectTreasureVault,
} from '../data/locations/sect/sectTreasureVault';
import { type Realm } from '../types/realm';
import { updatePlayer } from '../store/slices/playerSlice';
import { setFlag } from '../store/slices/gameDataSlice';
import { tutorialComplete } from '../data/quests/questFlags';

const makeStore = () => {
  const store = configureStore({
    reducer: rootReducer,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ serializableCheck: false, immutableCheck: false }),
  });
  store.dispatch(updatePlayer({ ...store.getState().player.player, realm: 'bodyForging' }));
  return store;
};

const seedSlip = (store: ReturnType<typeof makeStore>, slipName: string, stacks: number) => {
  store.dispatch(addItemBatch([{ name: slipName, stacks }]));
};

const moveToVault = (store: ReturnType<typeof makeStore>) => {
  const location = store.getState().location;
  store.dispatch(
    updateLocations({
      ...location,
      current: thirdMountainName,
      visited: [...location.visited, thirdMountainName],
    }),
  );
};

describe('Floor I slip priority (issue #16540)', () => {
  it.each([
    { ruby: 5, plan: { bodyForging: 2 }, rubyLeft: 3, jadeLeft: 3 },
    { ruby: 1, plan: { bodyForging: 1, meridianOpening: 1 }, rubyLeft: 0, jadeLeft: 2 },
  ])('spends Ruby first with $ruby Ruby and 3 Jade slips', ({ ruby, plan, rubyLeft, jadeLeft }) => {
    const store = makeStore();
    moveToVault(store);
    seedSlip(store, treasureSlips.meridianOpening.name, 3);
    seedSlip(store, treasureSlips.bodyForging.name, ruby);
    const offering = sectTreasureVault.itemPool.bodyForging.find(
      (item) => item.id === convergingJadeCauldron.name,
    );
    if (!offering) throw new Error('Missing Converging Jade Cauldron on Floor I');
    const balance = (realm: Realm) =>
      store.getState().inventory.items.find((item) => item.name === treasureSlips[realm].name)
        ?.stacks ?? 0;

    expect(getVaultPaymentPlan('bodyForging', offering.cost, balance)).toEqual(plan);
    expect(getVaultPaymentRealm('bodyForging', offering.cost, balance)).toBe('bodyForging');
    expect(store.dispatch(claimVaultOffering(offering, 'bodyForging')).ok).toBe(true);
    expect(balance('bodyForging')).toBe(rubyLeft);
    expect(balance('meridianOpening')).toBe(jadeLeft);
  });
});

describe('vault slip payment - higher-realm slips cover cost as a pool (issue #11245)', () => {
  it('getVaultPaymentRealm returns a slip realm when combined higher-realm slips cover the cost', () => {
    const balances: Record<Realm, number> = {
      mundane: 0, bodyForging: 0, meridianOpening: 1, qiCondensation: 1,
      coreFormation: 0, pillarCreation: 0, lifeFlourishing: 0, worldShaping: 0,
      innerGenesis: 0, soulAscension: 0,
    };

    const paymentRealm = getVaultPaymentRealm(
      'bodyForging',
      2,
      (realm) => balances[realm] ?? 0,
    );

    expect(paymentRealm).toBeDefined();
  });

  it('claimVaultOffering succeeds when combined higher-realm slips cover the cost', () => {
    const store = makeStore();
    moveToVault(store);
    store.dispatch(setFlag({ flag: tutorialComplete, value: 1 }));
    seedSlip(store, treasureSlips.meridianOpening.name, 1);
    seedSlip(store, treasureSlips.qiCondensation.name, 1);

    const offering: VaultOffering = {
      id: convergingJadeCauldron.name,
      displayName: convergingJadeCauldron.name,
      loreDescription: '',
      cost: 2,
      rewards: [{ name: convergingJadeCauldron.name }],
    };

    const result = store.dispatch(claimVaultOffering(offering, 'bodyForging'));

    expect(result.ok).toBe(true);
    const inventory = store.getState().inventory;
    expect(inventory.items).toContainEqual(
      expect.objectContaining({ name: convergingJadeCauldron.name }),
    );
    const moBalance = inventory.items.find(
      (item) => item.name === treasureSlips.meridianOpening.name,
    )?.stacks ?? 0;
    const qcBalance = inventory.items.find(
      (item) => item.name === treasureSlips.qiCondensation.name,
    )?.stacks ?? 0;
    expect(moBalance + qcBalance).toBe(0);
  });

  it('getVaultPaymentRealm still returns undefined when the combined higher-realm slips cannot cover the cost', () => {
    const balances: Record<Realm, number> = {
      mundane: 0, bodyForging: 0, meridianOpening: 1, qiCondensation: 0,
      coreFormation: 0, pillarCreation: 0, lifeFlourishing: 0, worldShaping: 0,
      innerGenesis: 0, soulAscension: 0,
    };

    const paymentRealm = getVaultPaymentRealm(
      'bodyForging',
      2,
      (realm) => balances[realm] ?? 0,
    );

    expect(paymentRealm).toBeUndefined();
  });

  it('getVaultPaymentRealm still returns the current-floor realm when its own balance covers the cost', () => {
    const balances: Record<Realm, number> = {
      mundane: 0, bodyForging: 5, meridianOpening: 0, qiCondensation: 0,
      coreFormation: 0, pillarCreation: 0, lifeFlourishing: 0, worldShaping: 0,
      innerGenesis: 0, soulAscension: 0,
    };

    const paymentRealm = getVaultPaymentRealm(
      'bodyForging',
      2,
      (realm) => balances[realm] ?? 0,
    );

    expect(paymentRealm).toBe('bodyForging');
  });

  it('getVaultPaymentRealm prefers the current-floor realm over higher-realm pools when its own balance is enough', () => {
    const balances: Record<Realm, number> = {
      mundane: 0, bodyForging: 5, meridianOpening: 1, qiCondensation: 1,
      coreFormation: 0, pillarCreation: 0, lifeFlourishing: 0, worldShaping: 0,
      innerGenesis: 0, soulAscension: 0,
    };

    const paymentRealm = getVaultPaymentRealm(
      'bodyForging',
      2,
      (realm) => balances[realm] ?? 0,
    );

    expect(paymentRealm).toBe('bodyForging');
  });

  it('claimVaultOffering consumes only from the current-floor realm when its balance is sufficient', () => {
    const store = makeStore();
    moveToVault(store);
    seedSlip(store, treasureSlips.bodyForging.name, 5);
    seedSlip(store, treasureSlips.meridianOpening.name, 1);
    seedSlip(store, treasureSlips.qiCondensation.name, 1);

    const offering: VaultOffering = {
      id: convergingJadeCauldron.name,
      displayName: convergingJadeCauldron.name,
      loreDescription: '',
      cost: 2,
      rewards: [{ name: convergingJadeCauldron.name }],
    };

    const result = store.dispatch(claimVaultOffering(offering, 'bodyForging'));

    expect(result.ok).toBe(true);
    const inventory = store.getState().inventory;
    const bfBalance = inventory.items.find(
      (item) => item.name === treasureSlips.bodyForging.name,
    )?.stacks ?? 0;
    const moBalance = inventory.items.find(
      (item) => item.name === treasureSlips.meridianOpening.name,
    )?.stacks ?? 0;
    const qcBalance = inventory.items.find(
      (item) => item.name === treasureSlips.qiCondensation.name,
    )?.stacks ?? 0;
    expect(bfBalance).toBe(3);
    expect(moBalance).toBe(1);
    expect(qcBalance).toBe(1);
  });

  it('getVaultPaymentRealm does not consider realms below the current floor', () => {
    const balances: Record<Realm, number> = {
      mundane: 0, bodyForging: 5, meridianOpening: 0, qiCondensation: 0,
      coreFormation: 0, pillarCreation: 0, lifeFlourishing: 0, worldShaping: 0,
      innerGenesis: 0, soulAscension: 0,
    };

    const paymentRealm = getVaultPaymentRealm(
      'meridianOpening',
      2,
      (realm) => balances[realm] ?? 0,
    );

    expect(paymentRealm).toBeUndefined();
  });
});

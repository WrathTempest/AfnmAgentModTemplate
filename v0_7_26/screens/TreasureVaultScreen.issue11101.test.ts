// @vitest-environment node

/**
 * Regression test for issue #11101: "Sect treasure vault items not auto-favorited".
 *
 * Background
 * ----------
 * When the player claims a treasure offering from the sect vault, the screen
 * dispatches `addItemBatch` to land each reward in the inventory. The event
 * step handler (`handleAddItem`) auto-favorites upgradeable items (e.g. the
 * Converging Jade Cauldron, whose upgradedFrom is referenced by
 * Converging Jade Cauldron II) and permanent-bonus pills (e.g. Ninefold
 * Reservoir Pill) on drop, so the player can find them among many other items.
 *
 * The vault claim path bypasses that auto-favorite call: items reach the
 * inventory with no favorite flag, so the player has to manually favorite
 * every vault reward. This test drives a real store through the same
 * `claimVaultOffering` thunk the screen uses and asserts that the upgradeable
 * staff, upgradeable cauldron, and permanent-bonus pill all land in
 * `favoritedItems`. With the bug present the assertion fails because the
 * thunk drops the auto-favorite step.
 */
import { describe, expect, it } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import { rootReducer } from '../store';
import { addItemBatch } from '../store/slices/inventorySlice';
import { updateLocations } from '../store/slices/locationSlice';
import { rustedMonkeyKingsStaffII } from '../data/items/artefacts/monkeyKingsStaff';
import { convergingJadeCauldron } from '../data/items/cauldron/convergingJadeCauldron';
import { ninefoldReservoirPill } from '../data/items/pills/consumablePills/ninefoldReservoirPill';
import { secretAltarMap } from '../data/items/misc/secretAltarMap';
import { veinFindingBell } from '../data/items/misc/veinFindingBell';
import { treasureSlips } from '../data/items/tokens/treasureSlips';
import { getItemKey } from '../util/itemMatching';
import type { VaultOffering } from '../types/location';
import { canAccessVaultFloor, claimVaultOffering } from './TreasureVaultScreen.claim';
import { thirdMountainName } from '../data/locations/locationNames';
import { advanceSectRank } from '../store/slices/sectSlice';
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

// The sect vault is at Third Mountain; the initial store location is Nine
// Mountain Sect, so the test has to navigate there before claiming.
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

describe('Treasure Vault claims (issues #11101 and #12926)', () => {
  it('unlocks floors up to the highest vault slip mission realm available', () => {
    const qiCondensationMissionRealms = ['meridianOpening', 'qiCondensation'] as const;
    const coreFormationMissionRealms = ['qiCondensation', 'coreFormation'] as const;

    expect(
      canAccessVaultFloor('coreFormation', false, qiCondensationMissionRealms),
    ).toBe(false);
    expect(
      canAccessVaultFloor('qiCondensation', false, qiCondensationMissionRealms),
    ).toBe(true);
    expect(
      canAccessVaultFloor('coreFormation', false, coreFormationMissionRealms),
    ).toBe(true);
    expect(canAccessVaultFloor('meridianOpening', false, ['pillarCreation'])).toBe(true);
    expect(canAccessVaultFloor('coreFormation', true, [])).toBe(true);
  });

  it('rejects a Core Formation vault claim from a Qi Condensation Inner Disciple', () => {
    const store = makeStore();
    moveToVault(store);
    store.dispatch(updatePlayer({ ...store.getState().player.player, realm: 'qiCondensation' }));
    store.dispatch(
      advanceSectRank({
        from: 'outerDisciple',
        to: 'innerDisciple',
        promotedAt: { year: 1, month: 1, day: 1 },
      }),
    );

    const offering: VaultOffering = {
      id: secretAltarMap.name,
      displayName: secretAltarMap.name,
      loreDescription: '',
      cost: 1,
      rewards: [],
    };

    expect(store.dispatch(claimVaultOffering(offering, 'coreFormation'))).toEqual({
      ok: false,
      reason: 'realm_locked',
    });
  });

  it('allows a floor slip to unlock its floor before the player reaches that realm', () => {
    const store = makeStore();
    moveToVault(store);
    seedSlip(store, treasureSlips.qiCondensation.name, 10);

    const offering: VaultOffering = {
      id: ninefoldReservoirPill.name,
      displayName: ninefoldReservoirPill.name,
      loreDescription: '',
      cost: 5,
      rewards: [{ name: ninefoldReservoirPill.name }],
    };

    const result = store.dispatch(claimVaultOffering(offering, 'qiCondensation'));

    expect(result.ok).toBe(true);
    expect(store.getState().inventory.items).toContainEqual(
      expect.objectContaining({ name: ninefoldReservoirPill.name }),
    );
    expect(
      store
        .getState()
        .inventory.items.find((item) => item.name === treasureSlips.qiCondensation.name)?.stacks,
    ).toBe(5);
  });

  it('lets a Body Forging outer disciple claim a Meridian Opening reward with Jade slips', () => {
    const store = makeStore();
    moveToVault(store);
    seedSlip(store, treasureSlips.meridianOpening.name, 2);

    const offering: VaultOffering = {
      id: veinFindingBell.name,
      displayName: veinFindingBell.name,
      loreDescription: '',
      cost: 1,
      rewards: [{ name: veinFindingBell.name }],
    };

    const result = store.dispatch(claimVaultOffering(offering, 'meridianOpening'));

    expect(result.ok).toBe(true);
    expect(store.getState().inventory.items).toContainEqual(
      expect.objectContaining({ name: veinFindingBell.name }),
    );
    expect(
      store
        .getState()
        .inventory.items.find((item) => item.name === treasureSlips.meridianOpening.name)?.stacks,
    ).toBe(1);
  });

  it('uses a higher realmOverride to access a floor while still requiring its slips to claim', () => {
    const store = makeStore();
    store.dispatch(setFlag({ flag: tutorialComplete, value: 1 }));
    store.dispatch(
      updatePlayer({ ...store.getState().player.player, realmOverride: 'meridianOpening' }),
    );
    moveToVault(store);

    const offering: VaultOffering = {
      id: veinFindingBell.name,
      displayName: veinFindingBell.name,
      loreDescription: '',
      cost: 1,
      rewards: [{ name: veinFindingBell.name }],
    };

    const result = store.dispatch(claimVaultOffering(offering, 'meridianOpening'));

    expect(result).toEqual({ ok: false, reason: 'no_slip' });
  });

  it('does not unlock a floor from higher-realm slips alone', () => {
    const store = makeStore();
    moveToVault(store);
    seedSlip(store, treasureSlips.coreFormation.name, 10);

    const offering: VaultOffering = {
      id: ninefoldReservoirPill.name,
      displayName: ninefoldReservoirPill.name,
      loreDescription: '',
      cost: 5,
      rewards: [{ name: ninefoldReservoirPill.name }],
    };

    const result = store.dispatch(claimVaultOffering(offering, 'qiCondensation'));

    expect(result).toEqual({ ok: false, reason: 'realm_locked' });
    expect(store.getState().inventory.items).not.toContainEqual(
      expect.objectContaining({ name: ninefoldReservoirPill.name }),
    );
  });

  it('auto-favorites an upgradeable staff (rustedMonkeyKingsStaffII) when claimed', () => {
    // The vault offers rustedMonkeyKingsStaff (Rusty Stick) at bodyForging,
    // which is the base form with no successor item pointing to it via
    // upgradedFrom. rustedMonkeyKingsStaffII is the next tier and IS pointed
    // to by monkeyKingsStaffIII, so the auto-favorite rule (matching
    // handleAddItem) flags it. Use the upgradeable tier so the assertion
    // exercises the bug, not the "base form is not auto-favorited" edge case.
    const store = makeStore();
    moveToVault(store);
    seedSlip(store, treasureSlips.bodyForging.name, 5);

    const offering: VaultOffering = {
      id: rustedMonkeyKingsStaffII.name,
      displayName: rustedMonkeyKingsStaffII.name,
      loreDescription: '',
      cost: 1,
      rewards: [{ name: rustedMonkeyKingsStaffII.name }],
    };

    store.dispatch(claimVaultOffering(offering, 'bodyForging'));

    const inventory = store.getState().inventory;
    expect(inventory.items).toContainEqual(
      expect.objectContaining({ name: rustedMonkeyKingsStaffII.name }),
    );
    expect(inventory.favoritedItems ?? []).toContain(getItemKey(rustedMonkeyKingsStaffII));
  });

  it('auto-favorites an upgradeable cauldron (convergingJadeCauldron) when claimed', () => {
    const store = makeStore();
    moveToVault(store);
    seedSlip(store, treasureSlips.bodyForging.name, 5);

    const offering: VaultOffering = {
      id: convergingJadeCauldron.name,
      displayName: convergingJadeCauldron.name,
      loreDescription: '',
      cost: 2,
      rewards: [{ name: convergingJadeCauldron.name }],
    };

    store.dispatch(claimVaultOffering(offering, 'bodyForging'));

    const inventory = store.getState().inventory;
    expect(inventory.items).toContainEqual(
      expect.objectContaining({ name: convergingJadeCauldron.name }),
    );
    expect(inventory.favoritedItems ?? []).toContain(getItemKey(convergingJadeCauldron));
  });

  it('auto-favorites a permanent-bonus pill (ninefoldReservoirPill) when claimed', () => {
    const store = makeStore();
    moveToVault(store);
    store.dispatch(
      advanceSectRank({
        from: 'outerDisciple',
        to: 'innerDisciple',
        promotedAt: { year: 1, month: 1, day: 1 },
      }),
    );
    seedSlip(store, treasureSlips.qiCondensation.name, 10);

    const offering: VaultOffering = {
      id: ninefoldReservoirPill.name,
      displayName: ninefoldReservoirPill.name,
      loreDescription: '',
      cost: 5,
      rewards: [{ name: ninefoldReservoirPill.name }],
    };

    store.dispatch(claimVaultOffering(offering, 'qiCondensation'));

    const inventory = store.getState().inventory;
    expect(inventory.items).toContainEqual(
      expect.objectContaining({ name: ninefoldReservoirPill.name }),
    );
    expect(inventory.favoritedItems ?? []).toContain(getItemKey(ninefoldReservoirPill));
  });
});

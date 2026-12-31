// @vitest-environment jsdom
import '../../../../mod/registerModComponents';
import { configureStore } from '@reduxjs/toolkit';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { Provider } from 'react-redux';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { battleInstructionStarted } from '../../../../battle/progressionFlags';
import {
  chromaticCrystalIV,
  crystalsIMap,
  crystalsIIMap,
  shadowCrystalVI,
} from '../../../../data/items/technique/crystal';
import { enhancementDust } from '../../../../data/items/technique/dust';
import { rootReducer } from '../../../../store';
import { addItem, clearInventory, updateInventory } from '../../../../store/slices/inventorySlice';
import type { TechniqueCrystalItem } from '../../../../types/item';
import { __resetStickyStateForTesting } from '../../../../util/stickyState';
import { GameFlagsProvider } from '../../../contexts/gameFlags/GameFlagsContext';
import { PlayerEntitiesProvider } from '../../../contexts/playerEntities/PlayerEntitiesContext';
import { TooltipSystemContext } from '../../../tooltip/TooltipSystemContext';
import { InventoryActionHost } from '../InventoryActionHost';
import { MemoInventoryItem } from '../InventoryItem';

vi.mock('../../../../assets/crack1.svg?react', () => ({ default: () => null }));
// jsdom has no viewport to measure. Render the picker's real group headers and item rows.
vi.mock('../../../mui/GestureGroupedVirtuoso', () => ({
  default: ({
    groupCounts,
    groupContent,
    itemContent,
  }: {
    groupCounts: number[];
    groupContent: (index: number) => ReactNode;
    itemContent: (index: number, group: number) => ReactNode;
  }) =>
    groupCounts.map((count, group) => (
      <div key={group}>
        {groupContent(group)}
        {Array.from({ length: count }, (_, row) =>
          itemContent(
            groupCounts.slice(0, group).reduce((sum, size) => sum + size, 0) + row,
            group,
          ),
        )}
      </div>
    )),
}));

// GameButton shares a cooldown across every button and dialog.
let offset = 0;

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  __resetStickyStateForTesting();
  localStorage.removeItem('techniqueCrystalSelection');
});

beforeEach(() => {
  __resetStickyStateForTesting();
  localStorage.removeItem('techniqueCrystalSelection');
});

function openRing(stacks: [TechniqueCrystalItem, number][], battle = false) {
  const initial = rootReducer(undefined, { type: 'init' });
  const store = configureStore({
    reducer: rootReducer,
    preloadedState: {
      ...initial,
      inventory: {
        ...initial.inventory,
        items: stacks.map(([item, count]) => ({ name: item.name, stacks: count })),
      },
      gameData: { ...initial.gameData, flags: { [battleInstructionStarted]: Number(battle) } },
      sect: { ...initial.sect, rank: 'innerDisciple' },
    },
    middleware: (defaults) => defaults({ serializableCheck: false, immutableCheck: false }),
  });
  const [item, count] = stacks[0];
  const slots = {
    main: { current: document.createElement('div') },
    aux: { current: document.createElement('div') },
  };
  render(
    <Provider store={store}>
      <PlayerEntitiesProvider>
        <GameFlagsProvider>
          <TooltipSystemContext.Provider
            value={{
              getSlotRefs: () => slots,
              activeTooltipIds: new Set(),
              isLocked: false,
              onTooltipActive: () => {},
              onTooltipInactive: () => {},
            }}
          >
            <InventoryActionHost>
              <MemoInventoryItem item={{ ...item, stacks: count }} />
            </InventoryActionHost>
          </TooltipSystemContext.Provider>
        </GameFlagsProvider>
      </PlayerEntitiesProvider>
    </Provider>,
  );
  const now = Date.now;
  vi.spyOn(Date, 'now').mockImplementation(() => now() + offset);
  fireEvent.click(screen.getByRole('button'));
  const click = (name: string | RegExp) => {
    offset += 500;
    fireEvent.click(screen.getByRole('button', { name }));
  };
  return {
    slots,
    store,
    click,
    held: (item: { name: string }) =>
      store.getState().inventory.items.find((entry) => entry.name === item.name)?.stacks ?? 0,
  };
}

it('keeps the picker clear of tooltips over crystal stacks and the lock control', () => {
  const { slots } = openRing([[shadowCrystalVI, 3]]);
  for (const name of [/3 stacks of Technique Crystal VI/, /Lock Stacks/]) {
    const target = screen.getByRole('button', { name });
    fireEvent.mouseOver(target);
    expect(slots.main.current.textContent).toBe('');
    expect(slots.aux.current.textContent).toBe('');
    fireEvent.mouseOut(target);
  }
});

it('opens on the clicked stack and spares excluded schools across realms when converting', () => {
  const { held, click } = openRing([
    [crystalsIMap.blood, 8],
    [crystalsIIMap.blood, 3],
    [crystalsIMap.celestial, 5],
    [crystalsIIMap.celestial, 7],
    [crystalsIIMap.fist, 6],
  ]);
  expect(screen.getByText('8 of 29 crystals selected')).toBeTruthy();
  expect(screen.queryByText('Learn Battle Arts')).toBeNull();
  click('Select All');
  expect(screen.queryByRole('button', { name: 'Celestial' })).toBeNull();
  click('By School');
  click('Celestial');
  click('Fist');
  click('By School');
  fireEvent.change(screen.getByRole('textbox', { name: /Crystal I \(Blood\)/ }), {
    target: { value: '2' },
  });
  click(/Convert to Dust.*16 Enhancement Dust/);
  expect(held(enhancementDust)).toBe(16);
  expect(held(crystalsIMap.blood)).toBe(6);
  expect(held(crystalsIIMap.blood)).toBe(0);
  expect(held(crystalsIMap.celestial)).toBe(5);
  expect(held(crystalsIIMap.celestial)).toBe(7);
  expect(held(crystalsIIMap.fist)).toBe(6);
});

it('remembers Select All when the crystal menu is reopened', () => {
  const { click } = openRing([
    [crystalsIMap.blood, 2],
    [crystalsIMap.cloud, 3],
  ]);
  click('Select All');
  expect(screen.getByText('5 of 5 crystals selected')).toBeTruthy();

  fireEvent.click(screen.getByRole('button', { name: 'Close' }));
  fireEvent.click(screen.getByRole('button', { name: /2 stacks of Technique Crystal I \(Blood\)/ }));
  expect(screen.getByText('5 of 5 crystals selected')).toBeTruthy();
});

it('adds the clicked stack to the saved custom selection when reopened', () => {
  const { click } = openRing([
    [crystalsIMap.blood, 2],
    [crystalsIMap.cloud, 3],
    [crystalsIMap.fist, 4],
  ]);
  click(/2 stacks of Technique Crystal I \(Blood\)/);
  click(/3 stacks of Technique Crystal I \(Cloud\)/);
  expect(screen.getByText('3 of 9 crystals selected')).toBeTruthy();

  click('Close');
  click(/2 stacks of Technique Crystal I \(Blood\)/);
  expect(screen.getByText('5 of 9 crystals selected')).toBeTruthy();
});

it('supports clearing, selecting a realm and inverting the selection', () => {
  const { click, held } = openRing([
    [crystalsIMap.cloud, 3],
    [crystalsIMap.fist, 1],
    [crystalsIIMap.blood, 4],
  ]);
  click('Clear');
  expect(screen.getByRole('button', { name: /Convert to Dust/ }).hasAttribute('disabled')).toBe(
    true,
  );
  click(/Body Forging/);
  click('Invert');
  click(/Convert to Dust/);
  expect(held(crystalsIMap.cloud)).toBe(3);
  expect(held(crystalsIMap.fist)).toBe(1);
  expect(held(crystalsIIMap.blood)).toBe(0);
});

it('keeps locked school stacks and later pickups out of the dust preview and conversion', () => {
  const { click, held, store } = openRing([
    [crystalsIMap.blood, 8],
    [crystalsIMap.celestial, 5],
    [crystalsIIMap.celestial, 7],
  ]);
  click('Clear');
  click('By School');
  click('Celestial');
  fireEvent.change(screen.getByRole('textbox', { name: /Crystal I \(Celestial\)/ }), {
    target: { value: '2' },
  });
  click('Lock Stacks');
  expect(screen.getByRole('button', { name: /Convert to Dust/ }).hasAttribute('disabled')).toBe(
    true,
  );
  const saved = store.getState().inventory;
  expect(saved.lockedCrystalKeys).toHaveLength(2);
  act(() => {
    store.dispatch(clearInventory());
    expect(store.getState().inventory.lockedCrystalKeys).toEqual([]);
    store.dispatch(updateInventory(saved));
    store.dispatch(addItem({ name: crystalsIMap.celestial.name, stacks: 4 }));
  });
  click('Select All');
  click(/Convert to Dust.*16 Enhancement Dust/);
  expect(held(enhancementDust)).toBe(16);
  expect(held(crystalsIMap.blood)).toBe(0);
  expect(held(crystalsIMap.celestial)).toBe(9);
  expect(held(crystalsIIMap.celestial)).toBe(7);
});

it('locks mixed selections without unlocking earlier stacks and unlocks only the selection', () => {
  const { click, held } = openRing([
    [crystalsIMap.blood, 3],
    [crystalsIMap.cloud, 5],
  ]);
  click('Lock Stacks');
  click('Select All');
  click('Lock Stacks');
  click(/5 stacks of Technique Crystal I \(Cloud\)/);
  click('Unlock Stacks');
  click('Select All');
  click(/Convert to Dust.*6 Enhancement Dust/);
  expect(held(crystalsIMap.cloud)).toBe(5);
  expect(held(crystalsIMap.blood)).toBe(0);
});

it('can deselect the clicked stack and use just part of a different stack', () => {
  const { click, held } = openRing([
    [crystalsIMap.cloud, 2],
    [crystalsIMap.fist, 5],
  ]);
  click(/2 stacks of Technique Crystal I \(Cloud\)/);
  click(/5 stacks of Technique Crystal I \(Fist\)/);
  const quantity = screen.getByRole('textbox');
  fireEvent.change(quantity, { target: { value: '' } });
  expect(screen.getByRole('button', { name: /Learn Techniques/ }).hasAttribute('disabled')).toBe(
    true,
  );
  fireEvent.change(quantity, { target: { value: '2' } });
  click('Lock Stacks');
  click(/Learn Techniques/);
  expect(held(crystalsIMap.cloud)).toBe(2);
  expect(held(crystalsIMap.fist)).toBe(3);
});

it('spends lower crystals first, then learns the remaining unique fallbacks and keeps surplus', () => {
  const lower = crystalsIMap.fist;
  const higher = crystalsIIMap.fist;
  const { store, click, held } = openRing([
    [higher, 100],
    [lower, 1],
  ]);
  const before = new Set(store.getState().player.player.knownTechniques.map(({ name }) => name));
  const available = new Set(
    [...higher.techniques, ...higher.fallbackTechniques].filter((name) => !before.has(name)),
  );
  click('Select All');
  click(new RegExp('Learn Techniques.*Uses ' + available.size + ' crystals'));
  expect(held(lower)).toBe(0);
  expect(held(higher)).toBe(101 - available.size);
  const learned = store
    .getState()
    .player.player.knownTechniques.map(({ name }) => name)
    .filter((name) => !before.has(name));
  expect(new Set(learned)).toEqual(available);
});

it('uses the battle exchange once per new art, skipping special crystals and shared duplicates', () => {
  const { store, click, held } = openRing(
    [
      [chromaticCrystalIV, 3],
      [crystalsIMap.blood, 100],
      [crystalsIIMap.blood, 4],
    ],
    true,
  );
  expect(screen.getByRole('button', { name: /Learn Battle Arts/ }).hasAttribute('disabled')).toBe(
    true,
  );
  click('Select All');
  const preview = screen.getByRole('button', { name: /Learn Battle Arts/ }).textContent;
  click('Lock Stacks');
  click(/Learn Battle Arts/);
  const count = store.getState().battles.learnedPlayerArts?.length ?? 0;
  expect(count).toBeGreaterThan(0);
  expect(preview).toContain('Uses ' + count + ' crystals');
  expect(held(crystalsIMap.blood)).toBe(100 - count);
  expect(held(crystalsIIMap.blood)).toBe(4);
  expect(held(chromaticCrystalIV)).toBe(3);
});

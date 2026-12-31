// @vitest-environment jsdom
import { configureStore } from '@reduxjs/toolkit';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { Provider } from 'react-redux';
import { afterEach, expect, it, vi } from 'vitest';
import { rootReducer } from '../../store';
import { addItem } from '../../store/slices/inventorySlice';
import { reserveJade } from '../../data/items/talisman/reserveJade';
import { attunementGem } from '../../data/items/attunementGems';
import { getFullItem } from '../../util/getFullItem';
import type { Item, ItemDesc } from '../../types/item';
import { AttunementExtractorDialog } from './AttunementExtractorDialog';

const source = {
  harmonyAugment: { type: 'forge', quality: 1 },
  name: reserveJade.name,
  stacks: 1,
  attunements: [{ technique: 'Fungal Deathbloom', mastery: 'basePower' }],
} satisfies ItemDesc & { stacks: number };

vi.mock('../../mod/ModUISlot', () => ({ ModUISlot: () => null }));
vi.mock('./ItemPicker', () => ({
  ItemPicker: ({ onClick }: { onClick: (item: Item) => void }) => (
    <button onClick={() => onClick(getFullItem(source))}>Select Reserve Jade</button>
  ),
}));
vi.mock('../audio/usePlaySfx', () => ({ usePlaySfx: () => vi.fn() }));
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it('opens a modal preview above the picker and only extracts on confirmation', () => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
    },
  );
  const store = configureStore({
    reducer: rootReducer,
    middleware: (defaults) => defaults({ serializableCheck: false, immutableCheck: false }),
  });
  store.dispatch(addItem(source));
  const onClose = vi.fn();
  render(
    <Provider store={store}>
      <AttunementExtractorDialog onClose={onClose} />
    </Provider>,
  );
  const open = () => fireEvent.click(screen.getByText('Select Reserve Jade'));
  open();
  const preview = screen.getByRole('dialog', { name: 'Extract Attunement' });
  expect(within(preview).getByRole('button', { name: 'Confirm' }).hasAttribute('disabled')).toBe(
    true,
  );
  const choice = within(preview).getByRole('radio', { name: /Fungal Deathbloom.*power/i });
  expect(choice.matches(':checked')).toBe(false);
  fireEvent.click(choice);
  expect(within(preview).getAllByText(source.name)).toHaveLength(2);
  expect(within(preview).getByText(attunementGem.name)).toBeTruthy();
  expect(within(preview).getByText('No attunements')).toBeTruthy();
  expect(store.getState().inventory.items).toHaveLength(1);
  fireEvent.click(within(preview).getByRole('button', { name: /close/i }));
  expect(screen.queryByText('Confirm')).toBeNull();
  expect(onClose).not.toHaveBeenCalled();
  expect(store.getState().inventory.items[0].attunements).toEqual(source.attunements);
  open();
  fireEvent.click(screen.getByRole('radio'));
  vi.useFakeTimers();
  fireEvent.click(
    within(screen.getByRole('dialog', { name: 'Extract Attunement' })).getByText('Confirm'),
  );
  expect(
    store.getState().inventory.items.find((item) => item.name === attunementGem.name)?.attunements,
  ).toEqual(source.attunements);
  expect(screen.queryByRole('dialog', { name: 'Extraction Complete' })).toBeNull();
  expect(document.getElementById('attunement-extraction-effect')).toBeTruthy();
  act(() => vi.advanceTimersByTime(4000));
  const result = within(screen.getByRole('dialog', { name: 'Extraction Complete' }));
  expect(result.getByText(source.name)).toBeTruthy();
  expect(result.getByText('No attunements')).toBeTruthy();
  expect(result.getByText(attunementGem.name)).toBeTruthy();
  expect(result.getByText('Fungal Deathbloom')).toBeTruthy();
  fireEvent.click(result.getByRole('button', { name: 'Done' }));
  expect(screen.getByRole('button', { name: 'Select Reserve Jade' })).toBeTruthy();
  expect(onClose).not.toHaveBeenCalled();
});

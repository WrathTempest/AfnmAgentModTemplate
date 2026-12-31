// @vitest-environment jsdom
import React from 'react';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { VirtuosoMockContext } from 'react-virtuoso';
import { SearchableMenu } from './SearchableMenu';

vi.mock('../tooltip/GameTooltip', () => ({
  GameTooltip: ({ children }: React.PropsWithChildren) => children,
}));

class StubResizeObserver {
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
}

beforeEach(() => {
  vi.stubGlobal('ResizeObserver', StubResizeObserver);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it.each([false, true])(
  'supports keyboard navigation and filtering (virtualised=%s)',
  async (virtualised) => {
    const onClose = vi.fn();
    const selectQuartz = vi.fn();
    const items = Array.from({ length: 20 }, (_, index) => ({
      title: `Item ${index.toString().padStart(2, '0')}`,
      category: '',
      onClick: vi.fn(),
    }));
    items.push({ title: 'Quartz', category: '', onClick: selectQuartz });
    const { getByRole, getAllByRole, getByText } = render(
      <VirtuosoMockContext.Provider value={{ viewportHeight: 300, itemHeight: 30 }}>
        <SearchableMenu
          id="keyboard-menu"
          open
          anchorPosition={{ top: 20, left: 20 }}
          onClose={onClose}
          items={items}
          virtualised={virtualised}
        />
      </VirtuosoMockContext.Provider>,
    );
    expect(getByText('type to filter')).toBeTruthy();
    await waitFor(() => expect(getAllByRole('menuitem').length).toBeGreaterThan(1));
    const [first, second] = getAllByRole('menuitem');
    first.focus();
    fireEvent.keyDown(first, { key: 'ArrowDown' });
    await waitFor(() => expect(document.activeElement).toBe(second));
    expect(first.tabIndex).toBe(-1);
    expect(second.tabIndex).toBe(0);

    for (const key of 'Quartz') {
      fireEvent.keyDown(getByRole('menu'), { key });
    }
    await waitFor(() => expect(getAllByRole('menuitem')).toHaveLength(1));
    fireEvent.keyDown(getByRole('menu'), { key: 'Enter' });
    expect(selectQuartz).toHaveBeenCalledOnce();
    expect(onClose).toHaveBeenCalledOnce();
  },
);

it('keeps keyboard search focused when filtering removes the active menu item', async () => {
  const items = ['Apple', 'Cedar', 'Coconut'].map((title) => ({
    title,
    category: '',
    onClick: vi.fn(),
  }));
  const { getAllByRole, getByRole, getByText } = render(
    <SearchableMenu
      id="focus-menu"
      open
      anchorPosition={{ top: 20, left: 20 }}
      onClose={() => undefined}
      items={items}
    />,
  );

  const activeItem = getAllByRole('menuitem')[0];
  activeItem.focus();
  fireEvent.keyDown(activeItem, { key: 'c' });

  const filterInput = getByRole('textbox');
  await waitFor(() => expect(document.activeElement).toBe(filterInput));
  fireEvent.keyDown(filterInput, { key: 'o' });

  await waitFor(() => expect(getByText('Filter: co')).toBeTruthy());
  expect(getAllByRole('menuitem').some((item) => item.textContent?.includes('Coconut'))).toBe(true);
  expect(document.activeElement).toBe(filterInput);
});

it('closes on Escape', () => {
  const onClose = vi.fn();
  const { getByRole } = render(
    <SearchableMenu
      id="escape-menu"
      open
      anchorPosition={{ top: 20, left: 20 }}
      onClose={onClose}
      items={[{ title: 'Quartz', category: '', onClick: vi.fn() }]}
    />,
  );
  fireEvent.keyDown(getByRole('menu'), { key: 'Escape' });
  expect(onClose).toHaveBeenCalledOnce();
});

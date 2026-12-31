// @vitest-environment jsdom
import React from 'react';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SelectField } from './SelectField';
import { GameTooltip } from '../tooltip/GameTooltip';
import { TooltipSystemContext } from '../tooltip/TooltipSystemContext';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('select field tooltip (issue #13125)', () => {
  it('anchors to the field and stays open during mouse movement until hover ends', () => {
    const onTooltipActive = vi.fn();
    const view = render(
      <TooltipSystemContext.Provider
        value={{
          getSlotRefs: () => null,
          isLocked: false,
          activeTooltipIds: new Set<string>(),
          onTooltipActive,
          onTooltipInactive: () => {},
        }}
      >
        <GameTooltip provider={() => <span>Full condition details</span>}>
          <SelectField
            currentValue="rotation"
            values={{ rotation: { name: 'Cycle: Position 1' } }}
            onSelectionChanged={() => {}}
          />
        </GameTooltip>
      </TooltipSystemContext.Provider>,
    );
    const field = view.container.querySelector<HTMLDivElement>('.MuiTextField-root');
    if (!field) throw new Error('Missing select field');
    // jsdom does not calculate browser hover state for the field's descendants.
    const matches = vi.spyOn(field, 'matches').mockReturnValue(true);
    const select = view.getByRole('combobox');

    fireEvent.mouseEnter(select);
    expect(view.queryByText('Full condition details')).not.toBeNull();
    fireEvent.mouseMove(select);
    expect(view.queryByText('Full condition details')).not.toBeNull();
    expect(matches).toHaveBeenCalledWith(':hover');
    expect(onTooltipActive).toHaveBeenCalledWith(expect.any(String), 0, field, undefined);

    matches.mockReturnValue(false);
    fireEvent.mouseMove(window);
    expect(view.queryByText('Full condition details')).toBeNull();

    fireEvent.mouseEnter(select);
    expect(view.queryByText('Full condition details')).not.toBeNull();
    fireEvent.mouseLeave(field);
    expect(view.queryByText('Full condition details')).toBeNull();
  });
});

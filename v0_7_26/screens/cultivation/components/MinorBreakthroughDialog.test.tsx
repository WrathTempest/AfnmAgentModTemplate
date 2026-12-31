// @vitest-environment jsdom
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { configureStore } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';
import type { BreakthroughState } from '../../../types/breakthrough';
import type { PlayerEntity } from '../../../types/entity';
import type { InventoryItemState } from '../../../types/reduxState';
import type { RealmProgress } from '../../../types/realm';
import {
  bottleneckBreakthroughPillMap,
  bottleneckBreakthroughPillPlusMap,
} from '../../../data/items/breakthrough/bottleneck';
import { BottleneckBreakthroughButton } from './BottleneckBreakthroughButton';
import { MinorBreakthroughDialog } from './MinorBreakthroughDialog';

interface TestState {
  player: {
    player: Pick<PlayerEntity, 'realm' | 'realmProgress' | 'qi' | 'physicalStats'>;
  };
  breakthrough: BreakthroughState;
  inventory: { items: InventoryItemState[] };
}

vi.mock('../../../components/game/GameDialog', () => ({
  GameDialog: ({ children, title }: React.PropsWithChildren<{ title: string }>) => (
    <section aria-label={title}>{children}</section>
  ),
}));

vi.mock('../../../components/mui/GameButton', () => ({
  GameButton: ({ children, onClick, disabled }: React.ButtonHTMLAttributes<HTMLButtonElement>) => (
    <button onClick={onClick} disabled={disabled}>
      {children}
    </button>
  ),
}));

vi.mock('../../../components/tooltip/GameTooltip', () => ({
  GameTooltip: ({ children }: React.PropsWithChildren) => <>{children}</>,
}));

vi.mock('../../../components/mui/ResponsiveTypography', () => ({
  ResponsiveTypography: ({ children }: React.PropsWithChildren) => <span>{children}</span>,
}));

vi.mock('../../../components/audio/usePlaySfx', () => ({
  usePlaySfx: () => () => {},
}));

const makeState = (): TestState => ({
  player: {
    player: {
      realm: 'bodyForging',
      realmProgress: 'Early',
      qi: 3380,
      physicalStats: {
        eyes: 10,
        meridians: 10,
        dantian: 10,
        muscles: 10,
        digestion: 10,
        flesh: 10,
      },
    },
  },
  breakthrough: { previous: {} },
  inventory: { items: [] },
});

const makeStore = (state: TestState) =>
  configureStore({
    reducer: () => state,
  });

const renderDialog = (state: TestState, selectedProgress: RealmProgress = 'Middle') => {
  const onBegin = vi.fn();
  render(
    <Provider store={makeStore(state)}>
      <MinorBreakthroughDialog
        realm="bodyForging"
        currentProgress={state.player.player.realmProgress}
        selectedProgress={selectedProgress}
        onClose={() => {}}
        onBegin={onBegin}
      />
    </Provider>,
  );
  return onBegin;
};

const chooseStat = () => fireEvent.click(screen.getByRole('button', { name: /Eyes/ }));

const beginButton = () =>
  screen.getByRole<HTMLButtonElement>('button', { name: 'Begin Breakthrough' });

afterEach(cleanup);

describe('minor breakthrough preview', () => {
  it('keeps Pass Bottleneck available without qi or a pill', () => {
    const state = makeState();
    state.player.player.qi = 0;
    const onSelect = vi.fn();
    render(
      <Provider store={makeStore(state)}>
        <BottleneckBreakthroughButton
          realm="bodyForging"
          tier="Middle"
          hasRequiredQi={false}
          doBottleneckBreakthrough={false}
          onBottleneckBreakthrough={onSelect}
        />
      </Provider>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Pass Bottleneck' }));
    expect(onSelect).toHaveBeenCalledWith('Middle');
  });

  it('hides Pass Bottleneck during a breakthrough animation', () => {
    const onSelect = vi.fn();
    render(
      <Provider store={makeStore(makeState())}>
        <BottleneckBreakthroughButton
          realm="bodyForging"
          tier="Middle"
          hasRequiredQi
          doBottleneckBreakthrough
          onBottleneckBreakthrough={onSelect}
        />
      </Provider>,
    );

    expect(screen.queryByRole('button', { name: 'Pass Bottleneck' })).toBeNull();
  });

  it('shows sufficient qi separately from a missing pill and prevents beginning', () => {
    const onBegin = renderDialog(makeState());

    expect(screen.getByText('Body Forging (I) Early')).toBeTruthy();
    expect(screen.getByText('Body Forging (I) Middle')).toBeTruthy();
    expect(screen.getByText(/Qi: .* \/ 845/)).toBeTruthy();
    expect(screen.getAllByLabelText('Requirement met')).toHaveLength(1);
    expect(screen.getAllByLabelText('Requirement not met')).toHaveLength(1);
    expect(screen.getByText('No suitable Bottleneck Pill in your inventory.')).toBeTruthy();
    expect(screen.queryByRole('progressbar', { name: 'Qi' })).toBeNull();
    expect(screen.getByRole('status', { name: '' }).textContent).toBe('Missing requirements');
    chooseStat();
    expect(beginButton().disabled).toBe(true);
    fireEvent.click(beginButton());
    expect(onBegin).not.toHaveBeenCalled();
  });

  it('uses an owned pill without manual placement and requires a stat choice', () => {
    const state = makeState();
    state.inventory.items.push({ name: bottleneckBreakthroughPillMap.bodyForging.name, stacks: 1 });
    const onBegin = renderDialog(state);

    expect(screen.getByText('Consumed when you begin the breakthrough.')).toBeTruthy();
    expect(screen.getByRole('status', { name: '' }).textContent).toBe(
      'Choose a physical statistic',
    );
    expect(beginButton().disabled).toBe(true);
    chooseStat();
    expect(screen.getAllByLabelText('Requirement met')).toHaveLength(2);
    expect(beginButton().disabled).toBe(false);
    expect(beginButton().textContent).toBe('Begin Breakthrough');
    expect(screen.getByRole('status', { name: '' }).textContent).toBe('');
    fireEvent.click(beginButton());
    expect(onBegin).toHaveBeenCalledWith('eyes');
  });

  it('accepts the stronger pill for Middle but still requires a stat choice', () => {
    const state = makeState();
    state.inventory.items.push({
      name: bottleneckBreakthroughPillPlusMap.bodyForging.name,
      stacks: 1,
    });
    renderDialog(state);

    expect(screen.getByText('Middle Bottleneck Pill (I)')).toBeTruthy();
    expect(beginButton().disabled).toBe(true);
    chooseStat();
    expect(beginButton().disabled).toBe(false);
  });

  it('does not begin with an equipped pill but insufficient qi', () => {
    const state = makeState();
    state.player.player.qi = 844;
    state.breakthrough.bottleneck = {
      bodyForging: { Middle: bottleneckBreakthroughPillMap.bodyForging.name },
    };
    renderDialog(state);
    chooseStat();

    expect(screen.getByText('Qi: 844 / 845')).toBeTruthy();
    expect(screen.queryByRole('progressbar', { name: 'Qi' })).toBeNull();
    expect(screen.getByRole('status', { name: '' }).textContent).toBe('Missing requirements');
    expect(screen.getAllByLabelText('Requirement not met')).toHaveLength(1);
    expect(beginButton().disabled).toBe(true);
  });

  it('requires the stronger pill for Late and uses the Middle qi cost', () => {
    const state = makeState();
    state.player.player.realmProgress = 'Middle';
    state.breakthrough.bottleneck = {
      bodyForging: { Late: bottleneckBreakthroughPillMap.bodyForging.name },
    };
    state.inventory.items = [{ name: bottleneckBreakthroughPillMap.bodyForging.name, stacks: 1 }];
    renderDialog(state, 'Late');
    chooseStat();

    expect(screen.getByText(/Qi: .* \/ 1.04K/)).toBeTruthy();
    expect(beginButton().disabled).toBe(true);
  });

  it('does not allow skipping directly from Early to Late', () => {
    const state = makeState();
    state.breakthrough.bottleneck = {
      bodyForging: { Late: bottleneckBreakthroughPillPlusMap.bodyForging.name },
    };
    renderDialog(state, 'Late');
    chooseStat();

    expect(beginButton().disabled).toBe(true);
  });
});

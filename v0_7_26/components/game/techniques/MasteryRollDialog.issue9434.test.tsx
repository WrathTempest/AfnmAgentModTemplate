// @vitest-environment jsdom
import React, { createElement, useContext } from 'react';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { GameSettings } from '../../contexts/gameSettings/gameSettingsContext';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Rarity } from '../../../types/rarity';
import type { Realm } from '../../../types/realm';
import { MasteryRollDialog, type RolledMasteryBase } from './MasteryRollDialog';

vi.mock('react-redux', () => ({
  useDispatch: () => vi.fn(),
  useSelector: (selector: (state: { tutorial: { currentTutorial: undefined } }) => unknown) =>
    selector({ tutorial: { currentTutorial: undefined } }),
}));

vi.mock('../../audio/usePlaySfx', () => ({
  usePlaySfx: () => vi.fn(),
}));

vi.mock('../GameDialog', () => ({
  GameDialog: ({ children }: { children: React.ReactNode }) =>
    createElement('div', { 'data-testid': 'mastery-dialog' }, children),
}));

vi.mock('../../tooltip/GameTooltip', () => ({
  GameTooltip: ({ children }: { children: React.ReactNode }) => children,
}));

vi.mock('../../tutorial/TutorialWrapper', () => ({
  default: ({ children }: { children: React.ReactNode }) => children,
}));

vi.mock('../../mui/GameButton', () => ({
  GameButton: ({
    children,
    disabled,
    onClick,
  }: {
    children: React.ReactNode;
    disabled?: boolean;
    onClick?: () => void;
  }) => createElement('button', { disabled, onClick }, children),
}));

interface TestMastery extends RolledMasteryBase {
  name: string;
}

const rolledMastery: TestMastery = {
  name: 'test mastery',
  rolledRarity: 'mundane',
  rarity: 'mundane',
  realm: 'bodyForging',
  usedMasteryPoints: 0,
};

const DelaySettings: React.FC<{ delayMs: number; children?: React.ReactNode }> = ({
  delayMs,
  children,
}) => {
  const settings = useContext(GameSettings);
  return createElement(
    GameSettings.Provider,
    { value: { ...settings, confirmUnlockDelayMs: delayMs } },
    children,
  );
};

const renderDialog = (
  onConfirm: (masteries: TestMastery[], revert: boolean[]) => void,
  delayMs: number,
) =>
  render(
    createElement(
      DelaySettings,
      { delayMs },
      createElement(MasteryRollDialog<TestMastery, string>, {
        showDialog: true,
        newMastery: [rolledMastery],
        revertMastery: [false],
        originalMasteries: undefined,
        totalPoints: 0,
        maxRealm: 'bodyForging',
        title: 'Master Technique',
        renderMastery: () => null,
        getUpgradeCost: (_rarity: Rarity, _realm: Realm) => 1,
        onConfirm,
        onUpdateMastery: vi.fn(),
        onUpdateRevert: vi.fn(),
      }),
    ),
  );

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('MasteryRollDialog confirmation lockout (issue #9434)', () => {
  it('ignores confirmation clicks until the configured delay elapses', () => {
    const onConfirm = vi.fn();
    const { getByRole } = renderDialog(onConfirm, 1000);
    const confirmButton = getByRole('button', { name: 'Confirm' });

    expect(confirmButton.hasAttribute('disabled')).toBe(true);
    fireEvent.click(confirmButton);
    expect(onConfirm).not.toHaveBeenCalled();

    act(() => vi.advanceTimersByTime(999));
    expect(confirmButton.hasAttribute('disabled')).toBe(true);

    act(() => vi.advanceTimersByTime(1));
    expect(confirmButton.hasAttribute('disabled')).toBe(false);

    fireEvent.click(confirmButton);
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it('unlocks immediately when the delay is disabled', () => {
    const onConfirm = vi.fn();
    const { getByRole } = renderDialog(onConfirm, 0);
    const confirmButton = getByRole('button', { name: 'Confirm' });

    act(() => vi.advanceTimersByTime(0));
    expect(confirmButton.hasAttribute('disabled')).toBe(false);

    fireEvent.click(confirmButton);
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });
});

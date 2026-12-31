// @vitest-environment jsdom
import type { ReactNode } from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { TooltipSystemContext } from '../../../components/tooltip/TooltipSystemContext';
import { MeridianAwakeningDialog } from './MeridianAwakeningDialog';
import { forgedStats } from '../../../data/thresholdEffects/forgedStats';

const originalFlesh = { ...forgedStats.flesh.paths };

const effectsRendered = vi.hoisted(() => vi.fn());
vi.mock('./AwakeningPathEffects', () => ({
  AwakeningPathEffects: () => {
    effectsRendered();
    return null;
  },
}));
vi.mock('./AwakeningPreview', () => ({ AwakeningPreview: () => <span>Path effects</span> }));
vi.mock('../../../components/game/GameDialog', () => ({
  GameDialog: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));
vi.mock('../../../components/audio/usePlaySfx', () => ({ usePlaySfx: () => () => {} }));
vi.mock('../../../components/mui/ButtonShineGlow', () => ({ ButtonShineGlow: () => null }));

afterEach(() => {
  forgedStats.flesh.paths = { ...originalFlesh };
  cleanup();
  vi.restoreAllMocks();
  effectsRendered.mockClear();
});

describe('awakening choice hover', () => {
  it('renders and selects extra mod paths with their own name and icon', () => {
    forgedStats.flesh.paths['test:mod-flesh'] = {
      ...originalFlesh['Eternal Flesh'],
      name: 'test:mod-flesh',
      displayName: 'Mod Flesh',
      tierNames: undefined,
      icon: 'mod-flesh.png',
    };
    const onSelect = vi.fn();
    render(
      <MeridianAwakeningDialog stat="flesh" value={20} onSelect={onSelect} onClose={() => {}} />,
    );
    const button = screen.getByRole('button', { name: 'Mod Flesh' });
    expect(button.querySelector('img')?.getAttribute('src')).toBe('mod-flesh.png');
    fireEvent.click(button);
    expect(onSelect).toHaveBeenCalledWith('test:mod-flesh');
    expect(effectsRendered).not.toHaveBeenCalled();
  });
  it('anchors the tooltip to the actual button and does not redraw the dialog on hover', () => {
    const active = vi.fn();
    const inactive = vi.fn();
    render(
      <TooltipSystemContext.Provider
        value={{
          getSlotRefs: () => null,
          isLocked: false,
          activeTooltipIds: new Set(),
          onTooltipActive: active,
          onTooltipInactive: inactive,
        }}
      >
        <MeridianAwakeningDialog stat="flesh" value={20} onSelect={() => {}} onClose={() => {}} />
      </TooltipSystemContext.Provider>,
    );
    const button = screen.getByRole('button', { name: 'Worldfortress Flesh' });
    const matches = button.matches.bind(button);
    let hovering = true;
    vi.spyOn(button, 'matches').mockImplementation((selector) =>
      selector === ':hover' ? hovering : matches(selector),
    );
    const initialRenders = effectsRendered.mock.calls.length;
    fireEvent.mouseEnter(button);
    expect(active).toHaveBeenCalledTimes(1);
    expect(active.mock.calls[0][2]).toBe(button);
    expect(active.mock.calls[0][3]).toBe('avoid');
    for (let i = 0; i < 20; i++) fireEvent.mouseMove(button);
    expect(active).toHaveBeenCalledTimes(1);
    expect(inactive).not.toHaveBeenCalled();
    expect(effectsRendered).toHaveBeenCalledTimes(initialRenders);
    hovering = false;
    fireEvent.mouseLeave(button);
    expect(inactive).toHaveBeenCalledTimes(1);
    expect(effectsRendered).toHaveBeenCalledTimes(initialRenders);
    expect(screen.getByText('Worldfortress Flesh').getAttribute('for')).toBeNull();
  });
});

// @vitest-environment jsdom
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import type { ActionPromptState } from './useBracketPlayback';
import { TournamentActionOverlay } from './TournamentActionOverlay';

vi.mock('../../components/game/GameDialog', () => ({
  GameDialog: ({ children, title }: { children: React.ReactNode; title: string }) => (
    <div role="dialog" aria-label={title}>
      {children}
    </div>
  ),
}));

vi.mock('../../components/audio/usePlaySfx', () => ({
  usePlaySfx: () => () => undefined,
}));

vi.mock('./TournamentPillIcon', () => ({
  TournamentPillIcon: () => <span aria-hidden="true" />,
}));

const prompt: ActionPromptState = {
  playerPills: {},
  hp: 50,
  maxHp: 100,
  offered: ['recover', 'damage'],
  stacks: 2,
};

describe('TournamentActionOverlay accessibility (issue #11627)', () => {
  afterEach(() => cleanup());

  it('focuses the first pill and exposes every pill as a named button', () => {
    render(<TournamentActionOverlay prompt={prompt} onPick={vi.fn()} />);

    const buttons = screen.getAllByRole('button');
    expect(buttons).toHaveLength(prompt.offered.length);
    expect(buttons[0].getAttribute('aria-label')).toBeTruthy();
    expect(buttons[1].getAttribute('aria-label')).toBeTruthy();
    expect(document.activeElement).toBe(buttons[0]);
  });

  it('lets the player choose a pill with the button control', () => {
    const onPick = vi.fn();
    render(<TournamentActionOverlay prompt={prompt} onPick={onPick} />);

    fireEvent.click(screen.getAllByRole('button')[1]);

    expect(onPick).toHaveBeenCalledWith({ pill: 'damage' });
  });
});

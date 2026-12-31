// @vitest-environment jsdom
import React from 'react';
import { Box } from '@mui/material';
import { cleanup, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { GameButton } from './GameButton';
import creationCorner from '../../screens/newGame/creationCorner.svg';

vi.mock('../audio/usePlaySfx', () => ({ usePlaySfx: () => vi.fn() }));
vi.mock('../hooks/keybinding/useKeybinding', () => ({ useKeybinding: vi.fn() }));
vi.mock('./ButtonShineGlow', () => ({ ButtonShineGlow: () => null }));
vi.mock('./ResponsiveTypography', () => ({
  ResponsiveTypography: ({ children }: React.PropsWithChildren) => children,
}));

afterEach(cleanup);

it('preserves the original selected-only corners when a screen hides shared decoration', () => {
  const selector = (maleSelected: boolean) => (
    <Box sx={{ '& .MuiButton-root::before, & .MuiButton-root::after': { display: 'none' } }}>
      <GameButton selected={maleSelected}>Male</GameButton>
      <GameButton selected={!maleSelected}>Female</GameButton>
    </Box>
  );
  const { getByRole, rerender } = render(selector(true));
  const male = getByRole('button', { name: 'Male' });
  const female = getByRole('button', { name: 'Female' });
  const corners = male.querySelectorAll('span[aria-hidden="true"] > span');
  const reference = document.createElement('span');
  reference.style.backgroundImage = `url("${creationCorner}")`;
  expect(corners).toHaveLength(4);
  for (const corner of corners) {
    expect(getComputedStyle(corner).width).toBe('24px');
    expect(getComputedStyle(corner).height).toBe('24px');
    // jsdom lowercases data URLs when expanding the background shorthand.
    expect(getComputedStyle(corner).backgroundImage.toLowerCase()).toBe(
      reference.style.backgroundImage.toLowerCase(),
    );
  }
  expect(female.querySelector('span[aria-hidden="true"]')).toBeNull();
  rerender(selector(false));
  expect(male.querySelector('span[aria-hidden="true"]')).toBeNull();
  expect(female.querySelectorAll('span[aria-hidden="true"] > span')).toHaveLength(4);
});

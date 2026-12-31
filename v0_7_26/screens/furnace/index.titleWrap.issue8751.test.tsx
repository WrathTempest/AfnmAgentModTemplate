// @vitest-environment jsdom
/**
 * Regression test for issue #8751:
 *   "Furnace of ten thousand flame title text wraps onto a second line,
 *    should probably be one line"
 *
 * The furnace screen title at the top of the page ("Furnace of Ten Thousand
 * Flames") was rendering across two lines because the surrounding
 * `Typography` did not opt out of text wrapping. With the fancy font at
 * 350% size the second word ("Flames") dropped onto its own line, which
 * broke the visual hierarchy of the header.
 *
 * The fix forces the title onto a single line by setting `whiteSpace:
 * 'nowrap'` on the Typography's sx. jsdom has no layout engine so we
 * assert on the rendered element's computed `white-space` style, which is
 * the CSS property that controls line wrapping, rather than on whether the
 * text physically occupies one or two lines.
 */
import React, { createElement } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { rootReducer } from '../../store';

vi.mock('../../components/audio/usePlaySfx', () => ({
  usePlaySfx: () => () => {},
}));

vi.mock('../../components/hooks/useDiscordPresence', () => ({
  useDiscordPresence: () => {},
}));

vi.mock('../../components/mui/BackgroundImage', () => ({
  default: () => null,
}));

vi.mock('../../components/game/PlayerComponent', () => ({
  default: () => null,
}));

vi.mock('../../components/mui/GameCloseButton', () => ({
  GameCloseButton: () => null,
}));

vi.mock('./RecipeTypeDisplay', () => ({
  RecipeTypeDisplay: () => null,
}));

vi.mock('./FurnacePreparationDialog', () => ({
  FurnacePreparationDialog: () => null,
}));

vi.mock('../../components/tooltip/GameTooltip', () => ({
  GameTooltip: ({ children }: { children: React.ReactNode }) =>
    createElement(React.Fragment, null, children),
}));

import { FurnaceScreen } from './index';

const TITLE_TEXT = 'Furnace of Ten Thousand Flames';

const renderFurnaceScreen = () => {
  const store = configureStore({
    reducer: rootReducer,
    middleware: (gdm) => gdm({ serializableCheck: false, immutableCheck: false }),
  });
  return render(
    createElement(
      Provider as unknown as React.ComponentType<{ store: unknown; children?: React.ReactNode }>,
      { store },
      createElement(FurnaceScreen),
    ),
  );
};

afterEach(cleanup);

describe('FurnaceScreen title (issue #8751)', () => {
  it('keeps the "Furnace of Ten Thousand Flames" header on a single line', () => {
    const { container } = renderFurnaceScreen();

    // The header is the only node that contains the title text. jsdom will
    // not measure overflow for us, but it does let us read the computed
    // `white-space` style that controls whether the text is allowed to
    // wrap. Without the fix the computed style is `normal` and the fancy
    // font's 350% size pushes "Flames" onto its own line; with the fix it
    // is `nowrap` and the header stays on one line.
    const titleNodes = Array.from(container.querySelectorAll('*')).filter(
      (node) => node.textContent === TITLE_TEXT,
    );
    expect(titleNodes.length, 'title text node should render').toBeGreaterThan(0);

    const computedWhiteSpace = titleNodes
      .map((node) => window.getComputedStyle(node as HTMLElement).whiteSpace)
      .find((value) => typeof value === 'string');
    expect(computedWhiteSpace).toBe('nowrap');
  });
});

// @vitest-environment jsdom
import React from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { Box } from '@mui/material';
import { LocationQuestButton } from './LocationQuestButton';

/**
 * Regression test for issue #8341: "Trial of Nine Fangs button becomes smol
 * when you are injured".
 *
 * The LocationScreen's "Quests and Events" list is a flex column, so its
 * buttons all stretch to the width of the widest one. A blocked quest button
 * is disabled, and a disabled MUI button emits no mouse events, so the
 * "(Too Injured)" tooltip is hung off a wrapper element around the button.
 * That wrapper used to be a bare `<span>`: an inline box, which does not
 * stretch a block-level child, so the button inside collapsed to the width of
 * its own label while every enabled sibling stayed full width.
 *
 * jsdom performs no layout, so the collapsed width itself cannot be measured.
 * What can be checked is the cause: the resolved `display` of the wrapper the
 * component renders between the column and the button.
 */

const renderColumn = () =>
  render(
    <Box
      data-testid="quest-column"
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: '5px',
      }}
    >
      <LocationQuestButton name="The Heavenly Court" injuredBlock={false} onClick={() => {}} />
      <LocationQuestButton name="Trial of Nine Fangs" injuredBlock={true} onClick={() => {}} />
    </Box>,
  );

afterEach(() => cleanup());

describe('LocationQuestButton, injured quest button width (issue #8341)', () => {
  it('blocks the quest button when the player is too injured', () => {
    renderColumn();

    const blocked = screen.getByRole('button', {
      name: 'Trial of Nine Fangs',
    }) as HTMLButtonElement;
    const open = screen.getByRole('button', { name: 'The Heavenly Court' }) as HTMLButtonElement;

    expect(blocked.disabled).toBe(true);
    expect(open.disabled).toBe(false);
  });

  it('lays the blocked button out in the column exactly as an unblocked one', () => {
    renderColumn();

    const column = screen.getByTestId('quest-column');
    const blocked = screen.getByRole('button', { name: 'Trial of Nine Fangs' });
    const open = screen.getByRole('button', { name: 'The Heavenly Court' });

    // The unblocked button is a direct flex item of the column, so it
    // stretches to the column's width. This is the baseline the blocked
    // button has to match.
    expect(open.parentElement).toBe(column);

    // The blocked button needs a wrapper to carry the tooltip's mouse
    // handlers, because a disabled button emits none.
    const wrapper = blocked.parentElement;
    expect(wrapper).not.toBe(column);
    expect(wrapper?.parentElement).toBe(column);

    const wrapperStyle = window.getComputedStyle(wrapper as HTMLElement);

    // An inline wrapper (the old bare `<span>`) is where the width was lost:
    // it does not stretch the button inside it.
    expect(wrapperStyle.display).not.toBe('inline');
    expect(wrapperStyle.display).not.toBe('inline-block');

    // A plain block wrapper would not be enough either: MUI's Button is
    // inline-flex, so inside a block box it still shrinks to its label. The
    // wrapper has to be a flex column, which stretches its child across the
    // full wrapper width.
    expect(wrapperStyle.display).toBe('flex');
    expect(wrapperStyle.flexDirection).toBe('column');
  });
});

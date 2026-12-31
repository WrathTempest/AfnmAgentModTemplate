import { describe, expect, it } from 'vitest';
import { shouldEnableCollectAllKeybinding, shouldShowTakeAllButton } from './delveChestCollect';

describe('shouldEnableCollectAllKeybinding', () => {
  it('enables the collect keybinding when a single remnant is pending', () => {
    // Regression: with a single remnant the "Take All" button is hidden so it does
    // not cover the remnant, but the collect keybinding must still be active so
    // pressing Space/Enter advances instead of forcing a mouse click.
    expect(shouldEnableCollectAllKeybinding(1)).toBe(true);
  });

  it('enables the collect keybinding when multiple remnants are pending', () => {
    expect(shouldEnableCollectAllKeybinding(5)).toBe(true);
  });

  it('does not enable the collect keybinding when there are no remnants', () => {
    expect(shouldEnableCollectAllKeybinding(0)).toBe(false);
  });
});

describe('shouldShowTakeAllButton', () => {
  it('hides the Take All button for a single remnant so it does not cover it', () => {
    expect(shouldShowTakeAllButton(1)).toBe(false);
  });

  it('shows the Take All button when multiple remnants are pending', () => {
    expect(shouldShowTakeAllButton(2)).toBe(true);
  });

  it('hides the Take All button when there are no remnants', () => {
    expect(shouldShowTakeAllButton(0)).toBe(false);
  });
});

/**
 * Reproduces the bug from issue #8158:
 *   "Use Current Stance tooltip should auto update between rounds"
 *
 * Setup: a player hovers the "Use Current Stance" button. The tooltip
 * shows the current stance name. The player clicks the button (the
 * stance executes and the next stance becomes current) without moving
 * the mouse. The tooltip is still mounted under the cursor, but the
 * cached tooltip data is stale because `GameTooltip` only refreshes
 * its data on visibility / disabled transitions, not while the tooltip
 * stays visible.
 *
 * This test mounts `GameTooltip` with `shouldShowContent` forced on via
 * `TooltipSystemContext` (no DOM mouse events required) and uses a
 * stateful wrapper to drive the provider output through ONE then TWO
 * via a synchronous re-render. The rendered markup must reflect the
 * latest stance, not the one captured at first mount.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createElement, useState } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { TooltipSystemContext } from './TooltipSystemContext';
import { GameTooltip } from './GameTooltip';

// Predictable tooltip id so we can pre-register it in the system context.
vi.mock('v4-uuid', () => ({
  default: () => 'issue8158-test-tooltip',
}));

// Import AFTER vi.mock so the mock is wired before module evaluation.
const TOOLTIP_ID = 'issue8158-test-tooltip';

const renderWithSystemContext = (children: React.ReactNode) =>
  renderToStaticMarkup(
    createElement(
      TooltipSystemContext.Provider,
      {
        value: {
          getSlotRefs: () => ({
            main: { current: null },
            aux: { current: null },
          }),
          isLocked: true,
          activeTooltipIds: new Set([TOOLTIP_ID]),
          onTooltipActive: () => {},
          onTooltipInactive: () => {},
        },
      },
      children,
    ),
  );

describe('GameTooltip (issue #8158)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('refreshes provider output when content changes while the tooltip stays visible', () => {
    // Stateful wrapper: starts at stance ONE then synchronously re-renders
    // at stance TWO via the setState-during-render pattern (supported by
    // React 18+ SSR). The provider closure reads the latest stance value.
    const markup = renderWithSystemContext(
      createElement(function StanceSwitcher() {
        const [stance, setStance] = useState('ONE');

        // Synchronously re-render with the new stance, simulating the
        // "user clicks Use Current Stance without moving the mouse" scenario.
        if (stance === 'ONE') {
          setStance('TWO');
        }

        return createElement(GameTooltip, {
          provider: () => createElement('span', { 'data-stance': stance }, `STANCE:${stance}`),
          children: createElement('button', { 'data-testid': 'trigger' }),
        });
      }),
    );

    // With the bug: data is a useState snapshot set by a useEffect that
    // never fires in SSR, so the provider output never reaches the DOM and
    // the markup contains no STANCE marker.
    // With the fix: the rendered data tracks the provider's latest output,
    // so the markup shows STANCE:TWO after the synchronous re-render.
    expect(markup).toContain('STANCE:TWO');
    expect(markup).not.toContain('STANCE:ONE');
  });
});
import { describe, it, expect } from 'vitest';

/**
 * Regression test for the issue "Shortcut keys doesnt work in Room UI and Crafting UI".
 *
 * The KeybindingProvider's scope filter is intentionally a strict
 * highest-integer-priority selector with NO fallthrough to lower priorities.
 * The contract is: only scopes at the highest integer priority participate,
 * plus any scopes with negative priority (system-level scopes like the UI
 * visibility toggle).
 *
 * Inner UI shortcuts that need to respond to a key the surrounding dialog
 * does not claim MUST register at the same integer priority as the dialog,
 * typically via GameDialogDepthContext.depth, instead of relying on the
 * filter to fall through.
 *
 * Concretely:
 *   - In the Recipe screen, the GameDialog's Escape scope runs at priority
 *     1 (depth 0 + 1). RecipesComponent used to register ArrowUp/ArrowDown
 *     at priority 0.1, so the strict filter dropped the arrow scope and the
 *     recipe list could not be navigated with the keyboard. The fix in
 *     RecipesComponent is to register the arrow scope at
 *     GameDialogDepthContext.depth (so the Recipe screen dialog at depth 1
 *     shares that integer priority with the dialog's Escape scope).
 *   - In the Crafting screen, the screen-level Escape scope runs at priority
 *     0. CraftingActionComponent used to register its number-key shortcuts
 *     at priority 0.1, so the strict filter dropped the action scope and the
 *     player had to click actions manually. The fix in CraftingActionComponent
 *     is to register the action scope at GameDialogDepthContext.depth, or
 *     0 if outside any dialog, which matches the Crafting screen's Escape
 *     scope.
 *
 * The Room UI case (HouseScreen GameDialog + nested RoomDialog GameButton)
 * has always worked because GameButton inherits the dialog depth via
 * GameDialogDepthContext, so the button scope shares an integer priority
 * with the dialog's Escape scope.
 *
 * The BugReport dialog case (issue #9282) needs more than the default depth:
 * the dialog mounts at the top of the tree above the Redux provider, so its
 * Escape scope would otherwise share priority 1 with screen scopes (e.g.
 * ShardGrid Shift+R at priority 1) and pressing those keys would leak
 * through. The fix is the `keybindingPriority` prop on GameDialog: it bumps
 * the dialog's Escape scope to a high integer (1000) AND propagates that
 * priority to children via GameDialogDepthContext, so child GameButton
 * scopes register at the same integer and the strict filter keeps both
 * the dialog Escape AND child Enter bindings active while suppressing
 * lower screen-scope hotkeys.
 */

interface MockScope {
  id: string;
  priority: number;
  bindings: Record<string, () => void>;
}

// Replicates the strict filtering from KeybindingProvider.handleKeyAction so
// we can exercise it directly without mounting the React tree.
function selectActiveScopes(scopeStack: MockScope[]): MockScope[] {
  const sortedScopes = [...scopeStack].sort((a, b) => b.priority - a.priority);
  if (sortedScopes.length === 0) return [];
  const highestIntPriority = Math.floor(sortedScopes[0].priority);
  return [
    ...sortedScopes.filter((s) => Math.floor(s.priority) === highestIntPriority),
    ...sortedScopes.filter((s) => s.priority < 0),
  ];
}

// Replicates the per-key lookup loop from KeybindingProvider.
function tryKeyInScopes(scopes: MockScope[], tryKey: string): boolean {
  for (const scope of scopes) {
    const handler = scope.bindings?.[tryKey];
    if (handler) {
      handler();
      return true;
    }
  }
  return false;
}

describe('KeybindingProvider strict priority contract', () => {
  it('does NOT fall through to a lower-priority scope when the highest-priority scope has no binding for the key', () => {
    // This test pins the contract. Before the bug fix, RecipesComponent
    // registered ArrowUp/ArrowDown at priority 0.1 while the surrounding
    // Recipe-screen GameDialog registered Escape at priority 1. The strict
    // filter excluded the 0.1 scope. The fix was at the registration site
    // (use the dialog's depth): the filter must not be relaxed.
    const handlers = {
      arrowUp: () => {
        handlers.arrowUpCalled = true;
      },
    } as { arrowUp: () => void; arrowUpCalled?: boolean };

    const scopeStack: MockScope[] = [
      // Recipe-screen GameDialog Escape at priority 1 (depth 0 + 1).
      { id: 'recipe-dialog-escape', priority: 1, bindings: { Escape: () => {} } },
      // RecipesComponent arrow navigation at the historical (buggy) 0.1
      // priority. The strict filter MUST exclude this scope.
      { id: 'recipes-component-arrows', priority: 0.1, bindings: { ArrowUp: handlers.arrowUp } },
    ];

    const activeScopes = selectActiveScopes(scopeStack);
    expect(tryKeyInScopes(activeScopes, 'ArrowUp')).toBe(false);
    expect(handlers.arrowUpCalled).toBeUndefined();
  });

  it('allows inner-UI shortcuts to coexist with the surrounding dialog when they register at the dialog depth', () => {
    // After the fix, RecipesComponent reads GameDialogDepthContext.depth
    // and registers its arrow scope at that priority. With the strict
    // filter both the dialog Escape scope and the inner arrow scope share
    // integer priority 1, so each key resolves to the correct handler.
    const handlers = {
      recipeEscape: () => {
        handlers.recipeEscapeCalled = true;
      },
      arrowUp: () => {
        handlers.arrowUpCalled = true;
      },
      arrowDown: () => {
        handlers.arrowDownCalled = true;
      },
    } as {
      recipeEscape: () => void;
      arrowUp: () => void;
      arrowDown: () => void;
      recipeEscapeCalled?: boolean;
      arrowUpCalled?: boolean;
      arrowDownCalled?: boolean;
    };

    const scopeStack: MockScope[] = [
      // Recipe-screen GameDialog Escape at priority 1.
      { id: 'recipe-dialog-escape', priority: 1, bindings: { Escape: handlers.recipeEscape } },
      // RecipesComponent arrows at the dialog depth (priority 1): same
      // integer priority as the dialog Escape, so the two scopes coexist.
      {
        id: 'recipes-component-arrows',
        priority: 1,
        bindings: { ArrowUp: handlers.arrowUp, ArrowDown: handlers.arrowDown },
      },
    ];

    const activeScopes = selectActiveScopes(scopeStack);

    // Escape closes the dialog.
    expect(tryKeyInScopes(activeScopes, 'Escape')).toBe(true);
    expect(handlers.recipeEscapeCalled).toBe(true);

    // ArrowUp navigates the recipe list.
    handlers.recipeEscapeCalled = false;
    handlers.arrowUpCalled = false;
    expect(tryKeyInScopes(activeScopes, 'ArrowUp')).toBe(true);
    expect(handlers.arrowUpCalled).toBe(true);

    // ArrowDown navigates the recipe list.
    handlers.recipeEscapeCalled = false;
    handlers.arrowUpCalled = false;
    handlers.arrowDownCalled = false;
    expect(tryKeyInScopes(activeScopes, 'ArrowDown')).toBe(true);
    expect(handlers.arrowDownCalled).toBe(true);
  });

  it('allows crafting-action shortcuts to coexist with the screen-level Escape scope when registered at the same priority', () => {
    // CraftingScreen registers Escape at priority 0. CraftingActionComponent
    // used to register its number-key shortcuts at priority 0.1, which the
    // strict filter excluded. The fix registers at GameDialogDepthContext.depth
    // ?? 0, so the action scope shares integer priority 0 with the screen's
    // Escape scope.
    const handlers = {
      craftingEscape: () => {
        handlers.craftingEscapeCalled = true;
      },
      craftAction: () => {
        handlers.craftActionCalled = true;
      },
    } as {
      craftingEscape: () => void;
      craftAction: () => void;
      craftingEscapeCalled?: boolean;
      craftActionCalled?: boolean;
    };

    const scopeStack: MockScope[] = [
      { id: 'crafting-escape', priority: 0, bindings: { Escape: handlers.craftingEscape } },
      { id: 'crafting-action-1', priority: 0, bindings: { '1': handlers.craftAction } },
    ];

    const activeScopes = selectActiveScopes(scopeStack);

    expect(tryKeyInScopes(activeScopes, 'Escape')).toBe(true);
    expect(handlers.craftingEscapeCalled).toBe(true);

    handlers.craftingEscapeCalled = false;
    handlers.craftActionCalled = false;
    expect(tryKeyInScopes(activeScopes, '1')).toBe(true);
    expect(handlers.craftActionCalled).toBe(true);
  });

  it('still respects priority when both the highest and lower scopes bind the same key', () => {
    const handlers = {
      highPriority: () => {
        handlers.highCalled = true;
      },
      lowPriority: () => {
        handlers.lowCalled = true;
      },
    } as { highPriority: () => void; lowPriority: () => void; highCalled?: boolean; lowCalled?: boolean };

    const scopeStack: MockScope[] = [
      { id: 'high', priority: 1, bindings: { Enter: handlers.highPriority } },
      { id: 'low', priority: 0, bindings: { Enter: handlers.lowPriority } },
    ];

    const activeScopes = selectActiveScopes(scopeStack);
    expect(tryKeyInScopes(activeScopes, 'Enter')).toBe(true);
    expect(handlers.highCalled).toBe(true);
    expect(handlers.lowCalled).toBeUndefined();
  });

  it('always allows negative-priority system scopes to handle keys via the negative-priority carve-out', () => {
    const handlers = {
      debugToggle: () => {
        handlers.debugCalled = true;
      },
    } as { debugToggle: () => void; debugCalled?: boolean };

    const scopeStack: MockScope[] = [
      { id: 'dialog-escape', priority: 2, bindings: { Escape: () => {} } },
      { id: 'ui-visibility-toggle', priority: -1, bindings: { h: handlers.debugToggle } },
    ];

    const activeScopes = selectActiveScopes(scopeStack);
    // Debug toggle should still work even when a high-priority dialog is open,
    // because negative-priority scopes always participate.
    expect(tryKeyInScopes(activeScopes, 'h')).toBe(true);
    expect(handlers.debugCalled).toBe(true);
  });

  it('resolves the Room UI Enter shortcut at the same priority as the surrounding dialog Escape', () => {
    // Scenario: HouseScreen GameDialog (priority 1) is open, RoomDialog
    // GameDialog (priority 2) is open on top, and the RoomDialog GameButton
    // (priority 2) binds Enter. Pressing Enter must trigger the room button,
    // Escape must close the inner dialog. This is a regression check that
    // the existing same-priority case still resolves correctly under the
    // strict filter.
    const handlers = {
      roomEnter: () => {
        handlers.roomEnterCalled = true;
      },
      roomEscape: () => {
        handlers.roomEscapeCalled = true;
      },
      houseEscape: () => {
        handlers.houseEscapeCalled = true;
      },
    } as {
      roomEnter: () => void;
      roomEscape: () => void;
      houseEscape: () => void;
      roomEnterCalled?: boolean;
      roomEscapeCalled?: boolean;
      houseEscapeCalled?: boolean;
    };

    const scopeStack: MockScope[] = [
      { id: 'house-escape', priority: 1, bindings: { Escape: handlers.houseEscape } },
      { id: 'room-escape', priority: 2, bindings: { Escape: handlers.roomEscape } },
      { id: 'room-button-enter', priority: 2, bindings: { Enter: handlers.roomEnter } },
    ];

    const activeScopes = selectActiveScopes(scopeStack);

    expect(tryKeyInScopes(activeScopes, 'Enter')).toBe(true);
    expect(handlers.roomEnterCalled).toBe(true);

    handlers.roomEnterCalled = false;
    expect(tryKeyInScopes(activeScopes, 'Escape')).toBe(true);
    expect(handlers.roomEscapeCalled).toBe(true);
    expect(handlers.houseEscapeCalled).toBeUndefined();
  });

  it('suppresses screen-scope hotkeys when a top-level dialog (BugReport) bumps its Escape priority above the screen', () => {
    // Regression test for issue #9282. BugReportProvider mounts at the top of
    // the tree above the Redux provider, so the BugReportDialog's Escape
    // scope previously shared priority 1 with screen scopes (e.g. ShardGrid
    // Shift+R). With the strict filter the two scopes coexisted, so pressing
    // Shift+R while the bug-report was open would still rotate the shard
    // grid. The fix is the `keybindingPriority={1000}` prop on the
    // BugReportDialog, which registers Escape at integer priority 1000 and
    // therefore dominates priority-1 screen scopes.
    const handlers = {
      bugReportEscape: () => {
        handlers.bugReportEscapeCalled = true;
      },
      shardRotate: () => {
        handlers.shardRotateCalled = true;
      },
    } as {
      bugReportEscape: () => void;
      shardRotate: () => void;
      bugReportEscapeCalled?: boolean;
      shardRotateCalled?: boolean;
    };

    const scopeStack: MockScope[] = [
      // BugReportDialog Escape at the bumped keybindingPriority (1000).
      { id: 'bug-report-escape', priority: 1000, bindings: { Escape: handlers.bugReportEscape } },
      // ShardGrid screen Shift+R at the screen-scope priority 1.
      { id: 'shard-grid-rotate', priority: 1, bindings: { 'Shift+r': handlers.shardRotate } },
    ];

    const activeScopes = selectActiveScopes(scopeStack);

    // Escape closes the bug report.
    expect(tryKeyInScopes(activeScopes, 'Escape')).toBe(true);
    expect(handlers.bugReportEscapeCalled).toBe(true);

    // Shift+R must NOT rotate the shard grid while the bug report is open.
    handlers.shardRotateCalled = false;
    expect(tryKeyInScopes(activeScopes, 'Shift+r')).toBe(false);
    expect(handlers.shardRotateCalled).toBe(false);
  });

  it('keeps the calendar (m) hotkey reachable when a screen dialog is open (RequestBoard); regression for issue 9347', () => {
    const handlers = {
      dialogEscape: () => {
        handlers.dialogEscapeCalled = true;
      },
      calendarOpen: () => {
        handlers.calendarOpenCalled = true;
      },
    } as {
      dialogEscape: () => void;
      calendarOpen: () => void;
      dialogEscapeCalled?: boolean;
      calendarOpenCalled?: boolean;
    };

    const scopeStack: MockScope[] = [
      { id: 'request-board-escape', priority: 1, bindings: { Escape: handlers.dialogEscape } },
      {
        id: 'player-component',
        priority: 1.1,
        bindings: {
          i: () => {},
          m: handlers.calendarOpen,
          s: () => {},
          q: () => {},
          c: () => {},
          w: () => {},
        },
      },
    ];

    const activeScopes = selectActiveScopes(scopeStack);

    expect(tryKeyInScopes(activeScopes, 'Escape')).toBe(true);
    expect(handlers.dialogEscapeCalled).toBe(true);

    handlers.dialogEscapeCalled = undefined;
    handlers.calendarOpenCalled = undefined;
    expect(tryKeyInScopes(activeScopes, 'm')).toBe(true);
    expect(handlers.calendarOpenCalled).toBe(true);
    expect(handlers.dialogEscapeCalled).toBeUndefined();
  });

  it('keeps child GameButton bindings active inside a high-priority dialog by propagating the priority via context', () => {
    // The BugReportDialog's children (Cancel / Send Report / Connect Discord
    // GameButtons) register their keybindings through useKeybinding. Without
    // priority propagation they would pick up GameDialogDepthContext.depth
    // (= 1) and the strict filter would drop them below the dialog's Escape
    // scope at priority 1000, so pressing Enter would no longer trigger the
    // focused button. The fix is that GameDialog also publishes the bumped
    // priority in GameDialogDepthContext so child GameButton scopes
    // register at the same integer as the dialog Escape.
    const handlers = {
      bugReportEscape: () => {
        handlers.bugReportEscapeCalled = true;
      },
      cancelButton: () => {
        handlers.cancelButtonCalled = true;
      },
      sendButton: () => {
        handlers.sendButtonCalled = true;
      },
    } as {
      bugReportEscape: () => void;
      cancelButton: () => void;
      sendButton: () => void;
      bugReportEscapeCalled?: boolean;
      cancelButtonCalled?: boolean;
      sendButtonCalled?: boolean;
    };

    const scopeStack: MockScope[] = [
      // BugReportDialog Escape at the bumped priority.
      { id: 'bug-report-escape', priority: 1000, bindings: { Escape: handlers.bugReportEscape } },
      // Child GameButtons register at the propagated context priority so
      // their Enter bindings share the highest integer priority with Escape.
      { id: 'cancel-button', priority: 1000, bindings: { Enter: handlers.cancelButton } },
      { id: 'send-button', priority: 1000, bindings: { Enter: handlers.sendButton } },
      // A screen-scope shortcut that the bug report must suppress.
      { id: 'shard-grid-rotate', priority: 1, bindings: { 'Shift+r': () => {} } },
    ];

    const activeScopes = selectActiveScopes(scopeStack);

    // Escape closes the dialog.
    expect(tryKeyInScopes(activeScopes, 'Escape')).toBe(true);
    expect(handlers.bugReportEscapeCalled).toBe(true);

    // Enter still fires the focused button (Enter is bound on multiple scopes
    // at the highest priority; the lookup order picks the first registered).
    handlers.cancelButtonCalled = false;
    handlers.sendButtonCalled = false;
    expect(tryKeyInScopes(activeScopes, 'Enter')).toBe(true);
    expect(handlers.cancelButtonCalled || handlers.sendButtonCalled).toBe(true);

    // Screen scope remains suppressed.
    handlers.bugReportEscapeCalled = false;
    expect(tryKeyInScopes(activeScopes, 'Shift+r')).toBe(false);
  });
});

// @vitest-environment jsdom
/**
 * Regression test for issue #9114:
 *   "Tai kong expedition fails to properly center/display self-lead teams
 *    with size > 4 on menu"
 *
 * The "Self Lead Expedition" dialog (ExpeditionTeamsDisplay) shows the
 * player's self-lead team via BuffAndRoleDisplay. The container that lays
 * out the per-member cards was a plain `display: flex` row with no wrap, so
 * once the team grew past four members the additional cards overflowed
 * horizontally: they were no longer centered, the row spilled past the
 * dialog edge, and the cost/confirm stack got pushed off-screen. With wrap
 * enabled (and an explicit gap so the wrapped rows do not collide), a
 * six-member team arranges itself as a 4-on-top, 2-on-bottom centred block
 * and the dialog stays readable.
 *
 * jsdom does not perform layout, so the assertion is on the computed
 * `flex-wrap` style of the wrapper that BuffAndRoleDisplay now owns, the
 * CSS property that controls whether flex children are allowed to wrap.
 * Without the fix the component renders its children directly and no
 * wrapper carrying `flex-wrap: wrap` is present; with the fix the wrapper
 * reports `wrap` so a 5+ member team wraps onto a second row instead of
 * overflowing the dialog.
 */
import React, { createElement } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import type { Buff } from '../../types/buff';
import type { BreakthroughState, PlayerEntity } from '../../types';
import type { ExpeditionTeam, MemberRole } from '../../types/expedition';
import { BuffAndRoleDisplay } from './BuffAndRoleDisplay';
vi.mock('../../components/hooks/usePlayerCombatEntities', () => ({ usePlayerCombatEntities: () => ({ getPlayerCombatEntity: () => ({}) }) }));

vi.mock('../../components/tooltip/GameTooltip', () => ({
  GameTooltip: ({ children }: { children: React.ReactNode }) =>
    createElement(React.Fragment, null, children),
}));

vi.mock('../../components/tooltip/GameTooltipBox', () => ({
  GameTooltipBox: ({ children }: { children: React.ReactNode }) =>
    createElement('div', null, children),
}));

vi.mock('../../components/tooltip/BuffTooltip', () => ({
  BuffTooltip: () => null,
}));

vi.mock('../../util/createPlayerCombatEntity', () => ({
  createPlayerCombatEntity: () => ({}),
}));

const TEAM_SIZE = 6;

const makeBuff = (index: number): Buff =>
  ({
    name: `Test Buff ${index}`,
    canStack: false,
    stats: undefined,
    onRoundEffects: [],
    stacks: 1,
  }) as unknown as Buff;

const makeTeam = (size: number): ExpeditionTeam =>
  Array.from({ length: size }, (_, index) => ({
    name: `Expedition Member ${index + 1}`,
    displayName: `Expedition Member ${index + 1}`,
    role: { role: 'fighter', rarity: 'mundane' } as MemberRole,
  }));

const makePlayer = (): PlayerEntity =>
  ({
    forename: 'Test',
    surname: 'Player',
  }) as unknown as PlayerEntity;

const makeBreakthrough = (): BreakthroughState =>
  ({}) as unknown as BreakthroughState;

const renderDisplay = (teamSize: number) => {
  const team = makeTeam(teamSize);
  const buffs = team.map((_, index) => makeBuff(index));
  return render(
    <BuffAndRoleDisplay
      buffs={buffs}
      team={team}
      player={makePlayer()}
      breakthrough={makeBreakthrough()}
    />,
  );
};

/**
 * Find the flex container in the rendered tree that owns the per-member
 * cards. The fix introduces a wrapper Box with `display: flex` and
 * `flexWrap: 'wrap'`; before the fix there is no such wrapper and the
 * cards are direct Fragment siblings of the parent. We look for the
 * element whose computed `flex-wrap` resolves to `wrap`; if no element
 * matches we return null so the test can assert on the absence.
 */
const findWrappingFlexContainer = (container: HTMLElement): HTMLElement | null => {
  const candidates = container.querySelectorAll<HTMLElement>('div');
  for (const candidate of candidates) {
    const computed = window.getComputedStyle(candidate);
    if (computed.display === 'flex' && computed.flexWrap === 'wrap') {
      return candidate;
    }
  }
  return null;
};

afterEach(cleanup);

describe('BuffAndRoleDisplay (issue #9114)', () => {
  it('renders a flex-wrap container for self-lead teams larger than four', () => {
    // Render the actual component with a 6-member team, the smallest size
    // that demonstrates the overflow described in the issue. The wrapper
    // must carry `flex-wrap: wrap` so a second row of cards is laid out
    // beneath the first instead of spilling past the dialog edge.
    const { container } = renderDisplay(TEAM_SIZE);

    const wrapper = findWrappingFlexContainer(container);
    expect(wrapper, 'expected BuffAndRoleDisplay to wrap members in a flex-wrap container').not.toBeNull();
  });

  it('still centers the wrapped team inside the dialog', () => {
    // Even with wrap enabled, the cards must remain centered on each row
    // (otherwise the wrapped row drifts to the left and the dialog
    // looks broken). The wrapper carries `justify-content: center` to
    // keep the rows visually balanced.
    const { container } = renderDisplay(TEAM_SIZE);

    const wrapper = findWrappingFlexContainer(container);
    expect(wrapper).not.toBeNull();
    const computed = window.getComputedStyle(wrapper as HTMLElement);
    expect(computed.justifyContent).toBe('center');
    expect(computed.alignItems).toBe('center');
  });

  it('renders one card per team member so wrap has something to lay out', () => {
    // Sanity check: the wrapper, when present, must actually contain
    // every team member's card. A fix that wraps but drops members
    // would still pass the wrap assertion but would silently break the
    // display in a different way.
    const { container } = renderDisplay(TEAM_SIZE);

    const wrapper = findWrappingFlexContainer(container);
    expect(wrapper).not.toBeNull();
    // Each member card renders an <img> for the portrait; the wrapper
    // should contain one per team member.
    const portraits = (wrapper as HTMLElement).querySelectorAll('img');
    expect(portraits.length).toBe(TEAM_SIZE);
  });
});

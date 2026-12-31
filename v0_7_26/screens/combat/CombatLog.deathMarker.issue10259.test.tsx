// @vitest-environment jsdom
// Regression test for issue #10259: combat log does not flag the technique that kills the player.
import React, { type ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import type { CombatLogEntry } from '../../types/combat';
import { CombatLog } from './CombatLog';

vi.mock('react-virtuoso', () => ({
  Virtuoso: ({
    totalCount,
    itemContent,
  }: {
    totalCount: number;
    itemContent: (index: number) => ReactNode;
  }) =>
    Array.from({ length: totalCount }, (_, index) => <div key={index}>{itemContent(index)}</div>),
}));
vi.mock('../../util/translation', () => ({
  t: (message: string) => message,
  getGlobalLanguage: () => 'en',
}));
vi.mock('../../components/tooltip/tooltipUtils', () => ({
  parseTooltipLine: (message: string) => message,
}));
vi.mock('../../components/tooltip/tooltipTagExpander', () => ({
  stripCombatLogTags: (message: string) => message,
}));
vi.mock('../../components/game/GameDialog', () => ({
  GameDialog: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));
vi.mock('../../components/tooltip/GameTooltip', () => ({
  GameTooltip: ({ children }: { children: ReactNode }) => children,
}));

afterEach(cleanup);

describe('compact CombatLog death marker (issue #10259)', () => {
  it('flags the technique that kills the player in compact mode', () => {
    const alive = { hp: 100, maxHp: 100, barrier: 0 };
    const enemyAlive = { hp: 90, maxHp: 100, barrier: 0 };
    const log: CombatLogEntry[] = [
      {
        path: 'combat.turn.player.technique.Safe Strike',
        entity: 'Player',
        message: 'Safe Strike',
        meta: { techniqueName: 'Safe Strike' },
        effects: { source: 'Safe Strike', damage: 10 },
        state: { player: alive, enemy: enemyAlive },
      },
      {
        path: 'combat.turn.enemy.technique.Desert Echo',
        entity: 'Enemy',
        message: 'Desert Echo',
        meta: { techniqueName: 'Desert Echo' },
        effects: { source: 'Desert Echo', damage: 0 },
        state: { player: alive, enemy: enemyAlive },
      },
      {
        path: 'combat.turn.enemy.technique.Desert Echo.damage',
        entity: 'Enemy',
        message: 'Desert Echo damage',
        effects: { source: 'Desert Echo', damage: 100 },
        state: { player: { hp: 0, maxHp: 100, barrier: 0 }, enemy: enemyAlive },
      },
      {
        path: 'combat.turn.player.technique.Safe Strike',
        entity: 'Player',
        message: 'Entity is dead, cannot act',
        state: { player: { hp: 0, maxHp: 100, barrier: 0 }, enemy: enemyAlive },
      },
      { path: 'combat.round.end', entity: 'Player', message: 'round end', meta: { roundEnd: true } },
    ];

    const { container } = render(<CombatLog log={log} mode="compact" />);

    expect(container.textContent).toContain('Desert Echo');
    expect(container.textContent).toContain('Safe Strike');
    expect(container.textContent).toContain('💀');
  });

  it('does not mark techniques in a round where nobody died', () => {
    const alive = { hp: 100, maxHp: 100, barrier: 0 };
    const enemyAlive = { hp: 90, maxHp: 100, barrier: 0 };
    const log: CombatLogEntry[] = [
      {
        path: 'combat.turn.player.technique.Safe Strike',
        entity: 'Player',
        message: 'Safe Strike',
        meta: { techniqueName: 'Safe Strike' },
        effects: { source: 'Safe Strike', damage: 10 },
        state: { player: alive, enemy: enemyAlive },
      },
      {
        path: 'combat.turn.enemy.technique.Desert Echo',
        entity: 'Enemy',
        message: 'Desert Echo',
        meta: { techniqueName: 'Desert Echo' },
        effects: { source: 'Desert Echo', damage: 10 },
        state: { player: { hp: 90, maxHp: 100, barrier: 0 }, enemy: enemyAlive },
      },
      { path: 'combat.round.end', entity: 'Player', message: 'round end', meta: { roundEnd: true } },
    ];

    const { container } = render(<CombatLog log={log} mode="compact" />);
    expect(container.textContent).not.toContain('💀');
  });
});

describe('detailed CombatLog death marker (issue #10259)', () => {
  it('marks the killing technique with a red skull in the detailed log', () => {
    const alive = { hp: 100, maxHp: 100, barrier: 0 };
    const enemyAlive = { hp: 90, maxHp: 100, barrier: 0 };
    const log: CombatLogEntry[] = [
      {
        path: 'combat.round.1.player.technique.Baihú Stance',
        entity: 'Player',
        message: 'Player used Baihú Stance',
        meta: { techniqueName: 'Baihú Stance' },
        state: { player: alive, enemy: enemyAlive },
      },
      {
        path: 'combat.round.1.enemy.technique.Desert Echo',
        entity: 'Enemy',
        message: 'Enemy used Desert Echo',
        meta: { techniqueName: 'Desert Echo' },
        effects: { source: 'Desert Echo', damage: 0 },
        state: { player: alive, enemy: enemyAlive },
      },
      {
        path: 'combat.round.1.enemy.technique.Desert Echo.damage',
        entity: 'Enemy',
        message: 'Lethal damage',
        effects: { source: 'Desert Echo', damage: 100 },
        state: { player: { hp: 0, maxHp: 100, barrier: 0 }, enemy: enemyAlive },
      },
      {
        path: 'combat.round.1.player.technique.Safe Strike',
        entity: 'Player',
        message: 'Entity is dead, cannot act',
        state: { player: { hp: 0, maxHp: 100, barrier: 0 }, enemy: enemyAlive },
      },
      { path: 'combat.round.end', entity: 'Player', message: 'round end', meta: { roundEnd: true } },
    ];

    const { container } = render(<CombatLog log={log} mode="detailed" />);

    // A red marker must appear on the killing technique header and on the death entry.
    const skulls = container.textContent?.match(/💀/g) ?? [];
    expect(skulls.length).toBeGreaterThanOrEqual(2);
    // The killing technique header should be flagged so the user can spot it even
    // when the death happens inside a sub-entry (issue #10259: bug report image
    // showed no red indicator on the technique that did the killing).
    expect(container.textContent).toContain('Enemy used Desert Echo💀');
    // The fatal death entry should also be flagged.
    expect(container.textContent).toContain('Lethal damage💀');
  });

  it('marks the full chain (turn header, killing technique, death entry, round) with skulls', () => {
    // Mirrors the bug screenshot: a player turn header contains the technique
    // header for the technique the player tries to use after dying, which
    // logs "Entity is dead, cannot act" at the same path as the technique
    // header. The death should still chain back up the visible parents so the
    // user can follow it down (#10259).
    const alive = { hp: 100, maxHp: 100, barrier: 0 };
    const enemyAlive = { hp: 90, maxHp: 100, barrier: 0 };
    const log: CombatLogEntry[] = [
      {
        path: 'combat.round.1.player.technique.Baihú Stance',
        entity: 'Player',
        message: 'Player used Baihú Stance',
        meta: { techniqueName: 'Baihú Stance' },
        state: { player: alive, enemy: enemyAlive },
      },
      {
        path: 'combat.round.player',
        entity: 'Enemy',
        message: "Enemy's Turn",
        meta: { turnHeader: true },
        state: { player: alive, enemy: enemyAlive },
      },
      {
        path: 'combat.round.1.enemy.technique.Desert Echo',
        entity: 'Enemy',
        message: 'Enemy used Desert Echo',
        meta: { techniqueName: 'Desert Echo' },
        effects: { source: 'Desert Echo', damage: 0 },
        state: { player: alive, enemy: enemyAlive },
      },
      {
        path: 'combat.round.1.enemy.technique.Desert Echo.damage',
        entity: 'Enemy',
        message: 'Lethal damage',
        effects: { source: 'Desert Echo', damage: 100 },
        state: { player: { hp: 0, maxHp: 100, barrier: 0 }, enemy: enemyAlive },
      },
      {
        path: 'combat.round.player',
        entity: 'Player',
        message: "Player's Turn",
        meta: { turnHeader: true },
        state: { player: { hp: 0, maxHp: 100, barrier: 0 }, enemy: enemyAlive },
      },
      {
        path: 'combat.round.2.player.technique.Safe Strike',
        entity: 'Player',
        message: 'Entity is dead, cannot act',
        state: { player: { hp: 0, maxHp: 100, barrier: 0 }, enemy: enemyAlive },
      },
      { path: 'combat.round.end', entity: 'Player', message: 'round end', meta: { roundEnd: true } },
    ];

    const { container } = render(<CombatLog log={log} mode="detailed" />);

    // Round row skull.
    expect(container.textContent).toMatch(/Round \{n\}💀 Fatal/);
    // Killing technique gets a "Killing blow" tag.
    expect(container.textContent).toContain('Enemy used Desert Echo💀 Killing blow');
    // The turn header that wraps the killing technique gets a skull.
    expect(container.textContent).toContain("Enemy's Turn💀 Fatal");
    // The death entry gets a "Killed" tag.
    expect(container.textContent).toContain('Lethal damage💀 Killed');
  });
});

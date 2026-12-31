// @vitest-environment jsdom
// Regression test for issue #10476:
//   "It still shows characters as dying to their own true damage if they
//    have a stack of Bleeding Mark to heal themselves."
//
// The combat engine cannot retroactively rewrite the snapshot that the
// damageSelf log entry captured at the moment of damage (pre-heal). Instead,
// the combat log parser must check whether the entity is STILL dead at the
// end of the round and only mark the death then.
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

/**
 * Build the exact log the buggy combat run produced: damageSelf's snapshot
 * is captured before Bleeding Mark's reactive takeDamage-true heal lands, so
 * the damage row reads enemy.hp = 0 while the heal row reads enemy.hp = 100.
 * At the end of the round the entity is alive again, so the parser must not
 * mark any entry as death.
 */
const buildBleedingMarkRevivalLog = (): CombatLogEntry[] => {
  const player = { hp: 1000, maxHp: 1000, barrier: 0 };
  const enemyAlive = { hp: 1000, maxHp: 1000, barrier: 0 };
  const enemyDead = { hp: 0, maxHp: 1000, barrier: 0 };
  const enemyRevived = { hp: 100, maxHp: 1000, barrier: 0 };
  return [
    {
      path: 'combat.round.1.enemy.buff.Bleeding Mark.tick',
      entity: 'Enemy',
      message: 'Executing Buff: Bleeding Mark',
      meta: { techniqueName: 'Bleeding Mark' },
      state: { player, enemy: enemyAlive },
    },
    {
      path: 'combat.round.1.enemy.buff.Bleeding Mark.tick.damageSelf',
      entity: 'Enemy',
      message: 'Self Damage',
      effects: { source: 'Bleeding Mark', damage: 200 },
      // Snapshot captured BEFORE the takeDamage-true heal ran.
      state: { player, enemy: enemyDead },
    },
    {
      path: 'combat.round.1.enemy.buff.Bleeding Mark.tick.damageSelf.takeDamage-true',
      entity: 'Enemy',
      message: 'Bleeding Mark healed you',
      effects: { source: 'Bleeding Mark', healing: 100 },
      // Snapshot AFTER the reactive heal restored HP.
      state: { player, enemy: enemyRevived },
    },
    { path: 'combat.round.end', entity: 'Player', message: 'round end', meta: { roundEnd: true } },
  ];
};

describe('CombatLog defers death until round-end (issue #10476)', () => {
  it('does not mark the enemy dead when Bleeding Mark heals over true damage in compact mode', () => {
    const { container } = render(<CombatLog log={buildBleedingMarkRevivalLog()} mode="compact" />);
    expect(container.textContent).not.toContain('💀');
    expect(container.textContent).not.toContain('Killed');
    expect(container.textContent).not.toContain('Killing blow');
    expect(container.textContent).not.toContain('Fatal');
  });

  it('does not mark the enemy dead when Bleeding Mark heals over true damage in detailed mode', () => {
    const { container } = render(<CombatLog log={buildBleedingMarkRevivalLog()} mode="detailed" />);
    expect(container.textContent).not.toContain('💀');
    expect(container.textContent).not.toContain('Killed');
    expect(container.textContent).not.toContain('Killing blow');
    expect(container.textContent).not.toContain('Fatal');
  });

  it('still marks the enemy dead when the round truly ends with HP <= 0', () => {
    const player = { hp: 1000, maxHp: 1000, barrier: 0 };
    const enemyAlive = { hp: 1000, maxHp: 1000, barrier: 0 };
    const enemyDead = { hp: 0, maxHp: 1000, barrier: 0 };
    const log: CombatLogEntry[] = [
      {
        path: 'combat.round.1.enemy.buff.Bleeding Mark.tick',
        entity: 'Enemy',
        message: 'Executing Buff: Bleeding Mark',
        meta: { techniqueName: 'Bleeding Mark' },
        state: { player, enemy: enemyAlive },
      },
      {
        path: 'combat.round.1.enemy.buff.Bleeding Mark.tick.damageSelf',
        entity: 'Enemy',
        message: 'Self Damage',
        effects: { source: 'Bleeding Mark', damage: 200 },
        state: { player, enemy: enemyDead },
      },
      // No heal entry: round ends with the enemy still dead.
      { path: 'combat.round.end', entity: 'Player', message: 'round end', meta: { roundEnd: true } },
    ];
    const { container } = render(<CombatLog log={log} mode="detailed" />);
    expect(container.textContent).toContain('💀');
    expect(container.textContent).toContain('Killed');
  });

  it('does not attribute end-of-round self-damage to the previous artefact', () => {
    const playerAlive = { hp: 1000, maxHp: 1000, barrier: 0 };
    const enemyAlive = { hp: 1000, maxHp: 1000, barrier: 0 };
    const enemyDead = { hp: 0, maxHp: 1000, barrier: 0 };
    const log: CombatLogEntry[] = [
      {
        path: 'combat.round.1.enemy.artefact.Nine Mountain Hammer+',
        entity: 'Enemy',
        message: "Enemy's Artefact Turn",
        meta: { techniqueName: 'Nine Mountain Hammer+' },
        state: { player: playerAlive, enemy: enemyAlive },
      },
      {
        path: 'combat.round.buffs',
        entity: 'System',
        message: 'End of round buffs',
        meta: { turnHeader: true },
        state: { player: playerAlive, enemy: enemyAlive },
      },
      {
        path: 'combat.round.1.enemy.buff.Blood Corruption',
        entity: 'Enemy',
        message: 'Incoming Blood Corruption self-damage',
        state: { player: playerAlive, enemy: enemyDead },
      },
      {
        path: 'combat.round.1.enemy.buff.Blood Corruption.damageSelf',
        entity: 'Enemy',
        message: 'Final Blood Corruption self-damage',
        effects: { source: 'Blood Corruption', damage: 1000 },
        state: { player: playerAlive, enemy: enemyDead },
      },
      { path: 'combat.round.end', entity: 'System', message: 'round end', meta: { roundEnd: true } },
    ];

    const { container } = render(<CombatLog log={log} mode="detailed" />);

    expect(container.textContent).toContain('Incoming Blood Corruption self-damage💀 Killed');
    expect(container.textContent).toContain('End of round buffs💀 Fatal');
    expect(container.textContent).not.toContain("Nine Mountain Hammer+💀 Killing blow");
    expect(container.textContent).not.toContain("Enemy's Artefact Turn💀 Fatal");
  });
});

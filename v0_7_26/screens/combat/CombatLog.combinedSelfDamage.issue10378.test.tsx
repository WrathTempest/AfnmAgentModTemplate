// @vitest-environment jsdom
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

describe('compact CombatLog does not merge cross-effect damage (issue #10378)', () => {
  it('does not add Blood Corruption self-damage to the Nine Mountain Hammer total', () => {
    const alive = { hp: 100, maxHp: 100, barrier: 0 };
    const enemyAlive = { hp: 90, maxHp: 100, barrier: 0 };
    const log: CombatLogEntry[] = [
      {
        path: 'combat.round.1.enemy.technique.Nine Mountain Hammer',
        entity: 'Enemy',
        message: 'Nine Mountain Hammer',
        meta: { techniqueName: 'Nine Mountain Hammer' },
        state: { player: alive, enemy: enemyAlive },
      },
      {
        path: 'combat.round.1.enemy.technique.Nine Mountain Hammer.damage',
        entity: 'Enemy',
        message: 'Nine Mountain Hammer damage',
        effects: { source: 'Nine Mountain Hammer', damage: 49000 },
        state: { player: { hp: 51000, maxHp: 100000, barrier: 0 }, enemy: enemyAlive },
      },
      {
        path: 'combat.round.1.enemy.damageSelf.Blood Corruption',
        entity: 'Enemy',
        message: 'Blood Corruption self-damage',
        effects: { source: 'Blood Corruption', damage: 1000 },
        state: { player: { hp: 51000, maxHp: 100000, barrier: 0 }, enemy: { hp: 89000, maxHp: 100000, barrier: 0 } },
      },
      { path: 'combat.round.end', entity: 'Player', message: 'round end', meta: { roundEnd: true } },
    ];

    const { container } = render(<CombatLog log={log} mode="compact" />);

    const text = container.textContent ?? '';
    expect(text).toContain('Damage: <num>49K</num>');
    expect(text).not.toContain('Damage: <num>50K</num>');
  });
});

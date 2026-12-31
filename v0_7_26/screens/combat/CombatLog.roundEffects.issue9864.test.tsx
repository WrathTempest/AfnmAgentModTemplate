// @vitest-environment jsdom
import React, { type ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { CombatLogEntry } from '../../types/combat';
import { CombatLog } from './CombatLog';
import { exportCombatLog } from './combatLogExport';
import { registerCombatLog } from '../../combat/combatLogIndex';
import { ReplayLog } from '../../combat/replayLog';

const { scrollToIndex } = vi.hoisted(() => ({ scrollToIndex: vi.fn() }));
vi.mock('react-virtuoso', () => ({
  Virtuoso: ({
    ref,
    totalCount,
    itemContent,
  }: {
    ref?: React.Ref<{ scrollToIndex: typeof scrollToIndex }>;
    totalCount: number;
    itemContent: (index: number) => ReactNode;
  }) => {
    React.useImperativeHandle(ref, () => ({ scrollToIndex }));
    return Array.from({ length: Math.min(totalCount, 32) }, (_, index) => (
      <div key={index}>{itemContent(index)}</div>
    ));
  },
}));
vi.mock('../../util/translation', () => ({
  t: (message: string) => message,
  getGlobalLanguage: () => 'en',
  getGlobalTranslations: () => ({}),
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
vi.mock('../../components/audio/usePlaySfx', () => ({
  usePlaySfx: () => () => {},
}));

afterEach(cleanup);

it.each(['compact', 'detailed'] as const)('can select the last of 140 rounds in the %s log', (mode) => {
  const log = Array.from({ length: 140 }, (_, index): CombatLogEntry[] => [
    { entity: 'Player', path: 'combat.hit', message: `Hit in round ${index + 1}` },
    { entity: 'System', path: 'combat.end', message: 'End', meta: { roundEnd: true } },
  ]).flat();
  render(<CombatLog log={log} mode={mode} />);
  if (mode === 'compact') fireEvent.click(screen.getByTestId('ListAltIcon'));
  fireEvent.click(screen.getByRole('button', { name: 'Jump to...' }));
  const rounds = screen.getAllByRole('menuitem');
  expect(rounds).toHaveLength(140);
  scrollToIndex.mockClear();
  fireEvent.click(rounds[139]);
  expect(scrollToIndex).toHaveBeenCalledWith({ index: 278, align: 'start' });
});

describe('initial artefact contingency log (#9865)', () => {
  it('preserves the initial hit and repeated cascade effects before a turn header', () => {
    const path = 'combat.artefact';
    const contingencyPath = `${path}.damage.buff.Barrier Contingency`;
    const cascadePath = `${contingencyPath}.barrier.buff.Contingency Cascade`;
    const log: CombatLogEntry[] = [
      {
        path,
        entity: 'Player',
        message: 'Artefact activation',
        meta: { techniqueName: 'Artefact' },
      },
      { path: `${path}.damage`, entity: 'Player', message: 'Initial hit' },
      { path: contingencyPath, entity: 'Player', message: 'Barrier Contingency' },
      { path: cascadePath, entity: 'Player', message: 'Contingency Cascade' },
      ...[1, 2].flatMap((hit): CombatLogEntry[] => [
        { path: `${cascadePath}.buff.Frostbite`, entity: 'Enemy', message: `Frostbite ${hit}` },
        {
          path: `${cascadePath}.buff.Frostbite.damage.buff.Vial Fracture`,
          entity: 'Player',
          message: `Vial Fracture ${hit}`,
        },
      ]),
      {
        path: 'combat.turn',
        entity: 'Player',
        message: 'Player turn',
        meta: { turnHeader: true },
      },
    ];
    render(<CombatLog log={log} mode="detailed" />);

    for (const entry of log) {
      expect(screen.queryByText(new RegExp(String(entry.message)))).not.toBeNull();
    }
    fireEvent.click(screen.getByText(/Barrier Contingency/));
    expect(screen.queryByText(/Contingency Cascade/)).toBeNull();
    expect(screen.queryByText(/Vial Fracture/)).toBeNull();
    expect(screen.queryByText(/Initial hit/)).not.toBeNull();
    expect(screen.queryByText(/Player turn/)).not.toBeNull();
    fireEvent.click(screen.getByText(/Barrier Contingency/));
    expect(screen.getAllByText(/Frostbite/)).toHaveLength(2);
    expect(screen.getAllByText(/Vial Fracture/)).toHaveLength(2);
  });
});

describe('round effect log nesting (#9864)', () => {
  it.each(['Player', 'Enemy'] as const)(
    'preserves markers and expands the path to a %s death',
    (entity) => {
      const log: CombatLogEntry[] = [
        {
          path: 'combat.action',
          entity: 'Player',
          message: 'Lethal technique',
          meta: { techniqueName: 'Lethal technique' },
        },
        { path: 'combat.action.buff', entity, message: 'Triggered buff' },
        {
          path: 'combat.action.buff.damage',
          entity,
          message: 'Lethal damage',
          state: {
            player: { hp: entity === 'Player' ? 0 : 100, maxHp: 100, barrier: 0 },
            enemy: { hp: entity === 'Enemy' ? 0 : 100, maxHp: 100, barrier: 0 },
          },
        },
      ];
      render(<CombatLog log={log} mode="detailed" />);
      expect(screen.getAllByText(/💀/).length).toBeGreaterThanOrEqual(3);
      const collapseButton = screen.getByTestId('UnfoldLessIcon').closest('button');
      if (!collapseButton) throw new Error('Missing collapse-all button');
      fireEvent.click(collapseButton);
      expect(screen.queryByText(/Lethal damage/)).toBeNull();
      fireEvent.click(screen.getByRole('button', { name: 'Jump to...' }));
      fireEvent.click(screen.getByRole('menuitem'));
      expect(screen.queryByText(/Lethal technique/)).not.toBeNull();
      expect(screen.queryByText(/Triggered buff/)).not.toBeNull();
      expect(screen.queryByText(/Lethal damage/)).not.toBeNull();
    },
  );

  it.each(['plain', 'turn', 'technique'])('nests every entry type: %s', (kind) => {
    const log: CombatLogEntry[] = [
      {
        path: 'combat.action',
        entity: 'Player',
        message: 'Parent action',
        meta:
          kind === 'turn'
            ? { turnHeader: true }
            : kind === 'technique'
              ? { techniqueName: 'Action' }
              : undefined,
      },
      { path: 'combat.action.effect', entity: 'Player', message: 'Child effect' },
      { path: 'combat.action.effect.trigger', entity: 'Enemy', message: 'Nested trigger' },
      { path: 'combat.action2', entity: 'Enemy', message: 'Independent action' },
    ];
    render(<CombatLog log={log} mode="detailed" />);
    expect(screen.queryByText(/Nested trigger/)).not.toBeNull();
    fireEvent.click(screen.getByText(/Parent action/));
    expect(screen.queryByText(/Child effect/)).toBeNull();
    expect(screen.queryByText(/Nested trigger/)).toBeNull();
    expect(screen.queryByText(/Independent action/)).not.toBeNull();
    fireEvent.click(screen.getByText(/Parent action/));
    expect(screen.queryByText(/Nested trigger/)).not.toBeNull();
  });

  it.each([false, true])('collapses triggered effects with a turn header: %s', (withTurn) => {
    const log: CombatLogEntry[] = [
      ...(withTurn
        ? [
            {
              path: 'combat.round',
              entity: 'Player' as const,
              message: 'Round effects',
              meta: { turnHeader: true },
            },
          ]
        : []),
      { path: 'combat.buff.Wandering Flame', entity: 'Player', message: 'Wandering Flame damage' },
      {
        path: 'combat.buff.Wandering Flame.buff.Frostbite',
        entity: 'Enemy',
        message: 'Frostbite triggered',
      },
      {
        path: 'combat.buff.Wandering Flame.buff.Frostbite.buff.VF',
        entity: 'Player',
        message: 'VF triggered',
      },
      { path: 'combat.buff.Wandering Flame', entity: 'Player', message: 'Second flame hit' },
    ];
    render(<CombatLog log={log} mode="detailed" />);
    expect(screen.queryByText(/VF triggered/)).not.toBeNull();
    fireEvent.click(screen.getByText(/Frostbite triggered/));
    expect(screen.queryByText(/VF triggered/)).toBeNull();
    fireEvent.click(screen.getByText(/Wandering Flame damage/));
    expect(screen.queryByText(/Frostbite triggered/)).toBeNull();
    expect(screen.queryByText(/Second flame hit/)).not.toBeNull();
    fireEvent.click(screen.getByText(/Wandering Flame damage/));
    expect(screen.queryByText(/Frostbite triggered/)).not.toBeNull();
    expect(screen.queryByText(/VF triggered/)).toBeNull();
  });
});

describe('long combat logs', () => {
  it('renders the live compact round without scanning its archived damage rows', () => {
    const log = new ReplayLog();
    const index = registerCombatLog(log);
    log.subscribe((entry, offset) => index.append(entry, offset));
    const view = render(<CombatLog log={log} mode="compact" />);
    const hit: CombatLogEntry = {
      entity: 'Player',
      path: 'strike.hit',
      message: 'Hit',
      effects: { source: 'Strike', damage: 1 },
    };
    const entries: CombatLogEntry[] = [
      { entity: 'Player', path: 'strike', message: 'Strike', meta: { techniqueName: 'Strike' } },
      ...Array<CombatLogEntry>(1500).fill(hit),
      { entity: 'System', path: 'end', message: 'End', meta: { roundEnd: true } },
    ];
    const scan = vi.spyOn(log, 'forEachFields');
    for (const entry of entries) log.appendOrdinary(entry);
    view.rerender(<CombatLog log={log} mode="compact" />);
    expect(screen.getByText(/Strike/)).toBeTruthy();
    expect(scan).not.toHaveBeenCalled();
  });

  it.each(['compact', 'detailed'] as const)(
    'reads only visible messages inside one open %s round',
    (mode) => {
      const entry: CombatLogEntry = {
        entity: 'Player',
        path: 'combat.hit',
        message: 'A visible hit',
      };
      const hidden: CombatLogEntry = {
        ...entry,
        get message(): string {
          throw new Error('Read an offscreen message');
        },
      };
      render(
        <CombatLog
          mode={mode}
          log={[
            ...Array<CombatLogEntry>(32).fill(entry),
            ...Array<CombatLogEntry>(20000).fill(hidden),
          ]}
        />,
      );
      expect(screen.getAllByText(/A visible hit/).length).toBeGreaterThan(0);
    },
  );

  it('keeps completed rounds out of the viewport and updates the live round on append', () => {
    const historical: CombatLogEntry = {
      entity: 'Player',
      path: 'combat.buff',
      get message(): string {
        throw new Error('Materialized an offscreen round');
      },
    };
    const log = Array<CombatLogEntry>(100001).fill(historical);
    log.push(
      { entity: 'System', path: 'combat.end', message: 'Round end', meta: { roundEnd: true } },
      { entity: 'Player', path: 'combat.current', message: 'Current action' },
    );
    const { rerender } = render(<CombatLog log={log} mode="detailed" />);
    expect(screen.getByText(/Current action/)).toBeTruthy();
    log.push({ entity: 'Player', path: 'combat.current.hit', message: 'Next hit' });
    rerender(<CombatLog log={log} mode="detailed" />);
    expect(screen.getByText(/Next hit/)).toBeTruthy();
  });

  it('terminates an unfinished export when the fight is released', async () => {
    const terminate = vi.fn();
    vi.stubGlobal(
      'Worker',
      class {
        postMessage() {}
        terminate = terminate;
      },
    );
    const controller = new AbortController();
    try {
      const log = Array<CombatLogEntry>(1001).fill({
        entity: 'Player',
        path: 'combat',
        message: 'entry',
      });
      const pending = exportCombatLog(log, log.length, controller.signal);
      controller.abort();
      await expect(pending).rejects.toMatchObject({ name: 'AbortError' });
      expect(terminate).toHaveBeenCalledOnce();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('exports every line across chunk boundaries in order', async () => {
    const log = Array.from({ length: 1003 }, (_, i): CombatLogEntry => ({
      entity: 'Player',
      path: 'combat.test',
      message: `entry ${i}`,
    }));
    const create = vi.fn<(blob: Blob) => string>(() => 'blob:combat-export');
    vi.stubGlobal(
      'URL',
      class extends URL {
        static createObjectURL = create;
        static revokeObjectURL = vi.fn();
      },
    );
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    try {
      render(<CombatLog log={log} mode="detailed" />);
      const button = screen.getByTestId('FileDownloadIcon').closest('button');
      if (!button) throw new Error('Missing export button');
      fireEvent.click(button);
      await waitFor(() => expect(click).toHaveBeenCalledOnce());
      const reader = new FileReader();
      const text = new Promise((resolve, reject) => {
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(reader.error);
      });
      reader.readAsText(create.mock.calls[0][0]);
      expect(await text).toBe(log.map((entry) => entry.message).join('\n'));
    } finally {
      click.mockRestore();
      vi.unstubAllGlobals();
    }
  });
});

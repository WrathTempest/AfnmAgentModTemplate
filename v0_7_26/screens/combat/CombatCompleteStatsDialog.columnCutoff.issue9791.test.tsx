// @vitest-environment jsdom
import React, { createElement } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { CombatCompleteStatsDialog } from './CombatCompleteStatsDialog';
import type { CurrentCombatState } from '../../types/combat';
import type { CombatEntity, CombatEffectTracking, PlayerEntity } from '../../types/entity';
import { combatStatistics, type PhysicalStatistic } from '../../types/stat';

vi.mock('../../components/game/GameDialog', () => ({
  GameDialog: ({ children }: { children: React.ReactNode }) =>
    createElement('div', { 'data-testid': 'combat-results' }, children),
}));

vi.mock('../../components/audio/usePlaySfx', () => ({
  usePlaySfx: () => () => {},
}));

vi.mock('../../components/hooks/useMobileLayout', () => ({
  useMobileLayout: () => false,
}));

vi.mock('../../components/game/BuffIcon', () => ({
  BuffIcon: () => null,
}));
vi.mock('../../components/game/ItemComponent', () => ({
  default: () => null,
}));
vi.mock('../../components/game/techniques/TechniqueAvatar', () => ({
  TechniqueAvatar: () => null,
}));
vi.mock('../../components/tooltip/TechniqueTooltip', () => ({
  TechniqueTooltip: () => null,
}));
vi.mock('../../components/tooltip/ItemTooltip', () => ({
  ItemTooltip: () => null,
}));
vi.mock('../../components/tooltip/GameTooltip', () => ({
  GameTooltip: ({ children }: { children: React.ReactNode }) => children,
}));
vi.mock('../../components/tooltip/GameTooltipBox', () => ({
  GameTooltipBox: ({ children }: { children: React.ReactNode }) => children,
}));

const useSelectorMock = vi.fn();
vi.mock('react-redux', () => ({
  useSelector: (selector: unknown) => useSelectorMock(selector),
}));

const zeroStats = (): CombatEntity['stats'] =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatEntity['stats'];

const makeEntity = (effectTracking: Record<string, CombatEffectTracking>): CombatEntity =>
  ({
    entityType: 'Player',
    image: 'img',
    realm: 'mundane',
    realmProgress: 'Early',
    stats: { ...zeroStats(), hp: 100, maxhp: 100 },
    stance: { name: '', techniques: [] },
    stanceRotationIndex: 0,
    stanceRotation: [],
    usedOverrides: [],
    usedPills: [],
    defenseFactor: 1,
    buffs: [],
    artefacts: [],
    messages: [],
    animations: [],
    renderScale: 1,
    effectTracking,
    party: [],
    name: 'Player',
  }) as unknown as CombatEntity;

const makeCombatState = (
  playerTracking: Record<string, CombatEffectTracking>,
): CurrentCombatState =>
  ({
    player: {
      forename: 'Test',
      surname: 'Player',
      stances: [],
      knownTechniques: [],
      physicalStats: {
        eyes: 12,
        meridians: 11,
        dantian: 10,
        muscles: 9,
        digestion: 8,
        flesh: 7,
      } satisfies Record<PhysicalStatistic, number>,
      affinities: {
        blood: 0,
        blossom: 0,
        fist: 0,
        cloud: 0,
        weapon: 0,
        celestial: 0,
        none: 0,
      },
      clothing: undefined,
      mount: undefined,
      artefacts: [],
      talismans: [],
    } as unknown as PlayerEntity,
    playerState: makeEntity(playerTracking),
    enemyState: undefined,
    enemies: [],
    foughtEnemies: [],
    roundNum: 1,
    consumedPills: 0,
    combatState: undefined,
    roundState: undefined,
    combatLog: [],
    loot: [],
    kills: [],
    qi: 0,
    gameFlags: {},
    currentPhase: 0,
    allPhases: [],
    phaseTransitioning: false,
    playerEffectTracking: {},
    enemyEffectTracking: {},
    stanceTracking: {},
    partyStanceTracking: {},
    pillTracking: {},
    autoUseRowTracking: {},
    precalculatedLoot: [],
    lootBurstTriggered: false,
    lootBurstQueue: [],
    playerStanceData: undefined,
    lastEnemyStance: undefined,
    breakthrough: undefined,
  }) as unknown as CurrentCombatState;

const effectWithInterception = (intercepted: number): CombatEffectTracking => ({
  icon: 'icon',
  background: '#fff',
  damage: 1000,
  damageToHealth: 700,
  healing: 0,
  barrier: 0,
  temphp: 0,
  damageTaken: 100,
  intercepted,
  selfDamageToHealth: 0,
});

const makeRect = (left: number, top: number, width: number, height: number): DOMRect => ({
  left,
  top,
  right: left + width,
  bottom: top + height,
  width,
  height,
  x: left,
  y: top,
  toJSON: () => ({}),
});

const findInterceptedColumn = (root: HTMLElement): { title: HTMLElement; column: HTMLElement } => {
  const title = Array.from(root.querySelectorAll('*')).find(
    (el) => el.textContent === 'Damage Intercepted' && el.children.length === 0,
  ) as HTMLElement | undefined;
  if (!title) throw new Error('Damage Intercepted title not rendered');
  const titleRow = title.parentElement;
  if (!titleRow) throw new Error('Title has no parent');
  const column = titleRow.parentElement;
  if (!column) throw new Error('Title row has no parent');
  return { title, column: column as HTMLElement };
};

beforeEach(() => {
  useSelectorMock.mockImplementation((selector: (state: unknown) => unknown) => {
    return selector({
      combat: { combatTitle: undefined },
      breakthrough: { previous: {} },
    });
  });
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('CombatCompleteStatsDialog column cut-off (issue #9791)', () => {
  it('keeps every metric in one vertically scrolling report with wrapping columns', () => {
    const { container } = render(
      <CombatCompleteStatsDialog
        combatState={makeCombatState({ Guard: effectWithInterception(500) })}
        onClose={() => {}}
      />,
    );

    const { title } = findInterceptedColumn(container);
    let scrollHost: HTMLElement | null = title.parentElement;
    while (scrollHost) {
      if (window.getComputedStyle(scrollHost).position === 'absolute') break;
      scrollHost = scrollHost.parentElement;
    }
    expect(scrollHost).not.toBeNull();

    if (!scrollHost) throw new Error('Expected the report scroll host');
    expect(window.getComputedStyle(scrollHost).overflowX).toBe('hidden');
    expect(window.getComputedStyle(scrollHost).overflowY).toBe('auto');
    const metrics = Array.from(scrollHost.querySelectorAll('[role="group"]'));
    expect(metrics.map((metric) => metric.getAttribute('aria-label'))).toEqual([
      'Damage',
      'Barrier',
      'Healing',
      'Temp Health',
      'Damage Taken',
      'Damage Intercepted',
    ]);
    const grid = metrics[0]?.parentElement;
    if (!grid) throw new Error('Expected the metric grid');
    expect(window.getComputedStyle(grid).display).toBe('grid');
    expect(window.getComputedStyle(grid).gridTemplateColumns).toContain('auto-fit');
  });
});

describe('CombatCompleteStatsDialog firmament physical stats', () => {
  it('shows physical stats after the active incursion penalty', () => {
    const breakthrough = {
      previous: {},
      lifeFlourishing: {
        unlockedSpecies: [],
        storedFigments: [],
        activeIncursions: [{ id: 'incursion', spawnedYear: 1, spawnedMonth: 1 }],
      },
    };
    useSelectorMock.mockImplementation((selector: (state: unknown) => unknown) =>
      selector({ combat: { combatTitle: undefined }, breakthrough }),
    );

    const { container } = render(
      <CombatCompleteStatsDialog combatState={makeCombatState({})} onClose={() => {}} />,
    );

    expect(container.textContent).toContain('Eyes: 10');
    expect(container.textContent).toContain('Meridians: 9');
    expect(container.textContent).toContain('Dantian: 8');
    expect(container.textContent).toContain('Muscles: 7');
    expect(container.textContent).toContain('Insight: 6');
    expect(container.textContent).toContain('Flesh: 5');
  });
});

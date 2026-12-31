// @vitest-environment jsdom
import React, { createElement } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { CombatCompleteStatsDialog } from './CombatCompleteStatsDialog';
import type { CurrentCombatState } from '../../types/combat';
import type { CombatEntity, CombatEffectTracking, PlayerEntity } from '../../types/entity';
import { combatStatistics } from '../../types/stat';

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

const makeEntity = (
  effectTracking: Record<string, CombatEffectTracking>,
  hp: number,
  maxhp: number,
): CombatEntity =>
  ({
    entityType: 'Player',
    image: 'img',
    realm: 'lifeFlourishing',
    realmProgress: 'Early',
    stats: { ...zeroStats(), hp, maxhp },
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
  hp: number,
  maxhp: number,
): CurrentCombatState =>
  ({
    player: {
      forename: 'Test',
      surname: 'Player',
      stances: [],
      knownTechniques: [],
      physicalStats: {
        forename: 0,
        surname: 0,
        givenName: 0,
        birthName: 0,
        childhoodName: 0,
        styleName: 0,
        courtesyName: 0,
        nickname: 0,
        epithet: 0,
        sobriquet: 0,
      },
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
    playerState: makeEntity(playerTracking, hp, maxhp),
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

// Returns the bar overlay Typography text under the "Remaining Health" section.
// JSX preserves whitespace in textContent, so we trim before matching.
const findRemainingHealthText = (root: HTMLElement): string | null => {
  const heading = Array.from(root.querySelectorAll('*')).find(
    (el) => (el.textContent ?? '').trim() === 'Remaining Health' && el.children.length === 0,
  ) as HTMLElement | undefined;
  if (!heading) return null;
  let container: HTMLElement | null = heading.parentElement;
  while (container) {
    const candidates = container.querySelectorAll('p, span');
    for (const node of Array.from(candidates)) {
      const text = (node.textContent ?? '').trim();
      if (/\d/.test(text) && text.includes('/')) return text;
    }
    container = container.parentElement;
  }
  return null;
};

describe('CombatCompleteStatsDialog HP compact format (issue #10624)', () => {
  it('renders the Remaining Health value using compact notation for large HP pools', () => {
    // Pre-fix the dialog rendered HP via .toLocaleString, so a 10+ digit pool
    // became e.g. "17,764,781,971 / 3,603,404,051" and overflowed the bar.
    const hp = 17_764_781_971;
    const maxhp = 3_603_404_051;

    const { container } = render(
      <CombatCompleteStatsDialog
        combatState={makeCombatState({}, hp, maxhp)}
        onClose={() => {}}
      />,
    );

    const text = findRemainingHealthText(container);
    expect(text).not.toBeNull();
    expect(text).not.toContain('17,764,781,971');
    expect(text).not.toContain('3,603,404,051');
  });
});

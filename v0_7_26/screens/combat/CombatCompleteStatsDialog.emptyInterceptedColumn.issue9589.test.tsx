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
): CombatEntity =>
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

const effectWithoutInterception = (): CombatEffectTracking => ({
  icon: 'icon',
  background: '#fff',
  damage: 1000,
  damageToHealth: 800,
  healing: 0,
  barrier: 0,
  temphp: 0,
  damageTaken: 200,
  intercepted: 0,
  selfDamageToHealth: 0,
});

const effectWithInterception = (): CombatEffectTracking => ({
  icon: 'icon',
  background: '#fff',
  damage: 1000,
  damageToHealth: 700,
  healing: 0,
  barrier: 0,
  temphp: 0,
  damageTaken: 100,
  intercepted: 200,
  selfDamageToHealth: 0,
});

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

describe('CombatCompleteStatsDialog empty intercepted column (issue #9589)', () => {
  it('does not render the Damage Intercepted column when every tracked effect has zero intercepted', () => {
    const tracking = {
      Strike: effectWithoutInterception(),
      Slash: { ...effectWithoutInterception(), damage: 500 },
    };

    const { container } = render(
      <CombatCompleteStatsDialog
        combatState={makeCombatState(tracking)}
        onClose={() => {}}
      />,
    );

    const text = container.textContent ?? '';
    expect(text).not.toContain('Damage Intercepted');
  });

  it('renders the Damage Intercepted column when at least one tracked effect has non-zero intercepted', () => {
    const tracking = {
      Guard: effectWithInterception(),
    };

    const { container } = render(
      <CombatCompleteStatsDialog
        combatState={makeCombatState(tracking)}
        onClose={() => {}}
      />,
    );

    const text = container.textContent ?? '';
    expect(text).toContain('Damage Intercepted');
  });
});

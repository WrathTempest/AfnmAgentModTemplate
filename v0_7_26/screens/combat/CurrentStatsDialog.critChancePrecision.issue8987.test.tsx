// @vitest-environment jsdom
/**
 * Regression test for issue #8987:
 *   "Excessive crit chance precision"
 *
 * The combat "Current Statistics" dialog showed raw `variables.critchance`
 * interpolated straight into the display string, so accumulated additions
 * from buffs surfaced as IEEE-754 noise in the UI (e.g.
 * `Crit: -12.850000000000001% (Multiplier 265%)`). Every other percentage
 * in the same panel goes through `Math.floor` / `formatNumber`, so the
 * fix mirrors those neighbours and rounds the chance before display.
 *
 * This test exercises the production render path of `CurrentStatsDialog`.
 * `GameDialog` is stubbed to an inline div because MUI's Dialog portals to
 * a node that does not exist in jsdom, and `getVariablesFromEntity` is
 * stubbed to hand back a record whose `critchance` carries the kind of
 * floating-point noise that produced the bug. The assertion is on the
 * rendered text of the Crit row: it must contain the rounded chance and
 * must NOT contain the noisy decimal expansion. Pre-fix the row literally
 * contains `-12.850000000000001%` and the test fails; post-fix it contains
 * `-13%` (from `Math.floor(-12.85)`) and the test passes.
 */
import React, { createElement } from 'react';
import { afterEach, beforeEach, describe, expect, it, onTestFinished, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { CurrentStatsDialog } from './CurrentStatsDialog';
import type { CurrentCombatState } from '../../types/combat';
import type { CombatEntity, PlayerEntity } from '../../types/entity';
import { combatStatistics } from '../../types/stat';
import { readLanguage } from '../../../shared/translations/files';
import { flattenTranslations } from '../../../shared/translations/format';
import { setGlobalLanguage, setGlobalTranslations } from '../../util/translation';
import { VfxContext } from '../../components/contexts/vfx/vfxContext';
import { syntheticZealTalisman } from '../../data/items/talisman/syntheticZealTalisman';
import { getThresholdCombatBuff } from '../../util/getThresholdBuffs';

// Stub GameDialog so the body renders inline instead of through MUI's modal
// portal. The body content (the actual stats rows) is what the assertion
// targets, so an inline <div> is sufficient.
vi.mock('../../components/game/GameDialog', () => ({
  GameDialog: ({ children }: { children: React.ReactNode }) =>
    createElement('div', { 'data-testid': 'current-stats' }, children),
}));

// Stub audio so mounting doesn't reach for the sound system.
vi.mock('../../components/audio/usePlaySfx', () => ({
  usePlaySfx: () => () => {},
}));

// Stub mobile layout detection; without it the dialog asks for layout sizes
// jsdom cannot provide.
vi.mock('../../components/hooks/useMobileLayout', () => ({
  useMobileLayout: () => false,
}));

// Stub BuffIcon and TechniqueAvatar so we don't have to build full buff /
// technique graphs; the dialog uses these only for the Buffs and Technique
// Power sections, which are not what this regression covers.
vi.mock('../../components/game/BuffIcon', () => ({
  BuffIcon: () => null,
}));
vi.mock('../../components/game/techniques/TechniqueAvatar', () => ({
  TechniqueAvatar: () => null,
}));

// getVariablesFromEntity returns a lazily-evaluated scope; the dialog reads
// it via `.asRecord()`. Stub that surface to hand back a fully-controlled
// record so the only behaviour under test is how the dialog formats the
// value it pulls out for `critchance`.
const baseVariables: Record<string, number> = (() => {
  const out: Record<string, number> = {};
  for (const stat of combatStatistics) out[stat] = 0;
  // Defaults that produce readable, non-zero rows for the neighbours the
  // test does not care about. They are intentionally clean so a future
  // regression on those rows fails loudly against this test rather than
  // being absorbed.
  out['hp'] = 478950;
  out['maxhp'] = 478950;
  out['toxicity'] = 433;
  out['maxtoxicity'] = 460;
  out['itemEffectiveness'] = 40;
  out['defense'] = 47320;
  out['dr'] = 9;
  out['protection'] = 60;
  out['barrier'] = 214025;
  out['maxbarrier'] = 267750;
  out['barrierMitigation'] = 23;
  out['vulnerability'] = 0;
  out['healingBoost'] = 13;
  out['power'] = 26602;
  out['artefactpower'] = 24696;
  out['critmultiplier'] = 265;
  // Affinities and boosts for every element the dialog renders.
  out['bloodAffinity'] = 180;
  out['blossomAffinity'] = 180;
  out['fistAffinity'] = 180;
  out['cloudAffinity'] = 180;
  out['weaponAffinity'] = 180;
  out['celestialAffinity'] = 180;
  out['bloodBoost'] = 15;
  out['blossomBoost'] = 15;
  out['fistBoost'] = 15;
  out['cloudBoost'] = 18;
  out['weaponBoost'] = 15;
  out['celestialBoost'] = 15;
  return out;
})();

const setCritChance = (value: number) => {
  const vars = { ...baseVariables, critchance: value };
  vi.mocked(getVariablesFromEntity).mockReturnValue({
    asRecord: () => vars,
    getStatBreakdown: (stat) => ({ base: vars[stat] ?? 0, buffs: [] }),
  } as unknown as ReturnType<typeof getVariablesFromEntity>);
};

vi.mock('../../util/getVariablesFromEntity', () => ({
  getVariablesFromEntity: vi.fn(),
}));
import { getVariablesFromEntity } from '../../util/getVariablesFromEntity';

const makeEntity = (entityType: 'Player' | 'Enemy'): CombatEntity =>
  ({
    entityType,
    image: 'img',
    realm: 'mundane',
    realmProgress: 'Early',
    stats: {
      ...Object.fromEntries(combatStatistics.map((s) => [s, 0])),
      hp: 478950,
      maxhp: 478950,
      barrier: 214025,
      maxbarrier: 267750,
      temphp: 0,
      power: 26601,
      artefactpower: 22050,
    } as unknown as CombatEntity['stats'],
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
    effectTracking: {},
    party: [],
    name: entityType,
  }) as unknown as CombatEntity;

const makeCombatState = (): CurrentCombatState =>
  ({
    player: {
      forename: 'Test',
      surname: 'Player',
      stances: [],
      knownTechniques: [],
    } as unknown as PlayerEntity,
    playerState: makeEntity('Player'),
    enemyState: makeEntity('Enemy'),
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
  // Default to the noisy value the bug report captured. Tests override as
  // needed; this default keeps every individual test focused on the
  // expected rounding.
  setCritChance(-12.850000000000001);
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('CurrentStatsDialog crit chance precision (issue #8987)', () => {
  it('does not render the floating-point noise from accumulated crit chance additions', () => {
    const { container } = render(
      <CurrentStatsDialog combatState={makeCombatState()} onClose={() => {}} />,
    );

    // Grab the full text the dialog rendered. The Crit row sits somewhere
    // inside the stubbed dialog div, alongside the neighbouring stats. If
    // the bug is present the literal string "-12.850000000000001" appears
    // somewhere in here; if it is fixed, it does not.
    const text = container.textContent ?? '';

    expect(text).not.toContain('850000000000001');
    // The exact value the player saw: a clean integer with a sign. Both
    // `Math.floor(-12.85)` and `Math.round(-12.85)` give -13, which is
    // what we want on screen regardless of which rounding strategy the
    // fix uses.
    expect(text).toMatch(/Crit:.*-13%/);
  });

  it('includes the converted excess chance in the effective multiplier', () => {
    setCritChance(150);
    const { container } = render(
      <CurrentStatsDialog combatState={makeCombatState()} onClose={() => {}} />,
    );
    expect(container.textContent).toContain('Effective Multiplier 340%');
  });

  it('rounds a small positive crit chance with accumulated additions to a clean integer', () => {
    setCritChance(14.2387473656251);

    const { container } = render(
      <CurrentStatsDialog combatState={makeCombatState()} onClose={() => {}} />,
    );

    const text = container.textContent ?? '';

    expect(text).not.toContain('2387473656251');
    expect(text).toMatch(/Crit:.*14%/);
  });
});

it('shows the sum of direct power buffs even when Weakness lowers combat power below base', async () => {
  const actual = await vi.importActual<typeof import('../../util/getVariablesFromEntity')>(
    '../../util/getVariablesFromEntity',
  );
  vi.mocked(getVariablesFromEntity).mockImplementation(actual.getVariablesFromEntity);
  const state = makeCombatState();
  const player = state.playerState!;
  player.stats.power = 200;
  player.buffs.push(
    {
      name: 'Bonus',
      icon: '',
      stacks: 3,
      canStack: true,
      stats: { power: { stat: 'power', value: 0.05, scaling: 'stacks' } },
    },
    {
      name: 'Penalty',
      icon: '',
      stacks: 1,
      canStack: true,
      stats: { weakness: { stat: undefined, value: 50 } },
    },
  );
  const { getByText } = render(<CurrentStatsDialog combatState={state} onClose={() => {}} />);
  const label = getByText('Buff Power:', { ignore: '[aria-hidden="true"] *' });
  expect(label.parentElement?.textContent).toBe('Buff Power:30');
});

it.each([
  { barrier: 117, fleshFirst: true, flesh: 19, resistance: 33.66, reduction: 49 },
  { barrier: 117, fleshFirst: false, flesh: 19, resistance: 33.66, reduction: 49 },
  { barrier: 50, fleshFirst: true, flesh: 10, resistance: 26.29, reduction: 44 },
])(
  'shows independent barrier resistance sources at $barrier% barrier (flesh first: $fleshFirst) (#16446)',
  async ({ barrier, fleshFirst, flesh, resistance, reduction }) => {
    const actual = await vi.importActual<typeof import('../../util/getVariablesFromEntity')>(
      '../../util/getVariablesFromEntity',
    );
    vi.mocked(getVariablesFromEntity).mockImplementation(actual.getVariablesFromEntity);
    const state = makeCombatState();
    const player = state.playerState!;
    Object.assign(player.stats, { barrier, maxbarrier: 100, barrierDR: 9, barrierMitigation: 35 });
    const boundless = getThresholdCombatBuff('flesh', 'major', 0, 'Boundless Flesh').buff;
    const zeal = syntheticZealTalisman.buffs[0].buff;
    player.buffs = fleshFirst ? [boundless, zeal] : [zeal, boundless];

    const { getAllByRole } = render(
      <VfxContext.Provider
        value={{
          quality: 'off',
          accessibilityMode: true,
          setQuality: () => {},
          setAccessibilityMode: () => {},
        }}
      >
        <CurrentStatsDialog combatState={state} onClose={() => {}} />
      </VfxContext.Provider>,
    );
    const tooltip = getAllByRole('tooltip').find((el) =>
      el.textContent?.startsWith('Your current barrier'),
    )?.textContent;
    expect(tooltip).toContain('Barrier Resistance: Base: 9%');
    expect(tooltip).toContain(`Barrier Resistance: Boundless Flesh: +${flesh}%`);
    expect(tooltip).toContain('Barrier Resistance: Synthetic Zeal: +10%');
    expect(tooltip).toContain(`Barrier Resistance: ${resistance}%`);
    expect(tooltip).toContain(`Effective reduction: ${reduction}%`);
    expect(tooltip).toContain('Multiple sources multiply together.');
  },
);

it.each([
  {
    language: 'zh-CN',
    damage: '承受伤害 (气血)',
    armour: '护甲',
    resistance: '伤害抗性',
    protection: '防护 (收益递减)',
  },
  {
    language: 'zh-TW',
    damage: '承受傷害 (氣血)',
    armour: '護甲',
    resistance: '傷害抗性',
    protection: '防護 (收益遞減)',
  },
])(
  'shows signed changes to health damage in $language',
  async ({ language, damage, armour, resistance, protection }) => {
    const actual = await vi.importActual<
      typeof import('../../util/getVariablesFromEntity')
    >('../../util/getVariablesFromEntity');
    vi.mocked(getVariablesFromEntity).mockImplementation(
      actual.getVariablesFromEntity,
    );
    setGlobalTranslations(
      flattenTranslations(readLanguage(`src/translations/${language}.json`)),
    );
    setGlobalLanguage(language);
    onTestFinished(() => {
      setGlobalTranslations({});
      setGlobalLanguage('en');
    });

    for (const [defense, dr, prot, total, armourChange] of [
      [-27750, 0, 0, '+300%', '+300%'],
      [0, 0, 0, '0%', '0%'],
      [0, 20, 0, '-20%', '0%'],
      [13875, 20, 100, '-82%', '-70%'],
    ] as const) {
      const state = makeCombatState();
      Object.assign(state.playerState!.stats, {
        defense,
        dr,
        protection: prot,
      });
      const { getAllByRole, unmount } = render(
        <VfxContext.Provider
          value={{
            quality: 'off',
            accessibilityMode: true,
            setQuality: () => {},
            setAccessibilityMode: () => {},
          }}
        >
          <CurrentStatsDialog combatState={state} onClose={() => {}} />
        </VfxContext.Provider>,
      );
      const lines = getAllByRole('tooltip').find((el) =>
        el.textContent?.startsWith(damage),
      )?.textContent;
      expect(lines).toContain(`${damage}: ${total}${armour}: ${armourChange}`);
      if (dr) {
        expect(lines).toContain(`${resistance}: -20%`);
        expect(lines).toContain('相乘');
      }
      if (prot) expect(lines).toContain(`${protection}: -28%`);
      unmount();
    }
  },
);

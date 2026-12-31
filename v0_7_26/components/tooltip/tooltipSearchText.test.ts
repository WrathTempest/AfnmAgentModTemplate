import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { rootReducer } from '../../store';
import { extractTooltipText } from './tooltipSearchText';
import { TechniqueTooltip } from './TechniqueTooltip';
import { advancingFist } from '../../data/techniques/fist/1/advancingFist';
import { techniqueMap } from '../../data/techniques/techniques';
import type { Technique } from '../../types/technique';
import type { CombatEntity } from '../../types/entity';
import type { CombatStatsMap } from '../../types/stat';
import { combatStatistics } from '../../types/stat';

const testStore = configureStore({ reducer: rootReducer });

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const makeEntity = (): CombatEntity =>
  ({
    entityType: 'Player',
    name: 'Test Player',
    image: '',
    realm: 'coreFormation',
    realmProgress: 'Late',
    stats: {
      ...zeroStats(),
      hp: 1000,
      maxhp: 1000,
      maxtoxicity: 100,
      power: 100,
      critmultiplier: 150,
    },
    stance: { name: 'test', techniques: [] },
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
  }) as unknown as CombatEntity;

const searchTextFor = (technique = advancingFist): string => {
  const entity = makeEntity();
  return extractTooltipText(
    createElement(Provider, {
      store: testStore,
      children: createElement(TechniqueTooltip, { technique, entity, opponent: undefined }),
    }),
  );
};

describe('extractTooltipText', () => {
  it('returns the text the player reads on the tooltip', () => {
    const text = searchTextFor();

    // Header: the technique's own name and its element.
    expect(text).toContain('Advancing Fist');
    expect(text).toContain('Fist');
    // Effect line, produced by getTechniqueTooltipString.
    expect(text.toLowerCase()).toContain('damage');
    // Footer line built from techniquePriorities.
    expect(text.toLowerCase()).toContain('technique');
  });

  it('strips markup, styles and attributes rather than leaking them into the corpus', () => {
    const text = searchTextFor();

    expect(text).not.toContain('<');
    expect(text).not.toContain('>');
    // Emotion class names and the icon's asset path are internals; the old
    // JSON-walk search matched on things like these.
    expect(text).not.toMatch(/css-[a-z0-9]/i);
    expect(text).not.toContain('.webp');
    expect(text).not.toContain('MuiTypography');
  });

  it('includes the text of auxiliary buff boxes the tooltip pulls in', () => {
    // Find a technique that costs a buff: the cost buff gets its own aux box,
    // which only renders inline because extraction supplies INLINE_TOOLTIP_CONTEXT.
    const withCost = Object.values(techniqueMap).find(
      (technique) => (technique.costs?.length ?? 0) > 0,
    );
    expect(withCost).toBeDefined();

    const text = searchTextFor(withCost!);
    const costBuffName = withCost!.costs![0].buff.name;

    expect(text).toContain(costBuffName);
  });

  it('closes up the coloured spans so a phrase reads as the player sees it', () => {
    // `<name>Flow</name>.` renders as one visual sentence, so the corpus must
    // read "of Flow." and not "of Flow ." or a search for the sentence fails.
    const text = searchTextFor();

    expect(text).not.toMatch(/\s[.,;:%)]/);
    expect(text).toContain('stack of Flow.');
  });

  it('renders the rolled mastery lines, and drops them when they are stripped', () => {
    // Masteries are rolled per known technique, so build one the way
    // techniqueFromKnown would attach it.
    const withMastery: Technique = {
      ...advancingFist,
      mastery: [{ kind: 'power', percentage: 12, rarity: 'empowered' }],
    };

    const full = searchTextFor(withMastery);
    // 'Ignore masteries' in TechniqueList searches this stripped variant, so a
    // mastery-only term stops matching the technique.
    const stripped = searchTextFor({ ...withMastery, mastery: undefined });

    expect(full).toContain('Mastery');
    expect(full).toContain('12');
    expect(stripped).not.toContain('Mastery');
    expect(stripped).not.toContain('12');
  });

  it('collapses whitespace so multi-word searches match across element boundaries', () => {
    const text = searchTextFor();

    expect(text).not.toMatch(/\s{2}/);
    expect(text).not.toMatch(/^\s|\s$/);
  });
});

// @vitest-environment jsdom
// Regression for issue #9971.
import React, { createElement } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { rootReducer } from '../../store';
import {
  createNewFigment,
  setAssignedTier,
  unlockEssenceTier,
} from '../../store/slices/breakthroughSlice';
import { updatePlayerState } from '../../store/slices/playerSlice';
import { lifeformMap } from '../../data/life/forms/forms';
import { createLifeformBaseStats } from '../../util/createLifeformBaseStats';
import { createLifeformCombatEntity } from '../../util/createLifeformCombatEntity';
import { getLifeformRealmProgressForSpecies } from '../../util/lifeformRealm';
import { EssenceManagerDialog } from './EssenceManagerDialog';
import { SpeciesDetailsDialog } from './SpeciesDetailsDialog';
import { FigmentDetailsDialog } from './FigmentDetailsDialog';
import type { PlayerState } from '../../types/reduxState';
import type { CombatEntity } from '../../types/entity';
import type { Technique } from '../../types/technique';
import { getTechniqueTooltipString } from '../../util/getTechniqueTooltipString';
import '../../mod/registerModComponents';
import { PlayerEntitiesProvider } from '../../components/contexts/playerEntities/PlayerEntitiesContext';

vi.mock('../../components/audio/usePlaySfx', () => ({
  usePlaySfx: () => () => {},
}));

interface CapturedEntity {
  entityType: string | undefined;
  power: number | undefined;
  image: string | undefined;
}

const capturedEntities: CapturedEntity[] = [];
const capturedTechniques: { technique: Technique; entity: CombatEntity }[] = [];

const captureEntity = (entity: { entityType?: string; stats?: { power?: number }; image?: string }) => {
  capturedEntities.push({
    entityType: entity?.entityType,
    power: entity?.stats?.power,
    image: entity?.image,
  });
};

vi.mock('../../components/tooltip/TechniqueTooltip', () => ({
  TechniqueTooltip: (props: { technique: Technique; entity: CombatEntity }) => {
    captureEntity(props.entity);
    capturedTechniques.push({ technique: props.technique, entity: props.entity });
    return null;
  },
}));

vi.mock('../../components/tooltip/BuffTooltip', () => ({
  BuffTooltip: (props: { entity: Parameters<typeof captureEntity>[0] }) => {
    captureEntity(props.entity);
    return null;
  },
}));

// GameTooltip only invokes its provider on hover; force it to run inline.
vi.mock('../../components/tooltip/GameTooltip', () => ({
  GameTooltip: (props: { provider: () => React.ReactNode; children: React.ReactNode }) => (
    <>
      <>{props.provider()}</>
      {props.children}
    </>
  ),
}));

const FIGMENT_PRIMARY = 'Inkubi';
const FIGMENT_SECONDARY = 'Specgui';
const ESSENCE_FOR_ASSIGN = 'Growth Essence';

const makeStore = (muscles: number) => {
  const store = configureStore({
    reducer: rootReducer,
    middleware: (gdm) => gdm({ serializableCheck: false, immutableCheck: false }),
  });
  const playerState = store.getState().player;
  const debuffedPlayer: PlayerState = {
    ...playerState,
    player: {
      ...playerState.player,
      realm: 'lifeFlourishing',
      realmProgress: 'Early',
      physicalStats: {
        flesh: 10,
        digestion: 10,
        muscles,
        dantian: 10,
        meridians: 10,
        eyes: 10,
      },
    },
  };
  store.dispatch(updatePlayerState(debuffedPlayer));
  store.dispatch(createNewFigment({ primary: FIGMENT_PRIMARY, secondary: FIGMENT_SECONDARY }));
  store.dispatch(unlockEssenceTier(ESSENCE_FOR_ASSIGN));
  const figmentId = store.getState().breakthrough.lifeFlourishing!.evokedFigmentId!;
  store.dispatch(setAssignedTier({ figmentId, essence: ESSENCE_FOR_ASSIGN, tier: 1 }));
  return store;
};

const figmentIdOf = (store: ReturnType<typeof makeStore>): string =>
  store.getState().breakthrough.lifeFlourishing!.evokedFigmentId!;

const renderWithStore = (
  ui: React.ReactElement,
  store: ReturnType<typeof makeStore>,
) =>
  render(
    createElement(
      Provider as unknown as React.ComponentType<{ store: unknown; children?: React.ReactNode }>,
      { store },
      createElement(PlayerEntitiesProvider, null, ui),
    ),
  );

const expectedLifeformPower = (musclesForComparison: number): number => {
  const primary = lifeformMap[FIGMENT_PRIMARY];
  const realm = 'lifeFlourishing';
  const realmProgress = getLifeformRealmProgressForSpecies(FIGMENT_PRIMARY, FIGMENT_SECONDARY);
  const baseStats = createLifeformBaseStats(realm);
  const entity = createLifeformCombatEntity(
    primary,
    baseStats,
    realm,
    realmProgress,
    [FIGMENT_PRIMARY],
    { [ESSENCE_FOR_ASSIGN]: 1 },
  );
  // Sanity: a debuffed player's power differs from the lifeform power.
  const playerPower = Math.floor(musclesForComparison * 100 * 18.5);
  expect(entity.stats.power).not.toBe(playerPower);
  return entity.stats.power;
};

afterEach(() => {
  cleanup();
  capturedEntities.length = 0;
  capturedTechniques.length = 0;
});

describe('lifeform tooltips derive entity from the figment (issue #9971)', () => {
  it('EssenceManagerDialog passes a Lifeform entity, not a Player entity, when player muscles are debuffed', () => {
    const store = makeStore(1);

    renderWithStore(
      createElement(EssenceManagerDialog, {
        figmentId: figmentIdOf(store),
        assignedTiers: { [ESSENCE_FOR_ASSIGN]: 1 },
        onClose: () => {},
      }),
      store,
    );

    expect(capturedEntities.length).toBeGreaterThan(0);
    const entityTypes = new Set(capturedEntities.map((e) => e.entityType));
    expect(entityTypes.has('Lifeform')).toBe(true);
    expect(entityTypes.has('Player')).toBe(false);
  });

  it('EssenceManagerDialog tooltip power stays stable as player muscles swing', () => {
    const baselinePower = expectedLifeformPower(50);

    const storeLow = makeStore(1);
    renderWithStore(
      createElement(EssenceManagerDialog, {
        figmentId: figmentIdOf(storeLow),
        assignedTiers: { [ESSENCE_FOR_ASSIGN]: 1 },
        onClose: () => {},
      }),
      storeLow,
    );
    const lowMusclePowers = capturedEntities
      .filter((e) => e.power !== undefined)
      .map((e) => e.power!);
    capturedEntities.length = 0;

    const storeHigh = makeStore(50);
    renderWithStore(
      createElement(EssenceManagerDialog, {
        figmentId: figmentIdOf(storeHigh),
        assignedTiers: { [ESSENCE_FOR_ASSIGN]: 1 },
        onClose: () => {},
      }),
      storeHigh,
    );
    const highMusclePowers = capturedEntities
      .filter((e) => e.power !== undefined)
      .map((e) => e.power!);

    expect(lowMusclePowers.length).toBeGreaterThan(0);
    expect(highMusclePowers.length).toBeGreaterThan(0);
    for (const power of lowMusclePowers) {
      expect(power).toBe(baselinePower);
    }
    for (const power of highMusclePowers) {
      expect(power).toBe(baselinePower);
    }
  });

  it('SpeciesDetailsDialog passes a Lifeform entity, not a Player entity, when player muscles are debuffed', () => {
    const store = makeStore(1);
    const species = lifeformMap[FIGMENT_PRIMARY];

    renderWithStore(
      createElement(SpeciesDetailsDialog, {
        species,
        isUnlocked: true,
        open: true,
        onClose: () => {},
        isPrimary: true,
      }),
      store,
    );

    expect(capturedEntities.length).toBeGreaterThan(0);
    const entityTypes = new Set(capturedEntities.map((e) => e.entityType));
    expect(entityTypes.has('Lifeform')).toBe(true);
    expect(entityTypes.has('Player')).toBe(false);
  });

  it('SpeciesDetailsDialog shows technique values for the species inner-world combat realm', () => {
    const store = makeStore(50);
    const species = lifeformMap['Zhaobode'];
    const technique = species.techniques.find((candidate) =>
      candidate.effects.some(
        (effect) => effect.kind === 'damage' && effect.amount.stat === 'power',
      ),
    );
    if (!technique) throw new Error('Expected Zhaobode to have a power-scaled damage technique.');

    renderWithStore(
      createElement(SpeciesDetailsDialog, {
        species,
        isUnlocked: true,
        open: true,
        onClose: () => {},
      }),
      store,
    );

    const displayed = capturedTechniques.find((entry) => entry.technique.name === technique.name);
    if (!displayed) throw new Error(`Expected ${technique.name} to render in the species dialog.`);

    const expectedCombatEntity = createLifeformCombatEntity(
      species,
      createLifeformBaseStats('lifeFlourishing'),
      'lifeFlourishing',
      'Middle',
      [species.species],
    );
    expect(
      getTechniqueTooltipString(displayed.technique, { entity: displayed.entity }),
    ).toBe(getTechniqueTooltipString(technique, { entity: expectedCombatEntity }));
  });

  it('FigmentDetailsDialog passes a Lifeform entity, not a Player entity, when player muscles are debuffed', () => {
    const store = makeStore(1);
    const figmentId = figmentIdOf(store);
    const figment = store.getState().breakthrough.lifeFlourishing!.storedFigments.find(
      (f) => f.id === figmentId,
    )!;

    renderWithStore(
      createElement(FigmentDetailsDialog, {
        figment,
        isManifested: true,
        open: true,
        onClose: () => {},
      }),
      store,
    );

    expect(capturedEntities.length).toBeGreaterThan(0);
    const entityTypes = new Set(capturedEntities.map((e) => e.entityType));
    expect(entityTypes.has('Lifeform')).toBe(true);
    expect(entityTypes.has('Player')).toBe(false);
  });
});

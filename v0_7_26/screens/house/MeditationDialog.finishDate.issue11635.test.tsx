// @vitest-environment jsdom
// Regression test for issue #11635: assert the projected meditation finish
// year/month are rendered alongside the day count, mirroring the crafting UI.
import React, { createElement } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { rootReducer, type RootState } from '../../store';
import MeditationDialog from './MeditationDialog';
import { baseStatNumber } from '../../types/stat';
import { PlayerEntitiesProvider } from '../../components/contexts/playerEntities/PlayerEntitiesContext';

vi.mock('../../components/game/GameDialog', () => ({
  GameDialog: ({ children }: { children: React.ReactNode }) =>
    createElement('div', { 'data-testid': 'game-dialog' }, children),
}));

vi.mock('../../components/mui/GameButton', () => ({
  GameButton: ({ children, onClick }: { children: React.ReactNode; onClick?: () => void }) =>
    createElement('button', { onClick, type: 'button' }, children),
}));

vi.mock('../../components/game/BuffIcon', () => ({
  BuffIcon: () => null,
}));

vi.mock('../../components/audio/usePlaySfx', () => ({
  usePlaySfx: () => () => {},
}));

vi.mock('../../components/tooltip/tooltipUtils', async () => {
  const React = await import('react');
  // Mirror the production behaviour enough that test assertions can read the
  // user-visible text. The real parseTooltipLine builds spans from each tag;
  // here we just strip the known colour/numeric tags so textContent reflects
  // what the player actually sees.
  const stripTags = (s: string): React.ReactNode => {
    const cleaned = s.replace(/<\/?(?:gold|red|good|bad|num|name|info|shard)>/g, '');
    return React.createElement(React.Fragment, null, cleaned);
  };
  return { parseTooltipLine: stripTags };
});

vi.mock('../../util/createPlayerCombatEntity', () => ({
  createPlayerCombatEntity: () => ({ buffs: [] }),
 createPlayerCombatTooltipEntity: () => ({ buffs: [] })}));

vi.mock('./getMeditationAnimDuration', () => ({
  getMeditationAnimDuration: () => 0,
}));

vi.mock('../../data/items/trophies/empoweredMeditator', () => ({
  empoweredMeditator: { name: 'Empowered Meditator Trophy' },
}));

vi.mock('../../data/house/rooms', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../data/house/rooms')>();
  return {
    ...actual,
    roomMap: {},
  };
});

vi.mock('../../assets/house/purityOfForm.png', () => ({
  default: 'purity-of-form.png',
}));

afterEach(() => {
  cleanup();
});

const makeStore = (): ReturnType<typeof makeStoreFn> => makeStoreFn();

const makeStoreFn = () =>
  configureStore({
    reducer: rootReducer,
    preloadedState: {
      calendar: { year: 1066, month: 1, day: 1, events: [], resetFlags: [] },
      player: {
        player: {
          realm: 'bodyForging',
          realmProgress: 'Late',
          qi: 0,
          hp: 100,
          sex: 'male',
          forename: 'Tester',
          surname: '',
          physicalStats: {
            flesh: baseStatNumber,
            digestion: baseStatNumber,
            muscles: baseStatNumber,
            dantian: baseStatNumber,
            meridians: baseStatNumber,
            eyes: baseStatNumber,
          },
          socialStats: {
            charisma: baseStatNumber,
            lifespan: 90,
            age: 18,
            battlesense: 0,
            craftskill: 0,
            artefactslots: 1,
            talismanslots: 1,
            condenseEfficiency: 0,
            pillsPerRound: 1,
            pillReplication: 0,
          },
          affinities: {
            weapon: 0,
            blood: 0,
            celestial: 0,
            cloud: 0,
            blossom: 0,
            none: 0,
            fist: 0,
          },
          autoUseEnabled: true,
          craftingAutoUseEnabled: true,
          reputation: {},
          stances: [],
          clothing: undefined,
          talismans: [],
          artefacts: [],
          cauldron: undefined,
          flame: undefined,
          craftingLoadout: [],
          craftingTechniques: [{ technique: 'Wait' }],
          mount: undefined,
          knownTechniques: [],
          background: [],
          monthBuffs: [],
          imageIndex: 0,
          destiny: [],
        },
      },
      inventory: { money: 100_000, items: [], storage: [] },
      breakthrough: {},
    } as unknown as RootState,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ serializableCheck: false, immutableCheck: false }),
  });

const renderDialog = (
  store: ReturnType<typeof makeStoreFn>,
  meditateDays: number,
) => {
  const houseBuilding = {
    kind: 'house',
    houseDef: {
      name: 'Deep Chasm Sanctuary',
      description: '',
      background: '',
      screenEffect: 'chromatic',
      transportSeal: undefined,
      qiDensity: 1000,
      fixedRooms: [],
      freeRooms: '5',
    },
    unlockCondition: '',
  } as unknown as Parameters<typeof MeditationDialog>[0]['houseBuilding'];

  const houseState = {
    kind: 'house',
    houseData: { rooms: [], densityFormation: undefined },
  } as unknown as Parameters<typeof MeditationDialog>[0]['houseState'];

  return render(
    createElement(
      Provider as unknown as React.ComponentType<{ store: unknown; children?: React.ReactNode }>,
      { store },
      createElement(PlayerEntitiesProvider, null, createElement(MeditationDialog, {
        showMeditate: true,
        setShowMeditate: () => {},
        meditateDays,
        setMeditateDays: () => {},
        qiPerDay: 100,
        costPerDay: 0,
        setMeditationAnimation: () => {},
        houseBuilding,
        houseState,
      })),
    ),
  );
};

describe('MeditationDialog finish date (issue #11635)', () => {
  it('renders the projected finish year and month when meditateDays rolls over a month', () => {
    const store = makeStore();
    const { container } = renderDialog(store, 30);

    expect(container.textContent).toContain('Year 1066 Month 2');
  });

  it('renders the projected finish year across a year rollover', () => {
    const store = makeStore();
    const { container } = renderDialog(store, 360);

    expect(container.textContent).toContain('Year 1067 Month 1');
  });
});
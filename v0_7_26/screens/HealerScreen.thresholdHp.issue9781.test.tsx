// @vitest-environment jsdom
// Regression test for issue #9781: the healer Recuperate buttons used
// strict equality against maxhp, so any HP above the threshold slipped
// through. Now they use >= and disable correctly for at-max and overheal.
import React, { createElement } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { rootReducer } from '../store';
import { HealerScreen } from './HealerScreen';
import '../mod/registerModComponents';
import { TooltipSystemContext } from '../components/tooltip/TooltipSystemContext';
import { baseStatNumber } from '../types/stat';
import { PlayerEntitiesProvider } from '../components/contexts/playerEntities/PlayerEntitiesContext';
import { formatNumber } from '../util/formatNumber';

vi.mock('../components/audio/usePlaySfx', () => ({
  usePlaySfx: () => () => {},
}));
vi.mock('../components/hooks/useDiscordPresence', () => ({
  useDiscordPresence: () => {},
}));
vi.mock('../components/mui/BackgroundImage', () => ({
  default: () => null,
}));
vi.mock('../components/game/PlayerComponent', () => ({
  default: () => null,
}));

const makeBasePlayer = (overrides: Record<string, unknown> = {}) => ({
  imageIndex: 0,
  destiny: [],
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
  ...overrides,
});

const makeStore = () =>
  configureStore({
    reducer: rootReducer,
    middleware: (gdm) => gdm({ serializableCheck: false, immutableCheck: false }),
  });

const renderHealer = (store: ReturnType<typeof makeStore>) => {
  const mainHost = document.createElement('div');
  const auxHost = document.createElement('div');
  document.body.appendChild(mainHost);
  document.body.appendChild(auxHost);
  const tooltipSystem = {
    getSlotRefs: () => ({
      main: { current: mainHost } as React.RefObject<HTMLDivElement | null>,
      aux: { current: auxHost } as React.RefObject<HTMLDivElement | null>,
    }),
    isLocked: false,
    activeTooltipIds: new Set<string>(),
    onTooltipActive: () => {},
    onTooltipInactive: () => {},
  } as unknown as React.ContextType<typeof TooltipSystemContext>;

  return render(
    createElement(
      Provider as unknown as React.ComponentType<{ store: unknown; children?: React.ReactNode }>,
      { store },
      createElement(PlayerEntitiesProvider, null, createElement(
        TooltipSystemContext.Provider,
        { value: tooltipSystem },
        createElement(HealerScreen),
      )),
    ),
  );
};

// The HealerScreen portals its dialog content via the TooltipSystem, so
// the buttons live on document.body, not in the testing-library container.
const findRecuperateButton = (which: 'natural' | 'pill'): HTMLButtonElement | null => {
  const buttons = Array.from(document.querySelectorAll('button')).filter(
    (b) => (b.textContent ?? '').trim() === 'Recuperate',
  );
  const index = which === 'natural' ? buttons.length - 1 : 0;
  return (buttons[index] ?? null) as HTMLButtonElement | null;
};

const setHp = (store: ReturnType<typeof makeStore>, hp: number) => {
  const state = store.getState();
  store.dispatch({
    type: 'player/updatePlayer',
    payload: { ...state.player.player, hp },
  });
};

afterEach(() => {
  cleanup();
});

describe('HealerScreen Recuperate threshold (issue #9781)', () => {
  it('disables the natural healing button at full HP', () => {
    const store = makeStore();
    const maxHp = store.getState().player.player.hp ?? 100;
    setHp(store, maxHp);

    renderHealer(store);
    expect(findRecuperateButton('natural')?.disabled).toBe(true);
  });

  it('enables the natural healing button when the player is injured', () => {
    const store = makeStore();
    const maxHp = store.getState().player.player.hp ?? 100;
    setHp(store, Math.max(1, Math.floor(maxHp / 2)));

    renderHealer(store);
    expect(findRecuperateButton('natural')?.disabled).toBe(false);
  });

  it('disables the pill-assisted button at full HP', () => {
    const store = makeStore();
    const maxHp = store.getState().player.player.hp ?? 100;
    setHp(store, maxHp);

    renderHealer(store);
    expect(findRecuperateButton('pill')?.disabled).toBe(true);
  });

  it('disables the natural healing button when overhealed above max HP', () => {
    const store = makeStore();
    const maxHp = store.getState().player.player.hp ?? 100;
    setHp(store, maxHp + 1);

    renderHealer(store);
    expect(findRecuperateButton('natural')?.disabled).toBe(true);
  });

  it('formats large health values in the healing result', () => {
    const store = makeStore();
    const before = 3_872_480_494;
    const player = store.getState().player.player;
    store.dispatch({
      type: 'player/updatePlayer',
      payload: {
        ...player,
        realm: 'coreFormation',
        physicalStats: { ...player.physicalStats, flesh: 100_000 },
        hp: before,
      },
    });

    renderHealer(store);
    const button = findRecuperateButton('natural');
    expect(button?.disabled).toBe(false);
    if (!button) return;

    fireEvent.click(button);

    const result = document.querySelector('[aria-label="Healed to full health"]');
    expect(result?.textContent).toContain(formatNumber(before));
    expect(result?.textContent).not.toContain(String(before));
  });
});

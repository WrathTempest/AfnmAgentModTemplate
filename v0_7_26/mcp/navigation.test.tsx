// @vitest-environment jsdom
import '../mod/registerModComponents';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { configureStore } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';
import { z } from 'zod';
import { rootReducer } from '../store';
import { SectButton } from '../screens/LocationScreen';
import { GameDialog } from '../components/game/GameDialog';
import { GameButton } from '../components/mui/GameButton';
import { PhysicalStatPickerButton } from '../components/game/PhysicalStatPickerButton';
import { PlayerEntitiesProvider } from '../components/contexts/playerEntities/PlayerEntitiesContext';
import { MeridianOpeningSlots } from '../screens/cultivation/meridianOpening/MeridianOpeningSlots';
import { gameFlowQuerySchema } from '../../shared/gameMcp';
import { listGameFlows } from './gameFlows';
import { listGameActions, performGameAction } from './gameActions';

vi.mock('../components/audio/usePlaySfx', () => ({ usePlaySfx: () => () => {} }));
vi.mock('../components/hooks/keybinding/useKeybinding', () => ({ useKeybinding: () => {} }));
vi.mock('../screens/cultivation/useCultivationAudio', () => ({ useCultivationAudio: () => ({}) }));

beforeEach(() => {
  Object.defineProperty(HTMLElement.prototype, 'checkVisibility', {
    configurable: true,
    value: () => true,
  });
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const actions = () =>
  z
    .array(z.object({ id: z.string(), label: z.string() }))
    .parse(JSON.parse(listGameActions().text).actions);

it('exposes the building callback and keeps Close alongside dialog actions', () => {
  const store = configureStore({ reducer: rootReducer });
  const enter = vi.fn();
  const close = vi.fn();
  const now = vi.spyOn(Date, 'now').mockReturnValue(100000);
  const building = (
    <SectButton
      image="test"
      name="Furnace Pagoda"
      rngSeed="test"
      onClick={enter}
      disabled={false}
      position={{ x: 0.5, y: 0.5 }}
    />
  );
  const view = render(<Provider store={store}>{building}</Provider>);
  expect(actions().map((a) => a.label)).toEqual(['Furnace Pagoda']);
  performGameAction(actions()[0].id);
  expect(enter).toHaveBeenCalledOnce();
  now.mockReturnValue(101000);
  view.rerender(
    <Provider store={store}>
      {building}
      <GameDialog id="recipes" onClose={close}>
        <GameButton onClick={() => {}}>Craft</GameButton>
      </GameDialog>
    </Provider>,
  );
  expect(
    actions()
      .map((a) => a.label)
      .sort(),
  ).toEqual(['Close', 'Craft']);
  performGameAction(z.string().parse(actions().find((a) => a.label === 'Close')?.id));
  expect(close).toHaveBeenCalledOnce();
});

it('lists the displayed stat once and identifies every empty meridian slot across pages', () => {
  const store = configureStore({ reducer: rootReducer });
  const state = store.getState();
  render(
    <Provider store={store}>
      <PlayerEntitiesProvider>
        <PhysicalStatPickerButton
          stat="muscles"
          statName="Primordial Muscles"
          currentValue={14}
          player={state.player.player}
          breakthrough={state.breakthrough}
          onClick={() => {}}
        />
        <MeridianOpeningSlots />
      </PlayerEntitiesProvider>
    </Provider>,
  );
  expect(actions().map((a) => a.label)).toContain('Primordial Muscles 14');
  const flows = [0, 25].flatMap((offset) =>
    Object.values(
      z
        .record(z.string(), z.object({ id: z.string(), name: z.string() }))
        .parse(
          JSON.parse(listGameFlows(gameFlowQuerySchema.parse({ limit: 25, offset })).text).data,
        ),
    ),
  );
  expect(flows).toHaveLength(27);
  expect(new Set(flows.map((flow) => flow.name)).size).toBe(27);
  const last = listGameFlows(gameFlowQuerySchema.parse({ id: flows[26].id, detail: true }));
  expect(JSON.parse(last.text).state).toMatchObject({ title: 'Meridian Needle 27', slotIndex: 26 });
});

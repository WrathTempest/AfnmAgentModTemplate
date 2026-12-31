import { beforeEach, describe, expect, it, vi } from 'vitest';
import { SteamAPI } from '../../electron/main/steam-api';
import type { ControllerTextInputRequest } from '../types/controller';

const steam = vi.hoisted(() => ({
  deck: vi.fn(() => true),
  floating: vi.fn(async () => true),
  separateDialog: vi.fn(),
}));

vi.mock('@pipelab/steamworks.js', () => ({
  restartAppIfNecessary: () => false,
  init: () => ({
    localplayer: {
      getName: () => 'Test player',
      getSteamId: () => ({ steamId64: 1n }),
    },
    utils: {
      isSteamRunningOnSteamDeck: steam.deck,
      showFloatingGamepadTextInput: steam.floating,
      showGamepadTextInput: steam.separateDialog,
      FloatingGamepadTextInputMode: { SingleLine: 0, MultipleLines: 1, Numeric: 3 },
    },
  }),
}));

const request: ControllerTextInputRequest = {
  multiline: false,
  numeric: false,
  x: 120,
  y: 80,
  width: 300,
  height: 45,
};

beforeEach(() => {
  vi.clearAllMocks();
  steam.deck.mockReturnValue(true);
  steam.floating.mockResolvedValue(true);
});

describe('Steam Deck text delivery', () => {
  it.each([
    { multiline: false, numeric: false, mode: 0 },
    { multiline: true, numeric: false, mode: 1 },
    { multiline: false, numeric: true, mode: 3 },
  ])('opens the direct-input keyboard in mode $mode', async ({ multiline, numeric, mode }) => {
    const api = new SteamAPI(480);
    expect(api.initialize()).toBe(true);
    expect(await api.editControllerText({ ...request, multiline, numeric })).toEqual({
      available: true,
    });
    expect(steam.floating).toHaveBeenCalledWith(mode, 120, 80, 300, 45);
    expect(steam.separateDialog).not.toHaveBeenCalled();
  });

  it('leaves the fallback available when Steam cannot open the keyboard', async () => {
    const api = new SteamAPI(480);
    api.initialize();
    steam.floating.mockResolvedValue(false);
    expect(await api.editControllerText(request)).toEqual({ available: false });
  });

  it('does not open a Steam keyboard outside Steam Deck', async () => {
    const api = new SteamAPI(480);
    api.initialize();
    steam.deck.mockReturnValue(false);
    expect(await api.editControllerText(request)).toEqual({ available: false });
    expect(steam.floating).not.toHaveBeenCalled();
  });
});

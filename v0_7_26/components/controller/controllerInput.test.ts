import { describe, expect, it } from 'vitest';
import {
  createControllerInputState,
  getControllerFamily,
  recordControllerAction,
  isDuplicateControllerKey,
  sampleControllerInput,
  type ControllerPad,
} from './controllerInput';

function pad(
  index = 0,
  axes = [0, 0, 0, 0],
  pressed: number[] = [],
  mapping: Gamepad['mapping'] = 'standard',
): ControllerPad {
  return {
    index,
    id: 'Xbox test',
    connected: true,
    mapping,
    axes,
    buttons: Array.from({ length: 17 }, (_, index) => ({
      pressed: pressed.includes(index),
      touched: false,
      value: pressed.includes(index) ? 1 : 0,
    })),
  };
}

describe('controller input', () => {
  it('uses R3 for a scoped submit action, including in profiling builds, once per press', () => {
    for (const profiling of [false, true]) {
      const state = createControllerInputState();
      const pressed = [pad(0, undefined, [11]), pad(1, undefined, [11])];
      expect(sampleControllerInput(state, pressed, 0, profiling, true).action).toBe('submit');
      expect(sampleControllerInput(state, pressed, 5000, profiling, true).action).toBeUndefined();
      sampleControllerInput(state, [pad(), pad(1)], 5010, profiling, true);
      expect(sampleControllerInput(state, pressed, 5020, profiling, true).action).toBe('submit');
    }
  });
  it('assigns R3 only in profiling builds and triggers once per press across mirrored devices', () => {
    const state = createControllerInputState();
    expect(
      sampleControllerInput(state, [pad(0, undefined, [11])], 0, false).action,
    ).toBeUndefined();
    sampleControllerInput(state, [pad()], 10, true);
    expect(
      sampleControllerInput(state, [pad(0, undefined, [11]), pad(1, undefined, [11])], 20, true)
        .action,
    ).toBe('performanceCapture');
    expect(
      sampleControllerInput(state, [pad(0, undefined, [11]), pad(1, undefined, [11])], 5000, true)
        .action,
    ).toBeUndefined();
  });
  it('preserves low stick deflections for continuous controls without emitting menu steps', () => {
    const state = createControllerInputState();
    const input = sampleControllerInput(state, [pad(), pad(1, [0.35, 0, 0, -0.6])], 0);
    expect(input.moveX).toBe(0.35);
    expect(input.scrollY).toBe(-0.6);
    expect(input.active).toBe(true);
    expect(input.direction).toBeUndefined();
    expect(sampleControllerInput(state, [pad(), pad(1)], 16).moveX).toBe(0);
  });
  it('ignores auxiliary axes on nonstandard devices instead of treating them as a right stick', () => {
    const input = sampleControllerInput(
      createControllerInputState(),
      [pad(0, [0, 0, 0, 1], [], '')],
      0,
    );
    expect(input.scrollX).toBe(0);
    expect(input.scrollY).toBe(0);
    expect(input.active).toBe(false);
  });
  it('suppresses keyboard copies of confirm even when movement happens in the same frame', () => {
    recordControllerAction('Enter');
    recordControllerAction('ArrowRight');
    expect(isDuplicateControllerKey('Enter')).toBe(true);
    expect(isDuplicateControllerKey('ArrowRight')).toBe(true);
    expect(isDuplicateControllerKey('not-a-controller-action')).toBe(false);
  });
  it.each([
    { input: 'left stick', held: pad(0, [1, 0, 0, 0]) },
    { input: 'D-pad', held: pad(0, undefined, [15]) },
  ])(
    'steps immediately and repeats held $input every 150ms with a second idle device',
    ({ held }) => {
      const state = createControllerInputState(),
        pads = [held, pad(1)];
      expect(sampleControllerInput(state, pads, 0).direction).toBe('right');
      expect(sampleControllerInput(state, pads, 16).direction).toBeUndefined();
      expect(sampleControllerInput(state, pads, 499).direction).toBeUndefined();
      expect(sampleControllerInput(state, pads, 500).direction).toBe('right');
      expect(sampleControllerInput(state, pads, 649).direction).toBeUndefined();
      expect(sampleControllerInput(state, pads, 650).direction).toBe('right');
      expect(sampleControllerInput(state, pads, 799).direction).toBeUndefined();
      expect(sampleControllerInput(state, pads, 800).direction).toBe('right');
    },
  );
  it('ignores stick jitter until neutral and accepts fresh taps immediately', () => {
    const state = createControllerInputState();
    expect(sampleControllerInput(state, [pad(0, [0.7, 0, 0, 0])], 0).direction).toBe('right');
    sampleControllerInput(state, [pad(0, [0.4, 0, 0, 0])], 30);
    expect(sampleControllerInput(state, [pad(0, [0.7, 0, 0, 0])], 60).direction).toBeUndefined();
    sampleControllerInput(state, [pad()], 80);
    expect(sampleControllerInput(state, [pad(0, [-1, 0, 0, 0])], 90).direction).toBe('left');
  });
  it('coalesces mirrored controllers, supports either device, and copies button snapshots', () => {
    const state = createControllerInputState();
    const first = pad(0, undefined, [0]),
      second = pad(1, undefined, [0]);
    expect(sampleControllerInput(state, [first, second], 0).action).toBe('confirm');
    expect(sampleControllerInput(state, [first, second], 16).action).toBeUndefined();
    sampleControllerInput(state, [pad(), pad(1)], 30);
    expect(sampleControllerInput(state, [pad(), pad(1, undefined, [3])], 40).action).toBe(
      'inspect',
    );
  });
  it('resets on disconnect and never emits a catch-up burst after a long frame', () => {
    const state = createControllerInputState();
    sampleControllerInput(state, [pad(0, undefined, [13])], 0);
    expect(sampleControllerInput(state, [pad(0, undefined, [13])], 5000).direction).toBe('down');
    expect(sampleControllerInput(state, [pad(0, undefined, [13])], 5001).direction).toBeUndefined();
    sampleControllerInput(state, [null], 5010);
    expect(sampleControllerInput(state, [pad(0, undefined, [13])], 5020).direction).toBe('down');
  });
  it('uses physical button positions and recognizes controller glyph families', () => {
    for (const [button, action] of [
      [1, 'back'],
      [2, 'alternate'],
      [3, 'inspect'],
      [4, 'previous'],
      [5, 'next'],
      [6, 'leftTrigger'],
      [7, 'rightTrigger'],
      [9, 'menu'],
      [10, 'favourite'],
    ]) {
      if (typeof button !== 'number') throw new Error('Invalid test button');
      expect(
        sampleControllerInput(createControllerInputState(), [pad(0, undefined, [button])], 0)
          .action,
      ).toBe(action);
    }
    expect(getControllerFamily('Sony 054c DualSense')).toBe('playstation');
    expect(getControllerFamily('Nintendo Switch Pro')).toBe('nintendo');
    expect(getControllerFamily('Steam Deck')).toBe('xbox');
  });
  it('toggles favourites once per stick click, without repeating while held', () => {
    const state = createControllerInputState();
    expect(sampleControllerInput(state, [pad(0, undefined, [10])], 0).action).toBe('favourite');
    expect(sampleControllerInput(state, [pad(0, undefined, [10])], 500).action).toBeUndefined();
    sampleControllerInput(state, [pad()], 600);
    expect(sampleControllerInput(state, [pad(0, undefined, [10])], 700).action).toBe('favourite');
  });
});

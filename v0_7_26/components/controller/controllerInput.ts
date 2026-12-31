import type { ControllerAction, ControllerDirection, ControllerFamily } from './controllerTypes';
import { PERFORMANCE_CAPTURE_ENABLED } from '../../util/performanceBuild';

export const CONTROLLER_INITIAL_REPEAT_MS = 500;
export const CONTROLLER_REPEAT_MS = 150;
const ENGAGE_THRESHOLD = 0.65;
const RELEASE_THRESHOLD = 0.3;
export type ControllerPad = Pick<
  Gamepad,
  'id' | 'index' | 'connected' | 'mapping' | 'axes' | 'buttons'
>;

export interface ControllerInputState {
  buttons: Map<number, boolean[]>;
  held: boolean;
  repeatAt: number;
}
export interface ControllerFrame {
  moveX: number;
  moveY: number;
  direction: ControllerDirection | undefined;
  action: ControllerAction | undefined;
  scrollX: number;
  scrollY: number;
  active: boolean;
  family: ControllerFamily;
}

export function createControllerInputState(): ControllerInputState {
  return { buttons: new Map(), held: false, repeatAt: 0 };
}

export function getControllerFamily(id: string): ControllerFamily {
  if (/playstation|dualshock|dualsense|054c|sony/i.test(id)) return 'playstation';
  if (/nintendo|switch|057e/i.test(id)) return 'nintendo';
  return 'xbox';
}

function readDirection(pad: ControllerPad): ControllerDirection | undefined {
  if (pad.buttons[12]?.pressed) return 'up';
  if (pad.buttons[13]?.pressed) return 'down';
  if (pad.buttons[14]?.pressed) return 'left';
  if (pad.buttons[15]?.pressed) return 'right';
  const x = pad.axes[0] ?? 0,
    y = pad.axes[1] ?? 0;
  if (Math.max(Math.abs(x), Math.abs(y)) < ENGAGE_THRESHOLD) return;
  return Math.abs(x) > Math.abs(y) ? (x < 0 ? 'left' : 'right') : y < 0 ? 'up' : 'down';
}

export function sampleControllerInput(
  state: ControllerInputState,
  pads: readonly (ControllerPad | null)[],
  time: number,
  performanceCaptureEnabled = PERFORMANCE_CAPTURE_ENABLED,
  submitEnabled = false,
): ControllerFrame {
  const inputs = pads
    .filter((pad): pad is ControllerPad => Boolean(pad?.connected))
    .map((pad) => ({
      pad,
      buttons: pad.buttons.map((button) => button.pressed),
      direction: readDirection(pad),
      hasStandardMapping: pad.mapping === 'standard',
    }));
  const frame: ControllerFrame = {
    moveX: 0,
    moveY: 0,
    direction: undefined,
    action: undefined,
    scrollX: 0,
    scrollY: 0,
    active: false,
    family: 'xbox',
  };
  if (!inputs.length) {
    state.buttons.clear();
    state.held = false;
    state.repeatAt = 0;
    return frame;
  }
  if (
    inputs.every(
      ({ pad, buttons }) =>
        !buttons.slice(12, 16).some(Boolean) &&
        Math.max(Math.abs(pad.axes[0] ?? 0), Math.abs(pad.axes[1] ?? 0)) <= RELEASE_THRESHOLD,
    )
  ) {
    state.held = false;
    state.repeatAt = 0;
  }
  // Choose once across all devices. An idle or mirrored device cannot reset
  // another controller's repeat timer or dispatch a second copy of the press.
  const input =
    inputs.find(({ direction }) => direction) ??
    inputs.find(
      ({ pad, buttons }) =>
        buttons.some(Boolean) ||
        Math.hypot(pad.axes[0] ?? 0, pad.axes[1] ?? 0) > 0.2 ||
        (pad.mapping === 'standard' &&
          Math.max(Math.abs(pad.axes[2] ?? 0), Math.abs(pad.axes[3] ?? 0)) > 0.2),
    ) ??
    inputs[0];
  if (input) {
    const { pad, buttons, direction, hasStandardMapping } = input;
    const before = state.buttons.get(pad.index) ?? [];
    const actions: [number, ControllerAction][] = [
      [1, 'back'],
      [3, 'inspect'],
      [2, 'alternate'],
      [10, 'favourite'],
      [4, 'previous'],
      [5, 'next'],
      [9, 'menu'],
      [8, 'shortcuts'],
      [6, 'leftTrigger'],
      [7, 'rightTrigger'],
      [0, 'confirm'],
    ];
    if (submitEnabled) actions.unshift([11, 'submit']);
    else if (performanceCaptureEnabled) actions.unshift([11, 'performanceCapture']);
    frame.action = actions.find(([index]) => buttons[index] && !before[index])?.[1];
    if (direction && (!state.held || time >= state.repeatAt)) {
      frame.direction = direction;
      state.repeatAt = time + (state.held ? CONTROLLER_REPEAT_MS : CONTROLLER_INITIAL_REPEAT_MS);
      state.held = true;
    }
    frame.scrollX = hasStandardMapping && Math.abs(pad.axes[2] ?? 0) > 0.2 ? (pad.axes[2] ?? 0) : 0;
    frame.scrollY = hasStandardMapping && Math.abs(pad.axes[3] ?? 0) > 0.2 ? (pad.axes[3] ?? 0) : 0;
    if (Math.hypot(pad.axes[0] ?? 0, pad.axes[1] ?? 0) > 0.2) {
      frame.moveX = pad.axes[0] ?? 0;
      frame.moveY = pad.axes[1] ?? 0;
    }
    frame.active = Boolean(
      direction ||
      buttons.some(Boolean) ||
      frame.moveX ||
      frame.moveY ||
      frame.scrollX ||
      frame.scrollY,
    );
    frame.family = getControllerFamily(pad.id);
  }
  const connected = new Set(inputs.map(({ pad }) => pad.index));
  for (const index of state.buttons.keys()) if (!connected.has(index)) state.buttons.delete(index);
  for (const { pad, buttons } of inputs) state.buttons.set(pad.index, buttons);
  return frame;
}

const lastControllerActions = new Map<string, number>();
export function recordControllerAction(key: string) {
  lastControllerActions.set(key, performance.now());
}
export function isDuplicateControllerKey(key: string) {
  return performance.now() - (lastControllerActions.get(key) ?? -Infinity) < 180;
}

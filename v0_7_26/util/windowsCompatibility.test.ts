import { describe, expect, it } from 'vitest';
import {
  isWindowsCompatibilityRuntime,
  shouldUseInProcessGpu,
} from '../../electron/main/windowsCompatibility';

describe('Windows compatibility GPU workarounds', () => {
  it('keeps native Linux and macOS native even when compatibility variables are inherited', () => {
    const environment = {
      STEAM_COMPAT_DATA_PATH: '/steam/compatdata/3992260',
      WINEPREFIX: '/prefix',
    };
    expect(isWindowsCompatibilityRuntime('linux', environment)).toBe(false);
    expect(isWindowsCompatibilityRuntime('darwin', environment)).toBe(false);
  });

  it.each([
    'WINEPREFIX',
    'WINELOADER',
    'WINEDEBUG',
    'CX_BOTTLE',
    'CX_BOTTLE_CREATOR_APPID',
    'STEAM_COMPAT_DATA_PATH',
  ])('retains Windows compatibility workarounds when %s is present', (name) => {
    expect(isWindowsCompatibilityRuntime('win32', { [name]: 'present' })).toBe(true);
  });

  it('leaves native Windows on its regular GPU path', () => {
    expect(isWindowsCompatibilityRuntime('win32', {})).toBe(false);
  });
});

describe('GPU process mode', () => {
  it.each([
    'STEAM_COMPAT_DATA_PATH',
    'WINEPREFIX',
    'WINELOADER',
    'WINEDEBUG',
    'CX_BOTTLE',
    'CX_BOTTLE_CREATOR_APPID',
  ])('preserves the 0.7.16 process mode on native Linux with %s', (name) => {
    const environment = { [name]: 'present' };
    expect(shouldUseInProcessGpu('linux', environment)).toBe(true);
    expect(isWindowsCompatibilityRuntime('linux', environment)).toBe(false);
    expect(shouldUseInProcessGpu('win32', environment)).toBe(true);
    expect(shouldUseInProcessGpu('darwin', environment)).toBe(false);
  });

  it('preserves normal process isolation without a compatibility environment', () => {
    expect(shouldUseInProcessGpu('linux', {})).toBe(false);
    expect(shouldUseInProcessGpu('win32', {})).toBe(false);
    expect(shouldUseInProcessGpu('darwin', {})).toBe(false);
  });
});

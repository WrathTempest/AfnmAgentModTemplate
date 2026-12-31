import { afterEach, describe, expect, it, vi } from 'vitest';
import { terminateNativeProcesses } from '../../electron/main/terminateNativeProcesses';

afterEach(() => vi.restoreAllMocks());

describe('native shutdown', () => {
  it('terminates Electron children before the main process, without targeting other browsers', () => {
    vi.spyOn(process, 'platform', 'get').mockReturnValue('win32');
    const kill = vi.spyOn(process, 'kill').mockReturnValue(true);

    terminateNativeProcesses([
      { pid: process.pid, type: 'Browser' },
      { pid: 1001, type: 'GPU' },
      { pid: 1002, type: 'Utility' },
      { pid: 1001, type: 'GPU' },
      { pid: 1003, type: 'Browser' },
      { pid: 0, type: 'Tab' },
    ]);

    expect(kill.mock.calls).toEqual([
      [1001, 'SIGKILL'],
      [1002, 'SIGKILL'],
      [process.pid, 'SIGKILL'],
    ]);
  });

  it('still terminates remaining children and native main threads if a child already exited', () => {
    vi.spyOn(process, 'platform', 'get').mockReturnValue('win32');
    const kill = vi.spyOn(process, 'kill').mockReturnValue(true);
    kill.mockImplementationOnce(() => {
      throw Object.assign(new Error('No such process'), { code: 'ESRCH' });
    });
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});

    terminateNativeProcesses([
      { pid: 1001, type: 'Tab' },
      { pid: 1002, type: 'Utility' },
    ]);

    expect(kill.mock.calls).toEqual([
      [1001, 'SIGKILL'],
      [1002, 'SIGKILL'],
      [process.pid, 'SIGKILL'],
    ]);
    expect(log).not.toHaveBeenCalled();
  });

  it('reports a child termination failure and continues shutting down', () => {
    vi.spyOn(process, 'platform', 'get').mockReturnValue('win32');
    const kill = vi.spyOn(process, 'kill').mockReturnValue(true);
    kill.mockImplementationOnce(() => {
      throw Object.assign(new Error('Access denied'), { code: 'EPERM' });
    });
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});

    terminateNativeProcesses([{ pid: 1001, type: 'Utility' }]);

    expect(log).toHaveBeenCalledOnce();
    expect(kill).toHaveBeenLastCalledWith(process.pid, 'SIGKILL');
  });

  it.each(['linux', 'darwin'] as const)('preserves Electron shutdown on %s', (platform) => {
    vi.spyOn(process, 'platform', 'get').mockReturnValue(platform);
    const kill = vi.spyOn(process, 'kill').mockReturnValue(true);
    terminateNativeProcesses([{ pid: 1001, type: 'Utility' }]);
    expect(kill).not.toHaveBeenCalled();
  });
});

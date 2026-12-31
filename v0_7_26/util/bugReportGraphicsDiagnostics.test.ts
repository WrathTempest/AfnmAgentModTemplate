import { afterEach, describe, expect, it, vi } from 'vitest';
import { app } from 'electron';
import {
  collectGraphicsDiagnostics,
  selectGpuDiagnostics,
  recordGpuProcessFailure,
  recordRendererDiagnostic,
  collectRendererDiagnostics,
} from '../../electron/main/bugReportDiagnostics';

vi.mock('electron', () => ({
  app: {
    getGPUInfo: vi.fn(),
    getGPUFeatureStatus: () => ({ video_decode: 'enabled' }),
    commandLine: { hasSwitch: () => false, getSwitchValue: () => '' },
  },
}));

afterEach(() => vi.useRealTimers());

describe('bug report graphics diagnostics', () => {
  it('keeps errors and stack traces when actions flood the recent history', () => {
    const stack = `Error: failed\n${' at handler\n'.repeat(150)}`;
    recordRendererDiagnostic('console-error', { source: 'RENDERER:ERROR', message: stack });
    for (let index = 0; index < 350; index++) {
      recordRendererDiagnostic('redux-action', { message: `action ${index}` });
    }
    const report = collectRendererDiagnostics();
    expect(report.errors.at(-1)?.details.message).toBe(stack);
    expect(report.actions).toHaveLength(300);
    expect(report.actions[0].details.message).toBe('action 50');
  });

  it('retains a bounded renderer timeline independently of failed GPU collection', async () => {
    for (let index = 0; index < 105; index++) {
      recordRendererDiagnostic('game-lifecycle', { message: `screen ${index}` });
    }
    recordRendererDiagnostic('render-process-gone', { reason: 'oom', exitCode: -1 });
    recordRendererDiagnostic('recovery-reload');
    recordRendererDiagnostic('renderer-loaded');
    vi.mocked(app.getGPUInfo).mockImplementationOnce(() => {
      throw new Error('GPU diagnostics unavailable');
    });
    expect(await collectGraphicsDiagnostics()).toEqual({
      unavailable: 'graphics diagnostics failed',
    });

    const snapshot = collectRendererDiagnostics();
    expect(snapshot.events).toHaveLength(100);
    expect(snapshot.events[0].details.message).toBe('screen 8');
    expect(snapshot.events.slice(-3)).toEqual([
      {
        timestamp: expect.any(Number),
        event: 'render-process-gone',
        details: { reason: 'oom', exitCode: -1 },
      },
      { timestamp: expect.any(Number), event: 'recovery-reload', details: {} },
      { timestamp: expect.any(Number), event: 'renderer-loaded', details: {} },
    ]);
    snapshot.events[0].details.message = 'changed snapshot';
    expect(collectRendererDiagnostics().events[0].details.message).toBe('screen 8');
  });

  it('keeps GPU and backend fields without leaking unrelated fields', () => {
    expect(
      selectGpuDiagnostics({
        gpuDevice: [{ vendorId: 4098, deviceString: 'AMD', driverVersion: '1.2', secret: 'omit' }],
        auxAttributes: {
          glRenderer: 'ANGLE',
          displayType: 'ANGLE_OPENGL',
          privatePath: '/home/user',
        },
        machineName: 'omit',
      }),
    ).toEqual({
      gpuDevice: [{ vendorId: 4098, deviceString: 'AMD', driverVersion: '1.2' }],
      auxAttributes: { glRenderer: 'ANGLE', displayType: 'ANGLE_OPENGL' },
    });
  });

  it('includes feature status and runtime versions', async () => {
    vi.mocked(app.getGPUInfo).mockResolvedValue({ gpuDevice: [{ deviceId: 123 }] });
    expect(await collectGraphicsDiagnostics()).toMatchObject({
      platform: process.platform,
      featureStatus: { video_decode: 'enabled' },
      gpuInfo: { gpuDevice: [{ deviceId: 123 }] },
    });
  });

  it('retains recent GPU failures even after querying hardware details stops working', async () => {
    for (let index = 0; index < 10; index++) {
      recordGpuProcessFailure({ reason: 'abnormal-exit', exitCode: 8704 + index });
    }
    vi.mocked(app.getGPUInfo).mockRejectedValue(new Error('GPU process unavailable'));
    const result = await collectGraphicsDiagnostics();
    expect(result).toMatchObject({
      gpuInfo: { unavailable: 'GPU info query failed' },
      gpuProcessFailures: Array.from({ length: 8 }, (_, index) => ({
        timestamp: expect.any(Number),
        reason: 'abnormal-exit',
        exitCode: 8706 + index,
      })),
      runtime: {
        windowsCompatibility: expect.any(Boolean),
        inProcessGpuDefault: expect.any(Boolean),
      },
    });
  });

  it('does not prevent reporting if querying GPU details fails or hangs', async () => {
    vi.mocked(app.getGPUInfo).mockRejectedValue(new Error('failed'));
    expect(await collectGraphicsDiagnostics()).toMatchObject({
      platform: process.platform,
      featureStatus: { video_decode: 'enabled' },
      gpuInfo: { unavailable: 'GPU info query failed' },
    });
    vi.useFakeTimers();
    vi.mocked(app.getGPUInfo).mockImplementation(() => new Promise(() => {}));
    const pending = collectGraphicsDiagnostics();
    await vi.advanceTimersByTimeAsync(1500);
    expect(await pending).toMatchObject({ gpuInfo: { unavailable: 'timeout' } });
  });
});

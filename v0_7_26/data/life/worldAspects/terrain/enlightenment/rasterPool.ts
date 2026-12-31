import { raster } from './raster';

// Reuse a small pool across claims. Materialise each source strip only
// when a worker is available, keeping temporary texture memory bounded.

interface RasterJob {
  inputs(transfers?: ArrayBuffer[]): Parameters<typeof raster>[0];
  resolve(result: ReturnType<typeof raster>): void;
  reject(error: unknown): void;
}
interface Lane {
  worker: Worker;
  job?: RasterJob;
}
const waiting: RasterJob[] = [];

const lanes: Lane[] = [];

let disabled = typeof Worker === 'undefined';

const limit = Math.max(1, Math.min(4, (globalThis.navigator?.hardwareConcurrency ?? 4) - 1));

function startLane() {
  const worker = new Worker(new URL('./raster.worker.ts', import.meta.url), {
    type: 'module',
    name: 'Sky terrain',
  });
  const lane: Lane = { worker };
  worker.onmessage = ({ data }) => {
    lane.job?.resolve(data);
    lane.job = undefined;
    dispatch();
  };
  worker.onerror = worker.onmessageerror = () => {
    // The host may prohibit workers. The same kernels can always
    // be run here, using the original survey if a transfer had started.
    disabled = true;
    worker.terminate();
    if (lane.job) waiting.unshift(lane.job);
    lane.job = undefined;
    dispatch();
  };
  lanes.push(lane);
  return lane;
}

function dispatch() {
  while (waiting.length) {
    let lane = lanes.find((item) => !item.job);
    if (!disabled && !lane) {
      if (lanes.length >= limit) return;
      try {
        lane = startLane();
      } catch {
        disabled = true;
      }
    }
    const job = waiting.shift();
    if (!job) return;
    try {
      if (disabled || !lane) {
        job.resolve(raster(job.inputs()));
      } else {
        const transfers: ArrayBuffer[] = [];
        const input = job.inputs(transfers);
        lane.worker.postMessage(input, transfers);
        lane.job = job;
      }
    } catch (error) {
      job.reject(error);
    }
  }
}

export function paintAsync(inputs: RasterJob['inputs']): Promise<ReturnType<typeof raster>> {
  return new Promise((resolve, reject) => {
    waiting.push({ inputs, resolve, reject });
    dispatch();
  });
}

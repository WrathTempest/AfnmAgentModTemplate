import { raster, type RasterInput } from './raster';
self.onmessage = ({ data }: MessageEvent<RasterInput>) => {
  const result = raster(data);
  const transfer: ArrayBuffer[] = [];
  for (const part of Array.isArray(result) ? result : [result]) {
    if (!part) continue;
    for (const value of Object.values(part)) {
      if (ArrayBuffer.isView(value) && value.buffer instanceof ArrayBuffer)
        transfer.push(value.buffer);
    }
  }
  self.postMessage(result, { transfer });
};

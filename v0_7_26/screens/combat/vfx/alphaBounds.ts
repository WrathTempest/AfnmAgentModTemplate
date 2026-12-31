export interface AlphaBounds {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

/** The right edge of each painted row, in source pixels. */
export function measureRowRightEdges(
  pixels: Uint8ClampedArray,
  width: number,
  height: number,
  minimumAlpha: number,
): number[] {
  const edges = new Array<number>(height);
  for (let y = 0; y < height; y++) {
    let x = width - 1;
    while (x > 0 && pixels[(y * width + x) * 4 + 3] < minimumAlpha) x--;
    edges[y] = x + 1;
  }
  return edges;
}

/** Shared bounds in frame-local coordinates, ignoring unused atlas cells. */
export function measureAlphaBounds(
  pixels: Uint8ClampedArray,
  imageWidth: number,
  imageHeight: number,
  minimumAlpha: number,
  columns = 1,
  rows = 1,
  frames = 1,
): AlphaBounds | undefined {
  const width = imageWidth / columns;
  const height = imageHeight / rows;
  let left = width;
  let right = -1;
  let top = height;
  let bottom = -1;
  for (let frame = 0; frame < frames; frame++) {
    const originX = (frame % columns) * width;
    const originY = Math.floor(frame / columns) * height;
    for (let y = 0; y < height; y++) {
      const row = ((originY + y) * imageWidth + originX) * 4 + 3;
      let first = 0;
      while (first < width && (pixels[row + first * 4] ?? 0) < minimumAlpha) first++;
      if (first >= width) continue;
      let last = Math.ceil(width) - 1;
      while (last > first && (pixels[row + last * 4] ?? 0) < minimumAlpha) last--;
      // Only the first and last opaque pixel in a row can extend its bounds.
      // The interior needs no scan or per-pixel min/max operations.
      left = Math.min(left, first);
      right = Math.max(right, last);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
    }
  }
  return right < 0 ? undefined : { left, right, top, bottom };
}

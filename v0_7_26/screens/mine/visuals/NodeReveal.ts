import type { SceneFrame, View } from './VisualTypes';

export interface NodeReveal {
  canvas: HTMLCanvasElement;
  left: number;
  top: number;
  width: number;
  height: number;
  revision: number;
  mode: 'near' | 'repel';
}

/** A cached visibility mask. The continuous material geometry never uses this input. */
export function createNodeReveal(): {
  update(frame: SceneFrame, view: View): NodeReveal;
  builds: () => number;
  dispose(): void;
} {
  const canvas = document.createElement('canvas'),
    paint = canvas.getContext('2d', { willReadFrequently: true });
  if (!paint) throw new Error('Node visibility surface unavailable');
  const mask: NodeReveal = {
    canvas,
    left: 0,
    top: 0,
    width: 0,
    height: 0,
    revision: 0,
    mode: 'near',
  };
  let visibilityRevision = -1,
    cachedStep = 0;
  let pixels: ImageData | undefined;
  let xDistances = new Float64Array(0);
  return {
    builds: () => mask.revision,
    dispose() {
      canvas.width = canvas.height = 1;
      mask.width = mask.height = 0;
      visibilityRevision = -1;
      pixels = undefined;
      xDistances = new Float64Array(0);
    },
    update(frame, view) {
      const b = frame.bounds,
        mode = frame.shadowMode ?? 'repel';
      const pad = Math.min(96 / view.scale, 500);
      const idealStep = Math.max(b.right - b.left + pad * 2, b.bottom - b.top + pad * 2) / 384;
      const step = 2 ** (Math.ceil(Math.log2(Math.max(1, idealStep)) * 2) / 2);
      // Camera selection changes only add distant buffered tiles. Geometry
      // changes carry their own revision, independent of the selection key.
      const revision = frame.scene.revision;
      if (
        visibilityRevision === revision &&
        cachedStep === step &&
        mask.mode === mode &&
        mask.width &&
        b.left >= mask.left &&
        b.top >= mask.top &&
        b.right <= mask.left + mask.width &&
        b.bottom <= mask.top + mask.height
      )
        return mask;
      const previousLeft = mask.left,
        previousTop = mask.top;
      const reusable = visibilityRevision === revision && cachedStep === step && mask.mode === mode;
      visibilityRevision = revision;
      cachedStep = step;
      mask.mode = mode;
      mask.revision++;
      // Keep the mask and its feather inside the host's 675-world-unit tile buffer.
      mask.left = Math.floor((b.left - pad) / step) * step;
      mask.top = Math.floor((b.top - pad) / step) * step;
      const width = Math.max(2, Math.ceil((b.right - b.left + pad * 2) / step)),
        height = Math.max(2, Math.ceil((b.bottom - b.top + pad * 2) / step));
      const sameSize = canvas.width === width && canvas.height === height && Boolean(pixels);
      if (canvas.width !== width || canvas.height !== height || !pixels) {
        canvas.width = width;
        canvas.height = height;
        pixels = paint.createImageData(width, height);
        xDistances = new Float64Array(width);
      }
      mask.width = canvas.width * step;
      mask.height = canvas.height * step;
      const data = pixels.data;
      const shiftX = Math.round((mask.left - previousLeft) / step),
        shiftY = Math.round((mask.top - previousTop) / step);
      const overlap = reusable && sameSize && Math.abs(shiftX) < width && Math.abs(shiftY) < height;
      const regions: { left: number; top: number; right: number; bottom: number }[] = [];
      if (overlap) {
        const left = Math.max(0, -shiftX),
          right = Math.min(width, width - shiftX),
          top = Math.max(0, -shiftY),
          bottom = Math.min(height, height - shiftY);
        // Rows are copied in the direction that keeps the source intact. Global
        // lattice alignment makes these reused pixels identical to a full bake.
        for (let index = 0; index < bottom - top; index++) {
          const y = shiftY >= 0 ? top + index : bottom - 1 - index;
          data.copyWithin(
            (y * width + left) * 4,
            ((y + shiftY) * width + left + shiftX) * 4,
            ((y + shiftY) * width + right + shiftX) * 4,
          );
        }
        if (top) regions.push({ left: 0, top: 0, right: width, bottom: top });
        if (bottom < height) regions.push({ left: 0, top: bottom, right: width, bottom: height });
        if (left) regions.push({ left: 0, top, right: left, bottom });
        if (right < width) regions.push({ left: right, top, right: width, bottom });
      } else regions.push({ left: 0, top: 0, right: width, bottom: height });
      for (const region of regions)
        for (let y = region.top; y < region.bottom; y++)
          data.fill(0, (y * width + region.left) * 4, (y * width + region.right) * 4);
      for (let i = 3; i < data.length; i += 4) data[i] = 255;
      const sx = canvas.width / mask.width,
        sy = canvas.height / mask.height;
      const near = mode === 'near';
      // Rasterise only the small affected pixel rectangles. This avoids thousands of
      // gradient draws and complex GPU stroke tessellation when zoomed far out.
      function capsule(
        ax: number,
        ay: number,
        bx: number,
        by: number,
        radius: number,
        core: number,
        power: number,
      ): void {
        const x0 = Math.max(0, Math.floor((Math.min(ax, bx) - radius - mask.left) * sx)),
          x1 = Math.min(canvas.width - 1, Math.ceil((Math.max(ax, bx) + radius - mask.left) * sx));
        const y0 = Math.max(0, Math.floor((Math.min(ay, by) - radius - mask.top) * sy)),
          y1 = Math.min(canvas.height - 1, Math.ceil((Math.max(ay, by) + radius - mask.top) * sy));
        const dx = bx - ax,
          dy = by - ay,
          length = dx * dx + dy * dy,
          r2 = radius * radius;
        // Routes are orthogonal. Their capsule distance separates into one
        // cached column term and one row term, including circular node masks.
        const aligned = dx === 0 || dy === 0,
          maximum = Math.round(power * 255);
        if (aligned)
          for (let x = x0; x <= x1; x++) {
            const wx = mask.left + (x + 0.5) / sx;
            const distance = Math.max(Math.min(ax, bx) - wx, 0, wx - Math.max(ax, bx));
            xDistances[x] = distance * distance;
          }
        for (const region of regions) {
          const left = Math.max(x0, region.left),
            right = Math.min(x1, region.right - 1),
            top = Math.max(y0, region.top),
            bottom = Math.min(y1, region.bottom - 1);
          if (left > right || top > bottom) continue;
          for (let y = top; y <= bottom; y++) {
            const wy = mask.top + (y + 0.5) / sy - ay,
              vertical = Math.max(Math.min(0, dy) - wy, 0, wy - Math.max(0, dy));
            const rowDistance = vertical * vertical;
            for (let x = left; x <= right; x++) {
              const index = (y * canvas.width + x) * 4;
              if ((data[index] ?? 0) >= maximum) continue;
              let distance: number;
              if (aligned) distance = ((xDistances[x] ?? 0) + rowDistance) / r2;
              else {
                const wx = mask.left + (x + 0.5) / sx - ax;
                const t = length ? Math.max(0, Math.min(1, (wx * dx + wy * dy) / length)) : 0;
                distance = ((wx - dx * t) ** 2 + (wy - dy * t) ** 2) / r2;
              }
              if (distance >= 1) continue;
              // Use radial distance and a quintic feather. Squared distance kept a
              // broad empty plateau around nodes and concentrated the fade at its rim.
              const fade = Math.max(0, Math.min(1, (Math.sqrt(distance) - core) / (1 - core)));
              const feather = fade * fade * fade * (fade * (fade * 6 - 15) + 10);
              const value = Math.round(power * (1 - feather) * 255);
              if (value > (data[index] ?? 0))
                data[index] = data[index + 1] = data[index + 2] = value;
            }
          }
        }
      }
      for (const path of frame.scene.paths)
        for (let i = 1; i < path.points.length; i++) {
          const a = path.points[i - 1],
            z = path.points[i];
          if (a && z) capsule(a[0], a[1], z[0], z[1], near ? 110 : 98, 0, near ? 0.55 : 0.86);
        }
      for (const node of frame.scene.nodes) {
        const radius = near ? Math.max(175, node.size * 2.4) : Math.max(135, node.size * 1.65);
        if (
          node.x + radius < mask.left ||
          node.x - radius > mask.left + mask.width ||
          node.y + radius < mask.top ||
          node.y - radius > mask.top + mask.height
        )
          continue;
        capsule(node.x, node.y, node.x, node.y, radius, near ? 0.12 : 0.08, 1);
      }
      paint.putImageData(pixels, 0, 0);
      return mask;
    },
  };
}

/** Opaque, seamless microtexture. Large painted silhouettes never enter the material. */
export function createContinuousDetail(): {
  canvas: HTMLCanvasElement;
  update(image: HTMLImageElement | undefined): boolean;
} {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 512;
  const paint = canvas.getContext('2d');
  if (!paint) throw new Error('Material grain unavailable');
  paint.fillStyle = '#808080';
  paint.fillRect(0, 0, 512, 512);
  let ready = false;
  return {
    canvas,
    update(image) {
      if (ready || !image?.complete || !image.naturalWidth) return false;
      const sample = document.createElement('canvas');
      sample.width = sample.height = 256;
      const base = sample.getContext('2d', { willReadFrequently: true });
      if (!base) return false;
      base.fillStyle = '#000';
      base.fillRect(0, 0, 256, 256);
      base.drawImage(image, 570, 75, 420, 420, 0, 0, 256, 256);
      const original = base.getImageData(0, 0, 256, 256);
      const blurred = document.createElement('canvas');
      blurred.width = blurred.height = 256;
      const blur = blurred.getContext('2d', { willReadFrequently: true });
      if (!blur) return false;
      blur.filter = 'blur(5px)';
      blur.drawImage(sample, 0, 0);
      const low = blur.getImageData(0, 0, 256, 256);
      for (let i = 0; i < original.data.length; i += 4) {
        const high = (original.data[i] ?? 0) - (low.data[i] ?? 0);
        const value = Math.max(64, Math.min(192, 128 + high * 2.5));
        original.data[i] = original.data[i + 1] = original.data[i + 2] = value;
        original.data[i + 3] = 255;
      }
      base.putImageData(original, 0, 0);
      for (let y = 0; y < 2; y++)
        for (let x = 0; x < 2; x++) {
          paint.save();
          paint.translate(x ? 512 : 0, y ? 512 : 0);
          paint.scale(x ? -1 : 1, y ? -1 : 1);
          paint.drawImage(sample, 0, 0);
          paint.restore();
        }
      ready = true;
      return true;
    },
  };
}

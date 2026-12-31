/** Preserve emitted RGB while making black glow pixels transparent on detached VFX layers. */
export function glowAlpha(pixels: Uint8ClampedArray): void {
  for (let index = 0; index < pixels.length; index += 4) {
    const maximum = Math.max(pixels[index], pixels[index + 1], pixels[index + 2]);
    const alpha = pixels[index + 3];
    if (!maximum || !alpha) {
      pixels.fill(0, index, index + 4);
      continue;
    }
    // Reconstruct straight RGB so its premultiplied brightness stays unchanged.
    pixels[index] = (pixels[index] * 255) / maximum;
    pixels[index + 1] = (pixels[index + 1] * 255) / maximum;
    pixels[index + 2] = (pixels[index + 2] * 255) / maximum;
    pixels[index + 3] = (alpha * maximum) / 255;
  }
}

/** Decode opaque magenta-backed texture sheets without retaining a coloured edge matte. */
export function decodeGroundMatte(pixels: Uint8ClampedArray): void {
  for (let i = 0; i < pixels.length; i += 4) {
    const red = pixels[i];
    const green = pixels[i + 1];
    const blue = pixels[i + 2];
    const coverage = 1 - Math.max(0, Math.min(red, blue) - green) / 255;
    if (coverage <= 0.04) {
      pixels[i + 3] = 0;
      continue;
    }
    // Remove the backing colour from antialiased pixels before alpha compositing.
    pixels[i] = (red - 255 * (1 - coverage)) / coverage;
    pixels[i + 1] = green / coverage;
    pixels[i + 2] = (blue - 255 * (1 - coverage)) / coverage;
    pixels[i + 3] *= coverage;
  }
}

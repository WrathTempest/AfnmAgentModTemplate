/** Wrap full paintings by blending opposing edge bands. Reflecting the artwork
 * creates conspicuous rosettes and duplicated cavern mouths. */
export const paintedAtlasGLSL = String.raw`
vec3 atlasPainting(vec2 uv,float theme){
 vec2 inner=(vec2(1.5)+uv*1021.)/1024.;
 vec2 atlas=vec2((mod(theme,4.)+inner.x)/4.,1.-(floor(theme/4.)+inner.y)/2.);
 return texture2D(uAtlas,atlas).rgb;
}
vec3 wrappedPainting(vec2 coordinate,float theme){
 vec2 uv=fract(coordinate);
 vec2 weight=smoothstep(vec2(0.),vec2(.08),uv)*smoothstep(vec2(0.),vec2(.08),1.-uv);
 vec3 color=atlasPainting(uv,theme)*weight.x*weight.y;
 if(weight.x<.999)color+=atlasPainting(vec2(fract(uv.x+.5),uv.y),theme)*(1.-weight.x)*weight.y;
 if(weight.y<.999)color+=atlasPainting(vec2(uv.x,fract(uv.y+.5)),theme)*weight.x*(1.-weight.y);
 if(weight.x<.999&&weight.y<.999)color+=atlasPainting(fract(uv+.5),theme)*(1.-weight.x)*(1.-weight.y);
 return color;
}
`;

/** Software renderer counterpart of wrappedPainting. Preserve painted colour
 * and blend edge bands without reflecting or duplicating geological shapes. */
export function wrapPaintedPixels(pixels: ImageData): void {
  const { width, height, data } = pixels;
  const source = new Uint8ClampedArray(data);
  const band = (size: number): Float32Array =>
    Float32Array.from({ length: size }, (_, i) => {
      const edge = Math.min((i + 0.5) / size, 1 - (i + 0.5) / size);
      const t = Math.max(0, Math.min(1, edge / 0.08));
      return t * t * (3 - 2 * t);
    });
  const wx = band(width),
    wy = band(height);
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const a = wx[x] ?? 1,
        b = wy[y] ?? 1;
      if (a === 1 && b === 1) continue;
      const shiftedX = (x + Math.floor(width / 2)) % width;
      const shiftedY = (y + Math.floor(height / 2)) % height;
      const at = (y * width + x) * 4,
        horizontal = (y * width + shiftedX) * 4;
      const vertical = (shiftedY * width + x) * 4,
        corner = (shiftedY * width + shiftedX) * 4;
      for (let c = 0; c < 3; c++)
        data[at + c] =
          (source[at + c] ?? 0) * a * b +
          (source[horizontal + c] ?? 0) * (1 - a) * b +
          (source[vertical + c] ?? 0) * a * (1 - b) +
          (source[corner + c] ?? 0) * (1 - a) * (1 - b);
    }
}

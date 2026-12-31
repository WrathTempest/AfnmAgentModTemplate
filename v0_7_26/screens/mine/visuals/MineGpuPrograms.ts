import type { MineTheme } from './VisualTypes';
import { sceneShaders } from './shaders/SceneShaders';
import { mineTextureUnits } from './MineGpuTextures';

/** Compile the cached material passes and lighting, sharing fullscreen geometry. */
export function createMineGpuPrograms(gl: WebGLRenderingContext, theme: MineTheme) {
  const sources = sceneShaders(theme);
  function compile(kind: number, source: string): WebGLShader | undefined {
    const shader = gl.createShader(kind);
    if (!shader) return undefined;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      gl.deleteShader(shader);
      return undefined;
    }
    return shader;
  }
  function program(source: string): WebGLProgram | undefined {
    const vertex = compile(gl.VERTEX_SHADER, sources.vertex),
      fragment = compile(gl.FRAGMENT_SHADER, source);
    if (!vertex || !fragment) {
      if (vertex) gl.deleteShader(vertex);
      if (fragment) gl.deleteShader(fragment);
      return undefined;
    }
    const result = gl.createProgram();
    if (result) {
      gl.attachShader(result, vertex);
      gl.attachShader(result, fragment);
      gl.linkProgram(result);
    }
    gl.deleteShader(vertex);
    gl.deleteShader(fragment);
    if (!result) return undefined;
    if (!gl.getProgramParameter(result, gl.LINK_STATUS)) {
      gl.deleteProgram(result);
      return undefined;
    }
    return result;
  }
  const derivatives = gl.getExtension('OES_standard_derivatives');
  const header = derivatives
    ? '#extension GL_OES_standard_derivatives : enable\n#define USE_DERIVATIVES\n'
    : '';
  const fieldProgram = program(header + sources.material),
    filterProgram = program(sources.filter),
    lightProgram = program(sources.lighting),
    buffer = gl.createBuffer(),
    framebuffer = gl.createFramebuffer();
  function dispose(): void {
    gl.deleteBuffer(buffer);
    gl.deleteFramebuffer(framebuffer);
    gl.deleteProgram(fieldProgram ?? null);
    gl.deleteProgram(filterProgram ?? null);
    gl.deleteProgram(lightProgram ?? null);
  }
  if (!fieldProgram || !filterProgram || !lightProgram || !buffer || !framebuffer) {
    dispose();
    return undefined;
  }
  const fieldPosition = gl.getAttribLocation(fieldProgram, 'aPosition'),
    filterPosition = gl.getAttribLocation(filterProgram, 'aPosition'),
    lightPosition = gl.getAttribLocation(lightProgram, 'aPosition');
  if (fieldPosition < 0 || filterPosition < 0 || lightPosition < 0) {
    dispose();
    return undefined;
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const field = {
    origin: gl.getUniformLocation(fieldProgram, 'uOrigin'),
    worldSize: gl.getUniformLocation(fieldProgram, 'uWorldSize'),
    size: gl.getUniformLocation(fieldProgram, 'uSize'),
    step: gl.getUniformLocation(fieldProgram, 'uStep'),
    time: gl.getUniformLocation(fieldProgram, 'uTime'),
    grain: gl.getUniformLocation(fieldProgram, 'uGrain'),
  };
  const light = {
    artwork: gl.getUniformLocation(lightProgram, 'uArtwork'),
    artworkEnabled: gl.getUniformLocation(lightProgram, 'uArtworkEnabled'),
    resolution: gl.getUniformLocation(lightProgram, 'uResolution'),
    view: gl.getUniformLocation(lightProgram, 'uView'),
    scale: gl.getUniformLocation(lightProgram, 'uScale'),
    origin: gl.getUniformLocation(lightProgram, 'uMaterialOrigin'),
    worldSize: gl.getUniformLocation(lightProgram, 'uMaterialWorldSize'),
    step: gl.getUniformLocation(lightProgram, 'uMaterialStep'),
    maskOrigin: gl.getUniformLocation(lightProgram, 'uMaskOrigin'),
    maskSize: gl.getUniformLocation(lightProgram, 'uMaskWorldSize'),
    mode: gl.getUniformLocation(lightProgram, 'uMaskMode'),
    pressureTime: gl.getUniformLocation(lightProgram, 'uPressureTime'),
    debug: gl.getUniformLocation(lightProgram, 'uDebug'),
    pointer: gl.getUniformLocation(lightProgram, 'uPointer'),
    count: gl.getUniformLocation(lightProgram, 'uCount'),
    geo: gl.getUniformLocation(lightProgram, 'uGeo[0]'),
    color: gl.getUniformLocation(lightProgram, 'uColor[0]'),
    material: gl.getUniformLocation(lightProgram, 'uMaterial'),
    mask: gl.getUniformLocation(lightProgram, 'uMask'),
    emission: gl.getUniformLocation(lightProgram, 'uEmission'),
    emissionOrigin: gl.getUniformLocation(lightProgram, 'uEmissionOrigin'),
    emissionSize: gl.getUniformLocation(lightProgram, 'uEmissionWorldSize'),
    emissionEnabled: gl.getUniformLocation(lightProgram, 'uEmissionEnabled'),
    stoneEnabled: gl.getUniformLocation(lightProgram, 'uStoneEnabled'),
    shadowsEnabled: gl.getUniformLocation(lightProgram, 'uShadowsEnabled'),
    rockDetail: gl.getUniformLocation(lightProgram, 'uRockGrain'),
    rockDetailReady: gl.getUniformLocation(lightProgram, 'uRockReady'),
    depths: gl.getUniformLocation(lightProgram, 'uDepths'),
    depthCount: gl.getUniformLocation(lightProgram, 'uDepthCount'),
    atlas: gl.getUniformLocation(lightProgram, 'uAtlas'),
    atlasEnabled: gl.getUniformLocation(lightProgram, 'uAtlasEnabled'),
  };
  const filter = {
    material: gl.getUniformLocation(filterProgram, 'uRawMaterial'),
    texel: gl.getUniformLocation(filterProgram, 'uTexel'),
  };
  gl.useProgram(fieldProgram);
  gl.uniform1i(field.grain, mineTextureUnits.grain);
  gl.useProgram(filterProgram);
  gl.uniform1i(filter.material, mineTextureUnits.rawField);
  gl.useProgram(lightProgram);
  gl.uniform1i(light.artwork, mineTextureUnits.grain);
  gl.uniform1i(light.material, mineTextureUnits.field);
  gl.uniform1i(light.mask, mineTextureUnits.mask);
  gl.uniform1i(light.emission, mineTextureUnits.emission);
  gl.uniform1i(light.rockDetail, mineTextureUnits.rock);
  gl.uniform1i(light.depths, mineTextureUnits.depths);
  gl.uniform1i(light.atlas, mineTextureUnits.atlas);
  function bind(handle: WebGLProgram, position: number): void {
    gl.useProgram(handle);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  }
  return {
    framebuffer,
    field,
    filter,
    light,
    bindField: () => bind(fieldProgram, fieldPosition),
    bindFilter: () => bind(filterProgram, filterPosition),
    bindLighting: () => bind(lightProgram, lightPosition),
    dispose,
  };
}

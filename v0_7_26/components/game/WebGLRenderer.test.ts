import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

describe('WebGLRenderer texture loading', () => {
  const originalImage = global.Image;
  const originalDocument = global.document;
  const originalRaf = global.requestAnimationFrame;
  const originalCancelRaf = global.cancelAnimationFrame;
  const originalWindow = global.window;
  let drawImageSpy: ReturnType<typeof vi.fn>;
  // The GL mock every canvas currently hands out. Held at describe scope (rather
  // than as a beforeEach local) so a test can retire the live context and install
  // a brand new one, which is what sharedGL's rebuild path really does.
  let currentGl: WebGL2RenderingContext;
  let makeGl: () => WebGL2RenderingContext;
  // Listeners the renderer registers on the master canvas, keyed by event type,
  // so a test can fire webglcontextlost / webglcontextrestored as the browser would.
  let canvasListeners: Record<string, ((e: Event) => void)[]>;
  // Timer ids standing in for queued animation frames, cleared between tests.
  let pendingFrames: ReturnType<typeof setTimeout>[] = [];

  /** Fire a captured canvas event, standing in for the browser dispatching it. */
  const fireCanvasEvent = (type: string): void => {
    for (const cb of canvasListeners[type] ?? []) {
      cb({ preventDefault: () => {} } as unknown as Event);
    }
  };

  beforeEach(() => {
    // WebGLRenderer and sharedGL hold module-level GL state (avatarGl, glCtx).
    // Reset modules so each test re-imports them fresh and binds to this test's
    // gl mock, rather than inheriting the previous test's context.
    vi.resetModules();
    drawImageSpy = vi.fn();
    canvasListeners = {};

    makeGl = () =>
      ({
        VERTEX_SHADER: 1,
        FRAGMENT_SHADER: 2,
        COMPILE_STATUS: 3,
        LINK_STATUS: 4,
        ARRAY_BUFFER: 5,
        STATIC_DRAW: 6,
        BLEND: 7,
        ONE: 8,
        ONE_MINUS_SRC_ALPHA: 9,
        TEXTURE_2D: 10,
        UNPACK_PREMULTIPLY_ALPHA_WEBGL: 11,
        UNPACK_FLIP_Y_WEBGL: 24,
        RGBA: 12,
        UNSIGNED_BYTE: 13,
        TEXTURE_WRAP_S: 14,
        TEXTURE_WRAP_T: 15,
        CLAMP_TO_EDGE: 16,
        TEXTURE_MIN_FILTER: 17,
        TEXTURE_MAG_FILTER: 18,
        LINEAR: 19,
        LINEAR_MIPMAP_LINEAR: 25,
        TEXTURE0: 20,
        TEXTURE1: 21,
        COLOR_BUFFER_BIT: 22,
        TRIANGLES: 23,
        createShader: vi.fn(() => ({})),
        shaderSource: vi.fn(),
        compileShader: vi.fn(),
        getShaderParameter: vi.fn(() => true),
        getShaderInfoLog: vi.fn(() => ''),
        deleteShader: vi.fn(),
        createProgram: vi.fn(() => ({})),
        attachShader: vi.fn(),
        bindAttribLocation: vi.fn(),
        linkProgram: vi.fn(),
        getProgramParameter: vi.fn(() => true),
        getProgramInfoLog: vi.fn(() => ''),
        deleteProgram: vi.fn(),
        useProgram: vi.fn(),
        uniform1i: vi.fn(),
        getUniformLocation: vi.fn(() => ({})),
        createVertexArray: vi.fn(() => ({})),
        deleteVertexArray: vi.fn(),
        createBuffer: vi.fn(() => ({})),
        bindVertexArray: vi.fn(),
        bindBuffer: vi.fn(),
        bufferData: vi.fn(),
        enableVertexAttribArray: vi.fn(),
        vertexAttribPointer: vi.fn(),
        enable: vi.fn(),
        disable: vi.fn(),
        scissor: vi.fn(),
        blendFunc: vi.fn(),
        createTexture: vi.fn(() => ({})),
        bindTexture: vi.fn(),
        pixelStorei: vi.fn(),
        texImage2D: vi.fn(),
        texParameteri: vi.fn(),
        generateMipmap: vi.fn(),
        viewport: vi.fn(),
        activeTexture: vi.fn(),
        uniform1f: vi.fn(),
        clearColor: vi.fn(),
        clear: vi.fn(),
        drawArrays: vi.fn(),
        deleteTexture: vi.fn(),
        isContextLost: vi.fn(() => false),
      }) as unknown as WebGL2RenderingContext;
    currentGl = makeGl();

    const createCanvas = () =>
      ({
        width: 32,
        height: 32,
        style: {},
        addEventListener: vi.fn((type: string, cb: (e: Event) => void) => {
          canvasListeners[type] = [...(canvasListeners[type] ?? []), cb];
        }),
        removeEventListener: vi.fn((type: string, cb: (e: Event) => void) => {
          canvasListeners[type] = (canvasListeners[type] ?? []).filter(
            (listener) => listener !== cb,
          );
        }),
        getContext: vi.fn((kind: string) => {
          if (kind === '2d') {
            return {
              clearRect: vi.fn(),
              drawImage: drawImageSpy,
            } as unknown as CanvasRenderingContext2D;
          }
          if (kind === 'webgl2') {
            return currentGl;
          }
          return null;
        }),
      }) as unknown as HTMLCanvasElement;

    global.document = {
      visibilityState: 'visible',
      body: {
        appendChild: vi.fn(),
        removeChild: vi.fn(),
      },
      createElement: vi.fn((tag: string) => {
        if (tag === 'canvas') return createCanvas();
        return {};
      }),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    } as unknown as Document;

    class MockImage {
      static attempts = 0;
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      naturalWidth = 64;
      naturalHeight = 64;
      crossOrigin: string | null = null;

      set src(_value: string) {
        MockImage.attempts += 1;
        if (MockImage.attempts === 1) {
          setTimeout(() => this.onerror?.(), 0);
          return;
        }
        setTimeout(() => this.onload?.(), 0);
      }
    }

    global.Image = MockImage as unknown as typeof Image;
    // sharedGL re-arms its loop from inside the frame callback, so a frame can
    // still be queued when the test ends. Track the timers and clear them in
    // afterEach, otherwise one fires against the restored (undefined in the node
    // environment) requestAnimationFrame and throws outside any test.
    pendingFrames = [];
    global.requestAnimationFrame = ((cb: FrameRequestCallback) => {
      const id = setTimeout(() => cb(performance.now()), 16);
      pendingFrames.push(id);
      return id;
    }) as unknown as typeof requestAnimationFrame;
    global.cancelAnimationFrame = ((id: number) => clearTimeout(id)) as typeof cancelAnimationFrame;
    // The shared master canvas in sharedGL is sized to window.innerWidth /
    // innerHeight on first registration so the first frame never clears+resizes
    // the GL buffer. With the node test environment `window` is undefined, so
    // stub a sane viewport here.
    global.window = {
      devicePixelRatio: 1,
      innerWidth: 1024,
      innerHeight: 768,
    } as unknown as Window & typeof globalThis;
  });

  afterEach(() => {
    for (const id of pendingFrames) clearTimeout(id);
    pendingFrames = [];
    global.Image = originalImage;
    global.document = originalDocument;
    global.requestAnimationFrame = originalRaf;
    global.cancelAnimationFrame = originalCancelRaf;
    global.window = originalWindow;
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('decodes encoded textures asynchronously with the avatar alpha convention and closes each bitmap', async () => {
    const bitmap = { width: 128, height: 64, close: vi.fn() };
    const blob = new Blob(['encoded sprite']);
    const decode = vi.fn(async () => bitmap);
    vi.stubGlobal('createImageBitmap', decode);
    const fetchTexture = vi.fn(async () => ({ ok: true, blob: async () => blob }));
    vi.stubGlobal('fetch', fetchTexture);
    const { registerShaderCanvas } = await import('./WebGLRenderer');
    const url = '/assets/AsyncPose.webp';
    const first = registerShaderCanvas(document.createElement('canvas'), url, [url]);
    const second = registerShaderCanvas(document.createElement('canvas'), url, [url]);
    await vi.waitFor(() => expect(currentGl.texImage2D).toHaveBeenCalledTimes(1));
    expect(fetchTexture).toHaveBeenCalledOnce();
    expect(decode).toHaveBeenCalledWith(blob, {
      premultiplyAlpha: 'premultiply',
      imageOrientation: 'none',
    });
    expect(vi.mocked(currentGl.texImage2D).mock.calls[0]?.[5]).toBe(bitmap);
    expect(bitmap.close).toHaveBeenCalledOnce();
    first?.dispose();
    expect(currentGl.deleteTexture).not.toHaveBeenCalled();
    second?.dispose();
    expect(currentGl.deleteTexture).toHaveBeenCalledOnce();
  });

  it('retries a failed asynchronous decode and still paints the active avatar', async () => {
    const bitmap = { width: 64, height: 64, close: vi.fn() };
    const decode = vi
      .fn()
      .mockRejectedValueOnce(new Error('Transient decode failure'))
      .mockResolvedValue(bitmap);
    vi.stubGlobal('createImageBitmap', decode);
    vi.stubGlobal('fetch', async () => ({ ok: true, blob: async () => new Blob() }));
    const { registerShaderCanvas } = await import('./WebGLRenderer');
    const failed = vi.fn();
    const reg = registerShaderCanvas(
      document.createElement('canvas'),
      '/retry.webp',
      ['/retry.webp'],
      failed,
    );
    await vi.waitFor(() => expect(currentGl.texImage2D).toHaveBeenCalledOnce());
    expect(decode).toHaveBeenCalledTimes(2);
    expect(bitmap.close).toHaveBeenCalledOnce();
    expect(failed).not.toHaveBeenCalled();
    reg?.dispose();
  });

  it('preloads player poses before the first avatar and reuses them across screen unmounts', async () => {
    const decode = vi.fn(async () => ({ width: 64, height: 64, close: vi.fn() }));
    vi.stubGlobal('createImageBitmap', decode);
    const fetchTexture = vi.fn(async () => ({ ok: true, blob: async () => new Blob() }));
    vi.stubGlobal('fetch', fetchTexture);
    const { registerShaderCanvas, setPreloadedAvatarTextures } = await import('./WebGLRenderer');
    const idle = 'customimg://idle.webp';
    const attack = 'customimg://attack.webp';
    setPreloadedAvatarTextures([idle, attack]);
    expect(fetchTexture).not.toHaveBeenCalled();

    const first = registerShaderCanvas(document.createElement('canvas'), idle, [idle]);
    await vi.waitFor(() => expect(currentGl.texImage2D).toHaveBeenCalledTimes(2));
    first?.dispose();
    expect(currentGl.deleteTexture).not.toHaveBeenCalled();

    const second = registerShaderCanvas(document.createElement('canvas'), attack, [idle, attack]);
    await vi.waitFor(() => expect(drawImageSpy).toHaveBeenCalled());
    expect(fetchTexture).toHaveBeenCalledTimes(2);
    expect(decode).toHaveBeenCalledTimes(2);

    setPreloadedAvatarTextures([]);
    expect(currentGl.deleteTexture).not.toHaveBeenCalled();
    second?.dispose();
    expect(currentGl.deleteTexture).toHaveBeenCalledTimes(2);
  });

  it('releases replaced preloads even when their decoding is still in flight', async () => {
    let finishDecode: (() => void) | undefined;
    vi.stubGlobal(
      'createImageBitmap',
      () =>
        new Promise((resolve) => {
          finishDecode = () => resolve({ width: 64, height: 64, close: vi.fn() });
        }),
    );
    vi.stubGlobal('fetch', async () => ({ ok: true, blob: async () => new Blob() }));
    const { registerShaderCanvas, setPreloadedAvatarTextures } = await import('./WebGLRenderer');
    const url = 'customimg://previous-player.webp';
    setPreloadedAvatarTextures([url]);
    const reg = registerShaderCanvas(document.createElement('canvas'), url, [url]);
    await vi.waitFor(() => expect(finishDecode).toBeDefined());
    reg?.dispose();
    setPreloadedAvatarTextures([]);
    finishDecode?.();
    await vi.waitFor(() => expect(currentGl.deleteTexture).toHaveBeenCalledOnce());
  });

  it('rebuilds preloaded inactive poses after context restoration', async () => {
    vi.stubGlobal('createImageBitmap', async () => ({ width: 64, height: 64, close: vi.fn() }));
    vi.stubGlobal('fetch', async () => ({ ok: true, blob: async () => new Blob() }));
    const { registerShaderCanvas, setPreloadedAvatarTextures } = await import('./WebGLRenderer');
    const idle = 'customimg://idle.webp';
    setPreloadedAvatarTextures([idle, 'customimg://crafting.webp']);
    const reg = registerShaderCanvas(document.createElement('canvas'), idle, [idle]);
    await vi.waitFor(() => expect(currentGl.texImage2D).toHaveBeenCalledTimes(2));
    vi.mocked(currentGl.texImage2D).mockClear();
    fireCanvasEvent('webglcontextlost');
    fireCanvasEvent('webglcontextrestored');
    await vi.waitFor(() => expect(currentGl.texImage2D).toHaveBeenCalledTimes(2));
    reg?.dispose();
    expect(currentGl.deleteTexture).not.toHaveBeenCalled();
    setPreloadedAvatarTextures([]);
    expect(currentGl.deleteTexture).toHaveBeenCalledTimes(2);
  });

  it('closes decoded bitmaps and deletes textures if their avatar disappeared during decoding', async () => {
    const bitmap = { width: 64, height: 64, close: vi.fn() };
    let finishDecode: ((image: typeof bitmap) => void) | undefined;
    vi.stubGlobal(
      'createImageBitmap',
      () =>
        new Promise<typeof bitmap>((resolve) => {
          finishDecode = resolve;
        }),
    );
    vi.stubGlobal('fetch', async () => ({ ok: true, blob: async () => new Blob() }));
    const { registerShaderCanvas } = await import('./WebGLRenderer');
    const reg = registerShaderCanvas(document.createElement('canvas'), '/pending.webp', [
      '/pending.webp',
    ]);
    await vi.waitFor(() => expect(finishDecode).toBeDefined());
    reg?.dispose();
    finishDecode?.(bitmap);
    await vi.waitFor(() => expect(bitmap.close).toHaveBeenCalledOnce());
    expect(currentGl.deleteTexture).toHaveBeenCalledOnce();
  });

  it('releases textures whose avatar unmounts before loading finishes', async () => {
    const { registerShaderCanvas } = await import('./WebGLRenderer');
    const reg = registerShaderCanvas(document.createElement('canvas'), '/assets/Early.png', [
      '/assets/Early.png',
      '/assets/EarlyAttack.png',
    ]);
    expect(reg).not.toBeNull();
    reg?.dispose();

    // Includes the initial image's transient failure and scheduled retry.
    await new Promise((resolve) => setTimeout(resolve, 200));

    expect(currentGl.createTexture).toHaveBeenCalledTimes(2);
    expect(currentGl.deleteTexture).toHaveBeenCalledTimes(2);
  });

  it('keeps an in-flight shared texture until its remaining avatar unmounts', async () => {
    const { registerShaderCanvas } = await import('./WebGLRenderer');
    const url = '/assets/SharedPending.png';
    const first = registerShaderCanvas(document.createElement('canvas'), url, [url]);
    const second = registerShaderCanvas(document.createElement('canvas'), url, [url]);
    first?.dispose();

    await new Promise((resolve) => setTimeout(resolve, 200));
    expect(currentGl.deleteTexture).not.toHaveBeenCalled();
    expect(drawImageSpy).toHaveBeenCalled();

    second?.dispose();
    expect(currentGl.deleteTexture).toHaveBeenCalledTimes(1);
  });

  it('recovers from a transient first image load error', async () => {
    const { registerShaderCanvas } = await import('./WebGLRenderer');

    const displayCanvas = document.createElement('canvas') as HTMLCanvasElement;
    const reg = registerShaderCanvas(displayCanvas, '/assets/WickLord.png', ['/assets/WickLord.png']);
    expect(reg).not.toBeNull();

    // The first load attempt fails immediately, then the renderer schedules a
    // retry after TEXTURE_RETRY_DELAYS_MS[0] (120ms). Wait long enough for the
    // retry to fire, the second load to succeed, and drawImage to be called.
    await new Promise((resolve) => setTimeout(resolve, 200));

    expect(drawImageSpy).toHaveBeenCalled();
    reg?.dispose();
  });

  it('uploads avatar textures with flip-Y explicitly disabled (immune to shared-context leaks)', async () => {
    const { registerShaderCanvas } = await import('./WebGLRenderer');

    // Grab the same gl mock the renderer uses so we can inspect pixelStorei calls.
    const sharedCanvas = document.createElement('canvas') as HTMLCanvasElement;
    const gl = sharedCanvas.getContext('webgl2') as unknown as WebGL2RenderingContext;
    const pixelStorei = gl.pixelStorei as unknown as ReturnType<typeof vi.fn>;
    const FLIP_Y = (gl as unknown as { UNPACK_FLIP_Y_WEBGL: number }).UNPACK_FLIP_Y_WEBGL;

    const displayCanvas = document.createElement('canvas') as HTMLCanvasElement;
    const reg = registerShaderCanvas(displayCanvas, '/assets/Hero.png', ['/assets/Hero.png']);
    expect(reg).not.toBeNull();

    // First load errors then a retry succeeds and the texture is uploaded.
    await new Promise((resolve) => setTimeout(resolve, 200));

    // The avatar upload must NOT rely on the shared context's default flip-Y
    // state: another effect (e.g. SpeciesUnveilShader) can leave UNPACK_FLIP_Y
    // set to true, which would double-flip the avatar upside down. The upload
    // must set it to false itself before texImage2D.
    expect(pixelStorei).toHaveBeenCalledWith(FLIP_Y, false);
    reg?.dispose();
  });

  it('rebuilds its textures after the shared context is lost and restored', async () => {
    const { registerShaderCanvas } = await import('./WebGLRenderer');

    const displayCanvas = document.createElement('canvas') as HTMLCanvasElement;
    const reg = registerShaderCanvas(displayCanvas, '/assets/Lost.png', ['/assets/Lost.png']);
    expect(reg).not.toBeNull();
    await new Promise((resolve) => setTimeout(resolve, 200));

    const texImage2D = currentGl.texImage2D as unknown as ReturnType<typeof vi.fn>;
    expect(texImage2D).toHaveBeenCalled();
    texImage2D.mockClear();

    // webglcontextrestored hands back the SAME context object with every program,
    // buffer and texture inside it dead. The renderer cannot tell that from the
    // object alone, so unless the loss itself invalidates its cache it keeps
    // drawing with dead texture handles and every avatar stays blank.
    fireCanvasEvent('webglcontextlost');
    fireCanvasEvent('webglcontextrestored');
    await new Promise((resolve) => setTimeout(resolve, 300));

    expect(texImage2D).toHaveBeenCalled();
    reg?.dispose();
  });

  it('tells context-state subscribers about a loss so they can fall back', async () => {
    const { registerShaderCanvas, subscribeContextState } = await import('./WebGLRenderer');

    const onLost = vi.fn();
    const onRestored = vi.fn();
    const unsubscribe = subscribeContextState({ onLost, onRestored });

    const displayCanvas = document.createElement('canvas') as HTMLCanvasElement;
    const reg = registerShaderCanvas(displayCanvas, '/assets/Fallback.png', [
      '/assets/Fallback.png',
    ]);
    expect(reg).not.toBeNull();
    await new Promise((resolve) => setTimeout(resolve, 200));

    // While the context is down the canvas can never repaint, so AvatarCanvas has
    // to be told to show its static <img> rather than leave a dead canvas up.
    fireCanvasEvent('webglcontextlost');
    expect(onLost).toHaveBeenCalledTimes(1);

    fireCanvasEvent('webglcontextrestored');
    await new Promise((resolve) => setTimeout(resolve, 300));
    expect(onRestored).toHaveBeenCalledTimes(1);

    unsubscribe();
    reg?.dispose();
  });

  it('keeps a shared texture alive when one avatar disposes after a context rebuild', async () => {
    const { registerShaderCanvas } = await import('./WebGLRenderer');

    // Two avatars on the same pose image, e.g. a player and a party lifeform that
    // share a sprite. They share one ref-counted texture.
    const url = '/assets/Twin.png';
    const first = registerShaderCanvas(
      document.createElement('canvas') as HTMLCanvasElement,
      url,
      [url],
    );
    const second = registerShaderCanvas(
      document.createElement('canvas') as HTMLCanvasElement,
      url,
      [url],
    );
    await new Promise((resolve) => setTimeout(resolve, 200));

    // Some drivers drop the context without ever firing webglcontextlost, so the
    // next registration is what notices and rebuilds onto a brand new context.
    (currentGl.isContextLost as unknown as ReturnType<typeof vi.fn>).mockReturnValue(true);
    currentGl = makeGl();
    const third = registerShaderCanvas(
      document.createElement('canvas') as HTMLCanvasElement,
      url,
      [url],
    );
    await new Promise((resolve) => setTimeout(resolve, 400));

    // The rebuild restarted every texture's ref count, so the ownership records
    // have to restart with it. If they don't, this dispose takes the shared count
    // below zero and deletes the texture the other two are still drawing with.
    const deleteTexture = currentGl.deleteTexture as unknown as ReturnType<typeof vi.fn>;
    first?.dispose();
    expect(deleteTexture).not.toHaveBeenCalled();

    second?.dispose();
    third?.dispose();
  });

  it('retains idle frames and resumes rendering for pose crossfades', async () => {
    const { registerShaderCanvas } = await import('./WebGLRenderer');
    const idle = '/assets/Idle.png';
    const attack = '/assets/Attack.png';
    const reg = registerShaderCanvas(document.createElement('canvas'), idle, [idle, attack]);
    await new Promise((resolve) => setTimeout(resolve, 200));
    const idleCount = drawImageSpy.mock.calls.length;
    expect(idleCount).toBeGreaterThan(0);
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(drawImageSpy).toHaveBeenCalledTimes(idleCount);

    reg?.setImage(attack, 40);
    await new Promise((resolve) => setTimeout(resolve, 100));
    const attackCount = drawImageSpy.mock.calls.length;
    expect(attackCount).toBeGreaterThan(idleCount);
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(drawImageSpy).toHaveBeenCalledTimes(attackCount);
    reg?.dispose();
  });

  it('animates shader effects and retains the base frame after removing them', async () => {
    const { registerShaderCanvas } = await import('./WebGLRenderer');
    const url = '/assets/Effect.png';
    const reg = registerShaderCanvas(document.createElement('canvas'), url, [url]);
    await new Promise((resolve) => setTimeout(resolve, 200));
    const idleCount = drawImageSpy.mock.calls.length;
    reg?.setEffect('glitch');
    await new Promise((resolve) => setTimeout(resolve, 70));
    expect(drawImageSpy.mock.calls.length).toBeGreaterThan(idleCount + 1);
    reg?.setEffect(null);
    await new Promise((resolve) => setTimeout(resolve, 50));
    const stoppedCount = drawImageSpy.mock.calls.length;
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(drawImageSpy).toHaveBeenCalledTimes(stoppedCount);
    reg?.dispose();
  });

  it('repaints an idle canvas after resizing', async () => {
    const { registerShaderCanvas } = await import('./WebGLRenderer');
    const url = '/assets/Resize.png';
    const canvas = document.createElement('canvas');
    const reg = registerShaderCanvas(canvas, url, [url]);
    await new Promise((resolve) => setTimeout(resolve, 200));
    const idleCount = drawImageSpy.mock.calls.length;
    reg?.resize(64, 48);
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(canvas.width).toBe(64);
    expect(canvas.height).toBe(48);
    expect(drawImageSpy).toHaveBeenCalledTimes(idleCount + 1);
    reg?.dispose();
  });

  it('keeps idle avatars cached alongside continuously rendering effects', async () => {
    const { registerShaderCanvas } = await import('./WebGLRenderer');
    const { registerSharedGLEffect } = await import('../contexts/vfx/sharedGL');
    const url = '/assets/Mixed.png';
    const avatar = registerShaderCanvas(document.createElement('canvas'), url, [url]);
    await new Promise((resolve) => setTimeout(resolve, 200));
    const avatarDraw = vi.mocked(currentGl.drawArrays);
    avatarDraw.mockClear();
    const effectDraw = vi.fn();
    const effect = registerSharedGLEffect(document.createElement('canvas'), {
      key: 'continuous-test',
      fragSrc: 'void main() { gl_FragColor = vec4(1.0); }',
      setup: () => null,
      render: effectDraw,
    });
    await new Promise((resolve) => setTimeout(resolve, 70));
    expect(effectDraw.mock.calls.length).toBeGreaterThan(1);
    expect(avatarDraw).not.toHaveBeenCalled();
    effect?.dispose();
    avatar?.dispose();
  });

  it('repaints after display context restoration and removes its recovery listener on disposal', async () => {
    const { registerShaderCanvas } = await import('./WebGLRenderer');
    const url = '/assets/DisplayRestore.png';
    const reg = registerShaderCanvas(document.createElement('canvas'), url, [url]);
    await new Promise((resolve) => setTimeout(resolve, 200));
    const idleCount = drawImageSpy.mock.calls.length;
    fireCanvasEvent('contextrestored');
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(drawImageSpy).toHaveBeenCalledTimes(idleCount + 1);

    reg?.dispose();
    expect(canvasListeners.contextrestored).toHaveLength(0);
    fireCanvasEvent('contextrestored');
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(drawImageSpy).toHaveBeenCalledTimes(idleCount + 1);
  });
});

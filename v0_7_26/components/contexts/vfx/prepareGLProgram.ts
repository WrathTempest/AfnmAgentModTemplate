export interface GLProgramPreparation {
  ready: Promise<WebGLProgram | null>;
  /** Reuse an in-flight compilation when a synchronous consumer needs it now. */
  complete: () => WebGLProgram | null;
}

/** Submit both shaders before checking status, allowing the driver to compile in parallel. */
export function startGLProgram(
  gl: WebGL2RenderingContext,
  vertexSource: string,
  fragmentSource: string,
  signal: AbortSignal,
  deferStatus = true,
): GLProgramPreparation | null {
  if (signal.aborted || gl.isContextLost()) return null;
  const vertex = gl.createShader(gl.VERTEX_SHADER);
  const fragment = gl.createShader(gl.FRAGMENT_SHADER);
  const program = gl.createProgram();
  if (!vertex || !fragment || !program) {
    if (vertex) gl.deleteShader(vertex);
    if (fragment) gl.deleteShader(fragment);
    if (program) gl.deleteProgram(program);
    return null;
  }
  gl.shaderSource(vertex, vertexSource);
  gl.shaderSource(fragment, fragmentSource);
  gl.compileShader(vertex);
  gl.compileShader(fragment);
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  const parallel: KHR_parallel_shader_compile | null = deferStatus
    ? gl.getExtension('KHR_parallel_shader_compile')
    : null;
  let frame = 0;
  let settled = false;
  let result: WebGLProgram | null = null;
  let complete: () => WebGLProgram | null = () => null;
  const ready = new Promise<WebGLProgram | null>((resolve) => {
    const finish = (linked: boolean): WebGLProgram | null => {
      if (settled) return result;
      settled = true;
      cancelAnimationFrame(frame);
      signal.removeEventListener('abort', abort);
      if (!linked) gl.deleteProgram(program);
      result = linked ? program : null;
      resolve(result);
      return result;
    };
    function abort() {
      finish(false);
    }
    complete = () => {
      if (settled) return result;
      if (signal.aborted || gl.isContextLost()) return finish(false);
      const linked = Boolean(gl.getProgramParameter(program, gl.LINK_STATUS));
      if (!linked) console.error('Shader linking failed:', gl.getProgramInfoLog(program));
      return finish(linked);
    };
    const poll = () => {
      if (signal.aborted || gl.isContextLost()) {
        finish(false);
      } else if (parallel && !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR)) {
        frame = requestAnimationFrame(poll);
      } else {
        complete();
      }
    };
    signal.addEventListener('abort', abort, { once: true });
    // Without the extension the status query may still block, but never run it
    // inside the React mount/commit task.
    if (deferStatus) frame = requestAnimationFrame(poll);
  });
  return { ready, complete: () => complete() };
}

/** Link in the driver, then poll completion without synchronously waiting on shaders. */
export function prepareGLProgram(
  gl: WebGL2RenderingContext,
  vertexSource: string,
  fragmentSource: string,
  signal: AbortSignal,
): Promise<WebGLProgram | null> {
  return startGLProgram(gl, vertexSource, fragmentSource, signal)?.ready ?? Promise.resolve(null);
}

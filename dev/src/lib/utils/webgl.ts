/**
 * WebGL utility functions for FramerFX effects
 */

/**
 * Creates a WebGL rendering context from a canvas element
 */
export function createWebGLContext(
  canvas: HTMLCanvasElement
): WebGLRenderingContext | null {
  const options: WebGLContextAttributes = {
    alpha: true,
    antialias: true,
    premultipliedAlpha: false,
    preserveDrawingBuffer: false,
  };

  let gl = canvas.getContext("webgl", options) as WebGLRenderingContext | null;

  if (!gl) {
    gl = canvas.getContext(
      "experimental-webgl",
      options
    ) as WebGLRenderingContext | null;
  }

  return gl;
}

/**
 * Creates a WebGL2 rendering context from a canvas element
 */
export function createWebGL2Context(
  canvas: HTMLCanvasElement
): WebGL2RenderingContext | null {
  const options: WebGLContextAttributes = {
    alpha: true,
    antialias: true,
    premultipliedAlpha: false,
    preserveDrawingBuffer: false,
  };

  return canvas.getContext("webgl2", options) as WebGL2RenderingContext | null;
}

/**
 * Compiles a shader from source
 */
export function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;

  gl.shaderSource(shader, source);
  gl.compileShader(shader);

  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.error("Shader compile error:", gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
    return null;
  }

  return shader;
}

/**
 * Creates a shader program from vertex and fragment shader sources
 */
export function createShaderProgram(
  gl: WebGLRenderingContext,
  vertexSource: string,
  fragmentSource: string
): WebGLProgram | null {
  const vertexShader = compileShader(gl, gl.VERTEX_SHADER, vertexSource);
  const fragmentShader = compileShader(gl, gl.FRAGMENT_SHADER, fragmentSource);

  if (!vertexShader || !fragmentShader) return null;

  const program = gl.createProgram();
  if (!program) return null;

  gl.attachShader(program, vertexShader);
  gl.attachShader(program, fragmentShader);
  gl.linkProgram(program);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error("Program link error:", gl.getProgramInfoLog(program));
    gl.deleteProgram(program);
    return null;
  }

  // Clean up shaders after linking
  gl.deleteShader(vertexShader);
  gl.deleteShader(fragmentShader);

  return program;
}

/**
 * Resizes canvas to match its display size
 * Returns true if the canvas was resized
 */
export function resizeCanvasToDisplaySize(
  canvas: HTMLCanvasElement,
  multiplier = 1
): boolean {
  const width = Math.floor(canvas.clientWidth * multiplier);
  const height = Math.floor(canvas.clientHeight * multiplier);

  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
    return true;
  }

  return false;
}

/**
 * Creates a full-screen quad buffer for fragment shader effects
 */
export function createFullScreenQuad(gl: WebGLRenderingContext): WebGLBuffer | null {
  const buffer = gl.createBuffer();
  if (!buffer) return null;

  // Two triangles covering the entire screen
  const vertices = new Float32Array([
    -1, -1,
     1, -1,
    -1,  1,
    -1,  1,
     1, -1,
     1,  1,
  ]);

  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);

  return buffer;
}

/**
 * Sets up a vertex attribute for the full-screen quad
 */
export function setupQuadAttribute(
  gl: WebGLRenderingContext,
  program: WebGLProgram,
  attributeName: string,
  buffer: WebGLBuffer
): void {
  const location = gl.getAttribLocation(program, attributeName);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.enableVertexAttribArray(location);
  gl.vertexAttribPointer(location, 2, gl.FLOAT, false, 0, 0);
}

/**
 * Animation loop helper with start/stop controls
 */
export interface AnimationLoop {
  start: () => void;
  stop: () => void;
  isRunning: () => boolean;
}

export function createAnimationLoop(
  callback: (time: number, deltaTime: number) => void
): AnimationLoop {
  let animationId: number | null = null;
  let lastTime = 0;
  let running = false;

  const loop = (time: number) => {
    if (!running) return;

    const deltaTime = lastTime ? time - lastTime : 16.67;
    lastTime = time;

    callback(time, deltaTime);
    animationId = requestAnimationFrame(loop);
  };

  return {
    start: () => {
      if (running) return;
      running = true;
      lastTime = 0;
      animationId = requestAnimationFrame(loop);
    },
    stop: () => {
      running = false;
      if (animationId !== null) {
        cancelAnimationFrame(animationId);
        animationId = null;
      }
    },
    isRunning: () => running,
  };
}

/**
 * Gets uniform locations for a shader program
 */
export function getUniformLocations<T extends string>(
  gl: WebGLRenderingContext,
  program: WebGLProgram,
  names: T[]
): Record<T, WebGLUniformLocation | null> {
  const locations = {} as Record<T, WebGLUniformLocation | null>;
  for (const name of names) {
    locations[name] = gl.getUniformLocation(program, name);
  }
  return locations;
}

/**
 * Basic vertex shader for full-screen effects
 */
export const BASIC_VERTEX_SHADER = `
attribute vec2 a_position;
varying vec2 v_uv;

void main() {
  v_uv = (a_position + 1.0) * 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

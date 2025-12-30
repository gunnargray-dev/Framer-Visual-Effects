import { useEffect, useRef, useCallback, useState } from "react";
import {
  createWebGLContext,
  createShaderProgram,
  resizeCanvasToDisplaySize,
  createFullScreenQuad,
  setupQuadAttribute,
  createAnimationLoop,
  getUniformLocations,
  BASIC_VERTEX_SHADER,
} from "../../lib/utils/webgl";
import { normalizeColor } from "../../lib/utils/color";
import { prefersReducedMotion } from "../../lib/utils/animation";
import { noiseLibrary } from "../../lib/shaders/noise";

export interface StripeMeshGradientProps {
  color1?: string;
  color2?: string;
  color3?: string;
  color4?: string;
  speed?: number;
  amplitude?: number;
  density?: number;
  seed?: number;
  animate?: boolean;
  blur?: number;
  style?: React.CSSProperties;
  className?: string;
}

const FRAGMENT_SHADER = `
precision highp float;

varying vec2 v_uv;

uniform float u_time;
uniform float u_amplitude;
uniform float u_density;
uniform float u_seed;
uniform vec2 u_resolution;
uniform vec3 u_color1;
uniform vec3 u_color2;
uniform vec3 u_color3;
uniform vec3 u_color4;

${noiseLibrary}

void main() {
  vec2 uv = v_uv;

  // Scale UV based on amplitude
  vec2 scaledUV = uv * u_amplitude * 0.01;

  // Add time-based movement
  float time = u_time * 0.0005;

  // Create multiple noise layers for organic movement
  float n1 = snoise(vec3(scaledUV * u_density * 10.0 + u_seed, time * 0.5));
  float n2 = snoise(vec3(scaledUV * u_density * 8.0 + u_seed + 100.0, time * 0.3 + 50.0));
  float n3 = snoise(vec3(scaledUV * u_density * 6.0 + u_seed + 200.0, time * 0.4 + 100.0));
  float n4 = snoise(vec3(scaledUV * u_density * 12.0 + u_seed + 300.0, time * 0.6 + 150.0));

  // Create flowing distortion
  vec2 distortion = vec2(
    snoise(vec3(uv * 3.0 + u_seed, time * 0.2)),
    snoise(vec3(uv * 3.0 + u_seed + 500.0, time * 0.2 + 100.0))
  ) * 0.3;

  vec2 distortedUV = uv + distortion;

  // Calculate color weights based on position and noise
  float w1 = smoothstep(-0.5, 0.5, n1 + distortedUV.x - 0.5);
  float w2 = smoothstep(-0.5, 0.5, n2 - distortedUV.y + 0.5);
  float w3 = smoothstep(-0.5, 0.5, n3 + distortedUV.y - 0.3);
  float w4 = smoothstep(-0.5, 0.5, n4 - distortedUV.x + 0.7);

  // Normalize weights
  float totalWeight = w1 + w2 + w3 + w4;
  w1 /= totalWeight;
  w2 /= totalWeight;
  w3 /= totalWeight;
  w4 /= totalWeight;

  // Blend colors
  vec3 color = u_color1 * w1 + u_color2 * w2 + u_color3 * w3 + u_color4 * w4;

  // Add subtle brightness variation
  float brightness = 1.0 + snoise(vec3(uv * 2.0, time * 0.1)) * 0.1;
  color *= brightness;

  gl_FragColor = vec4(color, 1.0);
}
`;

export function StripeMeshGradient({
  color1 = "#a960ee",
  color2 = "#ff333d",
  color3 = "#90e0ff",
  color4 = "#ffcb57",
  speed = 0.8,
  amplitude = 320,
  density = 0.06,
  seed = 0,
  animate = true,
  blur = 0,
  style,
  className,
}: StripeMeshGradientProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const glRef = useRef<WebGLRenderingContext | null>(null);
  const programRef = useRef<WebGLProgram | null>(null);
  const uniformsRef = useRef<Record<string, WebGLUniformLocation | null>>({});
  const animationRef = useRef<ReturnType<typeof createAnimationLoop> | null>(null);
  const [isVisible, setIsVisible] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);

  // Check for reduced motion preference
  useEffect(() => {
    setReducedMotion(prefersReducedMotion());

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mediaQuery.addEventListener("change", handler);
    return () => mediaQuery.removeEventListener("change", handler);
  }, []);

  // Set up intersection observer for visibility
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
      },
      { threshold: 0.1 }
    );

    observer.observe(canvas);
    return () => observer.disconnect();
  }, []);

  // Initialize WebGL
  const initWebGL = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return false;

    const gl = createWebGLContext(canvas);
    if (!gl) {
      console.warn("WebGL not supported");
      return false;
    }

    const program = createShaderProgram(gl, BASIC_VERTEX_SHADER, FRAGMENT_SHADER);
    if (!program) {
      console.error("Failed to create shader program");
      return false;
    }

    // Set up geometry
    const quadBuffer = createFullScreenQuad(gl);
    if (!quadBuffer) return false;

    gl.useProgram(program);
    setupQuadAttribute(gl, program, "a_position", quadBuffer);

    // Get uniform locations
    const uniforms = getUniformLocations(gl, program, [
      "u_time",
      "u_amplitude",
      "u_density",
      "u_seed",
      "u_resolution",
      "u_color1",
      "u_color2",
      "u_color3",
      "u_color4",
    ]);

    glRef.current = gl;
    programRef.current = program;
    uniformsRef.current = uniforms;

    return true;
  }, []);

  // Render frame
  const render = useCallback(
    (time: number) => {
      const gl = glRef.current;
      const program = programRef.current;
      const uniforms = uniformsRef.current;
      const canvas = canvasRef.current;

      if (!gl || !program || !canvas) return;

      // Resize if needed
      if (resizeCanvasToDisplaySize(canvas, window.devicePixelRatio)) {
        gl.viewport(0, 0, canvas.width, canvas.height);
      }

      gl.useProgram(program);

      // Update uniforms
      const shouldAnimate = animate && !reducedMotion;
      gl.uniform1f(uniforms.u_time, shouldAnimate ? time * speed : 0);
      gl.uniform1f(uniforms.u_amplitude, amplitude);
      gl.uniform1f(uniforms.u_density, density);
      gl.uniform1f(uniforms.u_seed, seed);
      gl.uniform2f(uniforms.u_resolution, canvas.width, canvas.height);

      // Color uniforms
      const c1 = normalizeColor(color1);
      const c2 = normalizeColor(color2);
      const c3 = normalizeColor(color3);
      const c4 = normalizeColor(color4);

      gl.uniform3f(uniforms.u_color1, c1[0], c1[1], c1[2]);
      gl.uniform3f(uniforms.u_color2, c2[0], c2[1], c2[2]);
      gl.uniform3f(uniforms.u_color3, c3[0], c3[1], c3[2]);
      gl.uniform3f(uniforms.u_color4, c4[0], c4[1], c4[2]);

      // Draw
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    },
    [color1, color2, color3, color4, speed, amplitude, density, seed, animate, reducedMotion]
  );

  // Main effect
  useEffect(() => {
    if (!initWebGL()) return;

    const animation = createAnimationLoop((time) => {
      render(time);
    });

    animationRef.current = animation;

    if (isVisible && (animate || !animationRef.current.isRunning())) {
      animation.start();
      // Render at least one frame even if not animating
      if (!animate || reducedMotion) {
        render(0);
      }
    }

    return () => {
      animation.stop();
      // Clean up WebGL resources
      const gl = glRef.current;
      const program = programRef.current;
      if (gl && program) {
        gl.deleteProgram(program);
      }
    };
  }, [initWebGL, render, animate, isVisible, reducedMotion]);

  // Handle visibility changes
  useEffect(() => {
    const animation = animationRef.current;
    if (!animation) return;

    if (isVisible && animate && !reducedMotion) {
      animation.start();
    } else {
      animation.stop();
      // Render one frame when stopping
      render(0);
    }
  }, [isVisible, animate, reducedMotion, render]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      style={{
        width: "100%",
        height: "100%",
        display: "block",
        filter: blur > 0 ? `blur(${blur}px)` : undefined,
        ...style,
      }}
    />
  );
}

// Preset configurations
export const StripeMeshGradientPresets = {
  stripeClassic: {
    color1: "#a960ee",
    color2: "#ff333d",
    color3: "#90e0ff",
    color4: "#ffcb57",
  },
  ocean: {
    color1: "#0077be",
    color2: "#00a6a6",
    color3: "#7fcdcd",
    color4: "#e8f4f8",
  },
  sunset: {
    color1: "#ff6b35",
    color2: "#f7931e",
    color3: "#c05299",
    color4: "#1a1a2e",
  },
  forest: {
    color1: "#2d5016",
    color2: "#88c540",
    color3: "#20b2aa",
    color4: "#f5f5dc",
  },
  monochrome: {
    color1: "#000000",
    color2: "#333333",
    color3: "#999999",
    color4: "#ffffff",
  },
  aurora: {
    color1: "#00ff87",
    color2: "#60efff",
    color3: "#ff00ff",
    color4: "#0f0f23",
  },
};

export default StripeMeshGradient;

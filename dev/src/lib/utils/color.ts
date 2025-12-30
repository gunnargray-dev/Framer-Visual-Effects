/**
 * Color utility functions for FramerFX effects
 */

/**
 * Parses a CSS color string to RGB values (0-255)
 */
export function parseColor(color: string): [number, number, number] {
  // Handle hex colors
  if (color.startsWith("#")) {
    return parseHexColor(color);
  }

  // Handle rgb/rgba
  if (color.startsWith("rgb")) {
    return parseRgbColor(color);
  }

  // Handle hsl/hsla
  if (color.startsWith("hsl")) {
    return parseHslColor(color);
  }

  // Fallback: try to use browser's color parsing
  return parseViaCanvas(color);
}

/**
 * Parses a hex color string
 */
function parseHexColor(hex: string): [number, number, number] {
  // Remove # if present
  hex = hex.replace("#", "");

  // Handle shorthand hex (e.g., #fff)
  if (hex.length === 3) {
    hex = hex
      .split("")
      .map((c) => c + c)
      .join("");
  }

  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);

  return [r, g, b];
}

/**
 * Parses an rgb/rgba color string
 */
function parseRgbColor(rgb: string): [number, number, number] {
  const match = rgb.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
  if (match) {
    return [parseInt(match[1]), parseInt(match[2]), parseInt(match[3])];
  }
  return [0, 0, 0];
}

/**
 * Parses an hsl/hsla color string
 */
function parseHslColor(hsl: string): [number, number, number] {
  const match = hsl.match(/hsla?\((\d+),\s*(\d+)%?,\s*(\d+)%?/);
  if (match) {
    const h = parseInt(match[1]) / 360;
    const s = parseInt(match[2]) / 100;
    const l = parseInt(match[3]) / 100;
    return hslToRgb(h, s, l);
  }
  return [0, 0, 0];
}

/**
 * Converts HSL to RGB
 */
function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  let r, g, b;

  if (s === 0) {
    r = g = b = l;
  } else {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };

    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1 / 3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1 / 3);
  }

  return [Math.round(r * 255), Math.round(g * 255), Math.round(b * 255)];
}

/**
 * Parses a color using the browser's canvas API (handles named colors)
 */
function parseViaCanvas(color: string): [number, number, number] {
  if (typeof document === "undefined") {
    return [0, 0, 0];
  }

  const canvas = document.createElement("canvas");
  canvas.width = 1;
  canvas.height = 1;
  const ctx = canvas.getContext("2d");
  if (!ctx) return [0, 0, 0];

  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 1, 1);
  const data = ctx.getImageData(0, 0, 1, 1).data;
  return [data[0], data[1], data[2]];
}

/**
 * Normalizes RGB values to 0-1 range for shaders
 */
export function normalizeColor(color: string): [number, number, number] {
  const [r, g, b] = parseColor(color);
  return [r / 255, g / 255, b / 255];
}

/**
 * Converts RGB (0-255) to normalized (0-1)
 */
export function rgbToNormalized(
  r: number,
  g: number,
  b: number
): [number, number, number] {
  return [r / 255, g / 255, b / 255];
}

/**
 * Converts normalized (0-1) to RGB (0-255)
 */
export function normalizedToRgb(
  r: number,
  g: number,
  b: number
): [number, number, number] {
  return [Math.round(r * 255), Math.round(g * 255), Math.round(b * 255)];
}

/**
 * Converts RGB to hex string
 */
export function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (n: number) => {
    const hex = Math.round(Math.max(0, Math.min(255, n))).toString(16);
    return hex.length === 1 ? "0" + hex : hex;
  };
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

/**
 * Linear interpolation between two colors
 */
export function lerpColor(a: string, b: string, t: number): string {
  const [ar, ag, ab] = parseColor(a);
  const [br, bg, bb] = parseColor(b);

  const r = ar + (br - ar) * t;
  const g = ag + (bg - ag) * t;
  const blue = ab + (bb - ab) * t;

  return rgbToHex(r, g, blue);
}

/**
 * Creates an array of normalized colors for shader uniforms
 */
export function createColorArray(colors: string[]): Float32Array {
  const result = new Float32Array(colors.length * 3);
  colors.forEach((color, i) => {
    const [r, g, b] = normalizeColor(color);
    result[i * 3] = r;
    result[i * 3 + 1] = g;
    result[i * 3 + 2] = b;
  });
  return result;
}

/**
 * Blends multiple colors based on weights
 */
export function blendColors(
  colors: string[],
  weights: number[]
): [number, number, number] {
  let r = 0,
    g = 0,
    b = 0;
  let totalWeight = 0;

  for (let i = 0; i < colors.length; i++) {
    const [cr, cg, cb] = parseColor(colors[i]);
    const weight = weights[i] || 0;
    r += cr * weight;
    g += cg * weight;
    b += cb * weight;
    totalWeight += weight;
  }

  if (totalWeight > 0) {
    r /= totalWeight;
    g /= totalWeight;
    b /= totalWeight;
  }

  return [r, g, b];
}

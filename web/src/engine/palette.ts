// Reads the color tokens from CSS so the artwork and the UI share one palette (styles/tokens.css).

export type ColorName = "void" | "signal" | "alert" | "cold" | "muted" | "line";
const NAMES: ColorName[] = ["void", "signal", "alert", "cold", "muted", "line"];

export interface Palette {
  /** CSS color string, for canvas fill/stroke. */
  css(name: ColorName, alpha?: number): string;
  /** Packed little-endian ABGR pixel, for writing straight into ImageData. */
  u32(name: ColorName): number;
  /** Monospace font shorthand at a given pixel size. */
  mono(size: number): string;
  /** Text font shorthand (the reading typeface) at a given pixel size and weight. */
  sans(size: number, weight?: number): string;
}

export function readPalette(): Palette {
  const style = getComputedStyle(document.documentElement);
  const rgb = new Map<ColorName, [number, number, number]>();
  for (const name of NAMES) {
    const hex = style.getPropertyValue(`--color-${name}`).trim().replace("#", "");
    const n = parseInt(hex.length === 3 ? [...hex].map((c) => c + c).join("") : hex, 16);
    rgb.set(name, [(n >> 16) & 255, (n >> 8) & 255, n & 255]);
  }
  const fontMono = style.getPropertyValue("--font-mono").trim();
  const fontSans = style.getPropertyValue("--font-sans").trim();
  return {
    css(name, alpha = 1) { const [r, g, b] = rgb.get(name)!; return `rgba(${r},${g},${b},${alpha})`; },
    u32(name) { const [r, g, b] = rgb.get(name)!; return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; },
    mono: (size) => `${size}px ${fontMono}`,
    sans: (size, weight = 300) => `${weight} ${size}px ${fontSans}`,
  };
}

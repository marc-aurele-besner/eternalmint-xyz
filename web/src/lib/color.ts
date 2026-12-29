export const DEFAULT_WALL = "#4a1f63";

const channel = (value: number) => {
  const c = value / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};

const contrastWithWhite = (r: number, g: number, b: number) =>
  1.05 /
  (0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b) + 0.05);

const hslToRgb = (h: number, s: number, l: number) => {
  const a = s * Math.min(l, 1 - l);
  return [0, 8, 4].map((n) => {
    const k = (n + h / 30) % 12;
    return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))));
  }) as [number, number, number];
};

/**
 * Turns a picture's main colour into a gallery wall: same hue, dark enough
 * that white text on it always has a contrast of at least 9.5 to 1.
 */
export const wallColor = (r: number, g: number, b: number): string => {
  const max = Math.max(r, g, b) / 255;
  const min = Math.min(r, g, b) / 255;
  const delta = max - min;
  const light = (max + min) / 2;
  let hue = 0;
  if (delta) {
    const [R, G, B] = [r / 255, g / 255, b / 255];
    if (max === R) hue = 60 * (((G - B) / delta + 6) % 6);
    else if (max === G) hue = 60 * ((B - R) / delta + 2);
    else hue = 60 * ((R - G) / delta + 4);
  }
  const raw = delta ? delta / (1 - Math.abs(2 * light - 1)) : 0;
  // Greys stay grey; anything with a hue is pushed until it reads as one.
  const saturation = raw < 0.12 || delta < 0.05 ? raw * 0.6 : Math.min(0.78, Math.max(raw, 0.55));

  let lightness = 0.32;
  let rgb = hslToRgb(hue, saturation, lightness);
  while (contrastWithWhite(...rgb) < 9.5 && lightness > 0.05) {
    lightness -= 0.01;
    rgb = hslToRgb(hue, saturation, lightness);
  }
  return `#${rgb.map((c) => c.toString(16).padStart(2, "0")).join("")}`;
};

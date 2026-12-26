import { DEFAULT_WALL, wallColor } from "@/lib/color";

const SIZE = 48;

/** The wall for a picture that is still only in the browser. */
export const wallFromImage = (image: HTMLImageElement): string => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return DEFAULT_WALL;
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, SIZE, SIZE);
  context.drawImage(image, 0, 0, SIZE, SIZE);

  // Same idea as the server's `stats().dominant`: the fullest colour bucket.
  const { data } = context.getImageData(0, 0, SIZE, SIZE);
  const counts = new Map<number, number>();
  let best = 0;
  for (let i = 0; i < data.length; i += 4) {
    const key =
      ((data[i] >> 4) << 8) | ((data[i + 1] >> 4) << 4) | (data[i + 2] >> 4);
    const count = (counts.get(key) ?? 0) + 1;
    counts.set(key, count);
    if (count > (counts.get(best) ?? 0)) best = key;
  }
  const middle = (nibble: number) => (nibble & 15) * 16 + 8;
  return wallColor(middle(best >> 8), middle(best >> 4), middle(best));
};

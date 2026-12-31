const INK_COLORS = ['#1c1917', '#0e307e', '#3f2a1d', '#1f3a2e', '#4a1d2c', '#243044'] as const;
const CAPTION_ROTATIONS = [-1.8, -0.9, 0.5, 1.3, -1.4, 0.8, 1.6, -0.4] as const;

export function polaroidCaptionStyle(seed: string): {
  color: string;
  rotate: number;
} {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 33 + seed.charCodeAt(i)) >>> 0;
  }
  return {
    color: INK_COLORS[hash % INK_COLORS.length],
    rotate: CAPTION_ROTATIONS[hash % CAPTION_ROTATIONS.length],
  };
}

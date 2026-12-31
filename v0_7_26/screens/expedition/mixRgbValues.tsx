interface BarThresholds {
  amount: number;
  color: string;
}

const BAR_THRESHOLDS: BarThresholds[] = [
  {
    amount: 0,
    color: '#47e671',
  },
  {
    amount: 0.15,
    color: '#67e647',
  },
  {
    amount: 0.3,
    color: '#99bf11',
  },
  {
    amount: 0.4,
    color: '#cee647',
  },
  {
    amount: 0.5,
    color: '#bee647',
  },
  {
    amount: 0.6,
    color: '#bfb600',
  },
  {
    amount: 0.7,
    color: '#e6ac47',
  },
  {
    amount: 0.8,
    color: '#db7609',
  },
  {
    amount: 0.85,
    color: '#e68147',
  },
  {
    amount: 0.9,
    color: '#e66f47',
  },
  {
    amount: 0.95,
    color: '#e65747',
  },
  {
    amount: 1,
    color: '#d10000',
  },
];

function hexToRgb(hex: string): [number, number, number] {
  const normalized = hex.replace('#', '');
  const r = Number.parseInt(normalized.slice(0, 2), 16);
  const g = Number.parseInt(normalized.slice(2, 4), 16);
  const b = Number.parseInt(normalized.slice(4, 6), 16);
  return [r, g, b];
}

export function mixRgbValues(color1: string, color2: string, t: number): [number, number, number] {
  const [r1, g1, b1] = hexToRgb(color1);
  const [r2, g2, b2] = hexToRgb(color2);
  const clampedT = Math.max(0, Math.min(1, t));

  const r = Math.round(r1 + (r2 - r1) * clampedT);
  const g = Math.round(g1 + (g2 - g1) * clampedT);
  const b = Math.round(b1 + (b2 - b1) * clampedT);

  return [r, g, b];
}

function mix(color1: string, color2: string, t: number): string {
  const [r, g, b] = mixRgbValues(color1, color2, t);

  return `rgb(${r}, ${g}, ${b})`;
}

function getBarColorInterpolation(value: number): { start: string; end: string; alpha: number } {
  const clamped = Math.max(0, Math.min(1, value));

  for (let i = 0; i < BAR_THRESHOLDS.length - 1; i++) {
    const current = BAR_THRESHOLDS[i];
    const next = BAR_THRESHOLDS[i + 1];

    if (clamped >= current.amount && clamped <= next.amount) {
      const localT = (clamped - current.amount) / (next.amount - current.amount);
      return {
        start: current.color,
        end: next.color,
        alpha: localT,
      };
    }
  }

  return {
    start: BAR_THRESHOLDS[BAR_THRESHOLDS.length - 1].color,
    end: BAR_THRESHOLDS[BAR_THRESHOLDS.length - 1].color,
    alpha: 1,
  };
}

export function getBarColor(value: number): string {
  const lerpConfig = getBarColorInterpolation(value);

  return mix(lerpConfig.start, lerpConfig.end, lerpConfig.alpha);
}

export function getBarColorRGB(value: number): [number, number, number] {
  const lerpConfig = getBarColorInterpolation(value);

  return mixRgbValues(lerpConfig.start, lerpConfig.end, lerpConfig.alpha);
}

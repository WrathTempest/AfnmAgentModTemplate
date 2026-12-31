type Values = Record<string, number>;
type MetricField = 'totals' | 'records' | 'minimums';
export interface MetricYear {
  totals: Values;
  records: Values;
  minimums?: Values;
  /** One day-of-month bit per real-world date, in twelve fixed-size monthly masks. */
  playedDays?: number[];
}
type Years = Record<string, MetricYear>;
type PuzzleAttempts = Record<string, { id: string; elapsed: number }>;
type PuzzleSample = { character: string; id: string } & (
  { ms: number; at: number } | { finished: true }
);

function dictionary<T>(): Record<string, T> {
  return Object.create(null);
}

let years: Years = dictionary();
let puzzleAttempts: PuzzleAttempts = dictionary();
const pendingPuzzles: PuzzleSample[] = [];
const clocks = new Set<() => void>();
let loaded = false;
let dirty = false;
let queue = Promise.resolve();
let read: Promise<void> | undefined;
let cachedYear: { key: string; start: number; end: number } | undefined;

function update(target: Years, year: string, key: string, value: number, field: MetricField) {
  if (!Number.isFinite(value) || value < 0 || (value === 0 && field !== 'minimums')) return false;
  const bucket = (target[year] ??= { totals: dictionary(), records: dictionary() });
  const values = (bucket[field] ??= dictionary());
  const previous = values[key];
  let next = value;
  if (previous !== undefined) {
    if (field === 'totals') next += previous;
    if (field === 'records') next = Math.max(previous, value);
    if (field === 'minimums') next = Math.min(previous, value);
  }
  if (previous === next || !Number.isFinite(next)) return false;
  values[key] = next;
  return true;
}

function record(key: string, value: number, at: number, field: MetricField) {
  if (
    !Number.isFinite(at) ||
    !Number.isFinite(value) ||
    value < 0 ||
    (value === 0 && field !== 'minimums')
  )
    return;
  if (!cachedYear || at < cachedYear.start || at >= cachedYear.end) {
    const year = new Date(at).getFullYear();
    if (!Number.isInteger(year) || year < 1000 || year > 9999) return;
    cachedYear = {
      key: String(year),
      start: new Date(year, 0, 1).getTime(),
      end: new Date(year + 1, 0, 1).getTime(),
    };
  }
  if (update(years, cachedYear.key, key, value, field)) dirty = true;
}

export function addMetric(key: string, value = 1, at = Date.now()) {
  record(key, value, at, 'totals');
}

export function maxMetric(key: string, value = 1, at = Date.now()) {
  record(key, value, at, 'records');
}

export function minMetric(key: string, value: number, at = Date.now()) {
  record(key, value, at, 'minimums');
}

function mergePlayedDays(target: Years, year: string, month: number, mask: number) {
  const bucket = (target[year] ??= { totals: dictionary(), records: dictionary() });
  const months = (bucket.playedDays ??= Array<number>(12).fill(0));
  const updated = months[month] | mask;
  if (months[month] === updated) return false;
  months[month] = updated;
  return true;
}

export function recordPlayedDay(at: number) {
  const date = new Date(at);
  if (
    mergePlayedDays(years, String(date.getFullYear()), date.getMonth(), 1 << (date.getDate() - 1))
  )
    dirty = true;
}

function applyPuzzleSample(sample: PuzzleSample) {
  const { character, id } = sample;
  const previous = puzzleAttempts[character];
  if ('finished' in sample) {
    if (previous?.id === id) delete puzzleAttempts[character];
    return;
  }
  const elapsed = (previous?.id === id ? previous.elapsed : 0) + sample.ms;
  puzzleAttempts[character] = { id, elapsed };
  maxMetric('longestFormationPuzzleMs', elapsed, sample.at);
}

export function recordPuzzleTime(sample: PuzzleSample) {
  dirty = true;
  if (loaded) {
    applyPuzzleSample(sample);
    return;
  }
  // A clock can fire while the initial disk read is pending. Combine adjacent
  // samples so a temporarily unreadable file doesn't queue one entry per tick.
  const last = pendingPuzzles.at(-1);
  if (
    last &&
    'ms' in last &&
    'ms' in sample &&
    last.character === sample.character &&
    last.id === sample.id &&
    new Date(last.at).getFullYear() === new Date(sample.at).getFullYear()
  ) {
    last.ms += sample.ms;
  } else {
    pendingPuzzles.push(sample);
  }
}

const fields: MetricField[] = ['totals', 'records', 'minimums'];

function object(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function decode(raw: string) {
  const data: unknown = JSON.parse(raw);
  if (!object(data) || data.version !== 1 || !object(data.years))
    throw Error('Unknown metrics format');
  const result: Years = dictionary();
  for (const [year, bucket] of Object.entries(data.years)) {
    if (!/^\d{4}$/.test(year) || !object(bucket)) throw Error('Invalid metrics year');
    if (bucket.playedDays !== undefined) {
      if (!Array.isArray(bucket.playedDays) || bucket.playedDays.length !== 12)
        throw Error('Invalid played days');
      for (const [month, mask] of bucket.playedDays.entries()) {
        const daysInMonth = new Date(Date.UTC(Number(year), month + 1, 0)).getUTCDate();
        if (
          typeof mask !== 'number' ||
          !Number.isInteger(mask) ||
          mask < 0 ||
          mask >= 2 ** daysInMonth
        ) {
          throw Error('Invalid played days');
        }
        if (mask) mergePlayedDays(result, year, month, mask);
      }
    }
    for (const field of fields) {
      const values = bucket[field];
      if (field === 'minimums' && values === undefined) continue;
      if (!object(values)) throw Error('Invalid metrics bucket');
      for (const [key, value] of Object.entries(values)) {
        if (typeof value !== 'number' || !Number.isFinite(value) || value < 0)
          throw Error('Invalid metric');
        update(result, year, key, value, field);
      }
    }
  }
  const attempts: PuzzleAttempts = dictionary();
  if (data.puzzleAttempts !== undefined) {
    if (!object(data.puzzleAttempts)) throw Error('Invalid puzzle attempts');
    for (const [character, attempt] of Object.entries(data.puzzleAttempts)) {
      if (
        !object(attempt) ||
        typeof attempt.id !== 'string' ||
        typeof attempt.elapsed !== 'number' ||
        !Number.isFinite(attempt.elapsed) ||
        attempt.elapsed < 0
      ) {
        throw Error('Invalid puzzle attempt');
      }
      attempts[character] = { id: attempt.id, elapsed: attempt.elapsed };
    }
  }
  return { years: result, attempts };
}

async function hydrate() {
  if (loaded) return;
  read ??= (async () => {
    const raw = await window.myFS?.readPlayerMetrics?.();
    if (raw != null) {
      const { years: merged, attempts } = decode(raw);
      for (const [year, bucket] of Object.entries(years)) {
        bucket.playedDays?.forEach((mask, month) => {
          if (mask) mergePlayedDays(merged, year, month, mask);
        });
        for (const field of fields) {
          for (const [key, value] of Object.entries(bucket[field] ?? {}))
            update(merged, year, key, value, field);
        }
      }
      years = merged;
      puzzleAttempts = attempts;
    }
    loaded = true;
    pendingPuzzles.forEach(applyPuzzleSample);
    pendingPuzzles.length = 0;
  })().finally(() => {
    read = undefined;
  });
  await read;
}

export async function readMetricYears() {
  clocks.forEach((sample) => sample());
  await hydrate();
  return structuredClone(years);
}

export function flushPlayerMetrics() {
  const write = queue.then(async () => {
    if (!dirty || !window.myFS?.writePlayerMetrics) return;
    await hydrate();
    const data = JSON.stringify({ version: 1, years, puzzleAttempts });
    dirty = false;
    try {
      await window.myFS.writePlayerMetrics(data);
    } catch (error) {
      dirty = true;
      throw error;
    }
  });
  queue = write.catch(() => undefined);
  return write;
}

export function startMetricClock(record: (ms: number, at: number) => void) {
  let start = performance.now();
  let visible = document.visibilityState === 'visible' && document.hasFocus();
  const sample = () => {
    const now = performance.now();
    const ms = Math.round(now - start);
    start = now;
    // A suspended machine can wake with the same focused window.
    if (!visible || ms <= 0 || ms > 60_000) return;
    const end = Date.now();
    const dayStart = new Date(end);
    const boundary = dayStart.setHours(0, 0, 0, 0);
    const current = Math.min(ms, end - boundary);
    if (current < ms) record(ms - current, boundary - 1);
    if (current > 0) record(current, end);
  };
  const focusChanged = () => {
    sample();
    visible = document.visibilityState === 'visible' && document.hasFocus();
  };
  clocks.add(sample);
  window.addEventListener('focus', focusChanged);
  window.addEventListener('blur', focusChanged);
  document.addEventListener('visibilitychange', focusChanged);
  return () => {
    sample();
    clocks.delete(sample);
    window.removeEventListener('focus', focusChanged);
    window.removeEventListener('blur', focusChanged);
    document.removeEventListener('visibilitychange', focusChanged);
  };
}

export function startPlayerMetrics() {
  const flush = () => {
    clocks.forEach((sample) => sample());
    return flushPlayerMetrics();
  };
  const timer = window.setInterval(() => {
    void flush().catch((error) => console.warn('Player metrics checkpoint failed', error));
  }, 15_000);
  const unsubscribe = window.myFS?.onFlushPlayerMetrics?.(flush);
  return () => {
    window.clearInterval(timer);
    unsubscribe?.();
  };
}

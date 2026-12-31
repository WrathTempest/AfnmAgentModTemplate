import { WrappedChapters } from './WrappedChapters';
import type { MetricYear } from '../../util/playerMetrics';
import { t } from '../../util/translation';
import type { ReactNode } from 'react';
import './WrappedOverview.css';

function wrappedDuration(ms: number) {
  const minutes = Math.floor(ms / 60000);
  if (!minutes && ms > 0) return t('{seconds}s', { seconds: Math.max(1, Math.floor(ms / 1000)) });
  if (minutes < 60) return t('{minutes}m', { minutes });
  return t('{hours}h {minutes}m', {
    hours: Math.floor(minutes / 60).toLocaleString(),
    minutes: minutes % 60,
  });
}

export function WrappedRecordSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="wrapped-record-section">
      <h3>{title}</h3>
      {children}
    </section>
  );
}

type TimeRow = readonly [label: string, milliseconds: number];

export function PlayActivityChart({
  screens,
  playtime,
}: {
  screens: readonly TimeRow[];
  playtime: number;
}) {
  return (
    <WrappedRecordSection title={t('Where your time went')}>
      <ul className="wrapped-activities">
        {screens.slice(0, 5).map(([label, ms]) => (
          <li key={label}>
            <div>
              <span>{label}</span>
              <strong>{wrappedDuration(ms)}</strong>
            </div>
            <div className="wrapped-track" aria-hidden="true">
              <span style={{ width: (100 * ms) / playtime + '%' }} />
            </div>
          </li>
        ))}
      </ul>
    </WrappedRecordSection>
  );
}

export function WrappedOverview({
  year,
  breakthroughs,
  crafted,
  mineNodes,
}: {
  year: MetricYear;
  breakthroughs: number;
  crafted: number;
  mineNodes: number;
}) {
  return (
    <WrappedChapters
      year={year}
      breakthroughs={breakthroughs}
      crafted={crafted}
      mineNodes={mineNodes}
    />
  );
}

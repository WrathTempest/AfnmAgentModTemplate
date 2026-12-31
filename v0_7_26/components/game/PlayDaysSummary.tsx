import { Typography } from '@mui/material';
import type { MetricYear } from '../../util/playerMetrics';
import { t, trPlural } from '../../util/translation';

function playCalendar(years: Record<string, MetricYear>) {
  let days = 0;
  let longest = 0;
  let run = 0;
  let previousDay: number | undefined;
  for (const year of Object.keys(years).sort()) {
    const months = years[year].playedDays;
    if (!months) continue;
    months.forEach((mask, month) => {
      if (!mask) return;
      const first = Date.UTC(Number(year), month, 1) / 86400000;
      for (let index = 0; index < 31; index++) {
        if (!(mask & (1 << index))) continue;
        const day = first + index;
        days++;
        run = previousDay === day - 1 ? run + 1 : 1;
        longest = Math.max(longest, run);
        previousDay = day;
      }
    });
  }
  return { days, longest };
}

export function PlayDaysSummary({ years }: { years: Record<string, MetricYear> }) {
  const { days, longest } = playCalendar(years);
  if (!days) return null;
  return (
    <Typography>
      {t(
        trPlural('days', 'You played on one day.', 'You played on {days} different days.', {
          days,
        }),
      )}
      {longest > 1 && ' ' + t('Your longest streak was {longest} days in a row.', { longest })}
    </Typography>
  );
}

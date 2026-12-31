import { Typography } from '@mui/material';
import { characterMap } from '../../data/characters/characters';
import { techniqueMap } from '../../data/techniques/techniques';
import { tournamentConfig } from '../../data/tournament/configs';
import type { MetricYear } from '../../util/playerMetrics';
import { t, trPlural } from '../../util/translation';

function bestMetric(values: Record<string, number>, group: string, lowest = false) {
  const prefix = group + '/';
  let best: { id: string; value: number } | undefined;
  for (const [key, value] of Object.entries(values)) {
    if (key.startsWith(prefix) && (!best || (lowest ? value < best.value : value > best.value))) {
      best = { id: key.slice(prefix.length), value };
    }
  }
  return best;
}

export function CombatWrappedHighlights({ year }: { year: MetricYear }) {
  const companion = bestMetric(year.totals, 'companionVictories');
  const closest = bestMetric(year.minimums ?? {}, 'closestTournamentFinalWinnerHpPercent', true);
  const strongest = bestMetric(year.records, 'biggestTechniqueHit');
  const hardestHit = year.records.biggestHit;
  const heal = year.records.biggestHeal;
  const fatalEffect = bestMetric(year.totals, 'lethalEffects');
  const closeWins = year.totals.winsBelowFivePercentHealth;
  let final: string | undefined;
  if (closest) {
    const outcomeIndex = closest.id.lastIndexOf('/');
    const tournamentId = closest.id.slice(0, outcomeIndex);
    const won = closest.id.slice(outcomeIndex + 1) === 'victory';
    const values = {
      tournament: t(tournamentConfig(tournamentId)?.title ?? tournamentId),
      percent: closest.value.toLocaleString(undefined, { maximumSignificantDigits: 3 }),
    };
    final = won
      ? t('You won your closest final at {tournament} with {percent}% of your health left.', values)
      : t(
          'Your closest final was at {tournament}. Your opponent won with {percent}% of their health left.',
          values,
        );
  }

  return (
    <>
      {final && <Typography>{final}</Typography>}
      {companion && (
        <Typography>
          {t(
            trPlural(
              'wins',
              'You won a fight with {name} at your side.',
              'You and {name} won {wins} fights together, your highest tally with a companion.',
              {
                wins: companion.value,
                name: characterMap[companion.id]?.displayName ?? companion.id,
              },
            ),
          )}
        </Typography>
      )}
      {!!hardestHit && (
        <Typography>
          {strongest?.value === hardestHit
            ? t('Your hardest hit came from {technique}. It dealt {damage} damage.', {
                technique: techniqueMap[strongest.id]?.displayName ?? strongest.id,
                damage: hardestHit.toLocaleString(),
              })
            : t('Your hardest hit dealt {damage} damage.', { damage: hardestHit.toLocaleString() })}
        </Typography>
      )}
      {!!heal && (
        <Typography>
          {t('Your biggest heal restored {hp} health in one go.', { hp: heal.toLocaleString() })}
        </Typography>
      )}
      {fatalEffect && (
        <Typography>
          {t(
            trPlural(
              'losses',
              '{effect} dealt the final blow in one of your fights.',
              '{effect} dealt the final blow in {losses} of your fights.',
              { losses: fatalEffect.value, effect: t(fatalEffect.id) },
            ),
          )}
        </Typography>
      )}
      {!!closeWins && (
        <Typography>
          {t(
            trPlural(
              'wins',
              'You won a fight with 5% health or less.',
              'You won {wins} fights with 5% health or less.',
              { wins: closeWins },
            ),
          )}
        </Typography>
      )}
    </>
  );
}

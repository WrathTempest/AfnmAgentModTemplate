import { Box, Slider, Stack, Typography } from '@mui/material';
import { useEffect, useState } from 'react';
import type { GuidanceBuild } from '../../../firebase/functions/src/guidanceBuildModel';
import type { BalanceResult } from '../../combat/monsterBalanceCheck';
import { GameDialog } from '../../components/game/GameDialog';
import { GameButton } from '../../components/mui/GameButton';
import type { EnemyEntity } from '../../types/entity';
import { t } from '../../util/translation';
import {
  buildProgenitor,
  measureProgenitor,
  measureProgenitorReferences,
} from './progenitorBalance';

const adjustableStats: ReadonlyArray<'hp' | 'power'> = ['hp', 'power'];
const formatTtk = (row: BalanceResult) =>
  row.survivedRoundLimit ? `${row.ttk}+` : String(row.ttk);

export function ProgenitorBalancePanel({
  echo,
  build,
  onAdjust,
}: {
  echo: EnemyEntity;
  build: GuidanceBuild;
  onAdjust: (stats: NonNullable<GuidanceBuild['balance']>) => void;
}) {
  const [open, setOpen] = useState(false);
  const [measured, setMeasured] = useState<{ build: GuidanceBuild; result?: BalanceResult }>();
  const [references, setReferences] = useState<{
    realm: EnemyEntity['realm'];
    rows?: BalanceResult[];
  }>();
  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => {
      void measureProgenitor(buildProgenitor(echo, build), controller.signal)
        .then((result) => {
          if (!controller.signal.aborted) setMeasured({ build, result });
        })
        .catch(() => {
          if (!controller.signal.aborted) setMeasured({ build });
        });
    }, 250);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [echo, build]);
  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    void measureProgenitorReferences(echo.realm, controller.signal)
      .then((rows) => {
        if (!controller.signal.aborted) setReferences({ realm: echo.realm, rows });
      })
      .catch(() => {
        if (!controller.signal.aborted) setReferences({ realm: echo.realm });
      });
    return () => controller.abort();
  }, [echo.realm, open]);
  const result = measured?.build === build ? measured.result : undefined;
  const stats = build.balance ?? { hp: 1, power: 1 };
  const pending =
    measured?.build !== build ? t('Running balance check...') : t('Balance check failed.');
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
      <GameButton onClick={() => setOpen(true)}>{t('Adjust base stats')}</GameButton>
      <Typography variant="body2" aria-live="polite">
        {result
          ? t('TTK {ttk} rounds / DPR {dpr}% / Total damage {damage}%', {
              ttk: formatTtk(result),
              dpr: result.dpr.toLocaleString(),
              damage: result.damage.toLocaleString(),
            })
          : pending}
      </Typography>
      {open && (
        <GameDialog
          id="progenitor-balance"
          title={t('Progenitor balance')}
          onClose={() => setOpen(false)}
          width="md"
          height="75vh"
          showBackdrop
        >
          <Stack spacing={2} sx={{ overflowY: 'auto', p: 1 }}>
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                gap: 3,
                px: 1,
              }}
            >
              {adjustableStats.map((stat) => {
                const label = stat === 'hp' ? t('Base health') : t('Base power');
                const percent = Math.round(stats[stat] * 100);
                return (
                  <Box key={stat}>
                    <Typography>
                      {label} ({percent}%)
                    </Typography>
                    <Slider
                      aria-label={label}
                      value={percent}
                      min={50}
                      max={200}
                      step={1}
                      valueLabelDisplay="auto"
                      valueLabelFormat={(value) => value + '%'}
                      onChange={(_, value) => {
                        if (typeof value === 'number') onAdjust({ ...stats, [stat]: value / 100 });
                      }}
                    />
                  </Box>
                );
              })}
            </Box>
            <Typography variant="body2">
              {t(
                "TTK measures rounds to defeat the echo. 50+ means it survived the round limit. DPR and total damage are percentages of the benchmark fighter's maximum health.",
              )}
            </Typography>
            <Box
              component="table"
              sx={{
                width: '100%',
                borderCollapse: 'collapse',
                '& th, & td': { textAlign: 'right', p: 1, borderBottom: '1px solid #78613c' },
                '& th:first-of-type': { textAlign: 'left' },
              }}
            >
              <thead>
                <tr>
                  <th scope="col">{t('Build')}</th>
                  <th scope="col">{t('TTK (rounds)')}</th>
                  <th scope="col">{t('DPR')}</th>
                  <th scope="col">{t('Total damage')}</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">{t('Your build')}</th>
                  {result ? (
                    <>
                      <td>{formatTtk(result)}</td>
                      <td>{result.dpr.toLocaleString()}%</td>
                      <td>{result.damage.toLocaleString()}%</td>
                    </>
                  ) : (
                    <td colSpan={3}>{pending}</td>
                  )}
                </tr>
                {references?.realm === echo.realm && references.rows ? (
                  references.rows.map((row) => (
                    <tr key={row.name}>
                      <th scope="row">{t(row.name)}</th>
                      <td>{formatTtk(row)}</td>
                      <td>{row.dpr.toLocaleString()}%</td>
                      <td>{row.damage.toLocaleString()}%</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4}>
                      {references?.realm === echo.realm
                        ? t('Balance check failed.')
                        : t('Checking same-realm progenitors...')}
                    </td>
                  </tr>
                )}
              </tbody>
            </Box>
          </Stack>
        </GameDialog>
      )}
    </Box>
  );
}

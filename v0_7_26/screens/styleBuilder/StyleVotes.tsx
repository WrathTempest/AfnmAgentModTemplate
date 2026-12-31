import { Box, CircularProgress, Typography } from '@mui/material';
import { Close, Star, StarBorder } from '@mui/icons-material';
import { useEffect, useRef, useState } from 'react';
import { GameButton } from '../../components/mui/GameButton';
import { GameIconButton } from '../../components/mui/GameIconButton';
import { GameDialog } from '../../components/game/GameDialog';
import { TechniqueSlotList } from '../../components/game/techniques/TechniqueSlotList';
import { techniqueFromKnown } from '../../util/techniqueFromKnown';
import { techniqueMap } from '../../data/techniques/techniques';
import type { CombatEntity } from '../../types/entity';
import type { GuidanceBuild } from '../../../firebase/functions/src/guidanceBuildModel';
import type { BalanceResult } from '../../combat/monsterBalanceCheck';
import type { StyleRequest } from '../../data/styleBuilder/styleRequests';
import {
  getRulePreviewText,
  formatRuleBlocksText,
  getRuleBlocks,
} from '../../util/storedRuleUtils';
import {
  deleteSubmittedStyle,
  fetchSubmittedStyles,
  setStyleStar,
  type SubmittedStyle,
} from './styleBuilderApi';
import {
  buildProgenitor,
  measureProgenitor,
  measureProgenitorReferences,
} from './progenitorBalance';
import { t } from '../../util/translation';

const formatTtk = (row: BalanceResult) =>
  row.survivedRoundLimit ? `${row.ttk}+` : String(row.ttk);

function StyleStatComparison({
  echo,
  build,
}: {
  echo: NonNullable<StyleRequest['echo']>;
  build: GuidanceBuild;
}) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [comparison, setComparison] = useState<{
    build: BalanceResult;
    references: BalanceResult[];
  }>();

  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    setLoading(true);
    setFailed(false);
    setComparison(undefined);
    void Promise.all([
      measureProgenitor(buildProgenitor(echo, build), controller.signal),
      measureProgenitorReferences(echo.realm, controller.signal),
    ])
      .then(([measuredBuild, references]) => {
        if (!controller.signal.aborted) setComparison({ build: measuredBuild, references });
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [build, echo, open]);

  const status = loading ? t('Checking same-realm progenitors...') : t('Balance check failed.');

  return (
    <>
      <GameButton onClick={() => setOpen(true)}>{t('Progenitor balance')}</GameButton>
      {open && (
        <GameDialog
          id="submitted-style-comparison"
          title={t('Progenitor balance')}
          onClose={() => setOpen(false)}
          width="md"
          height="75vh"
          showBackdrop
        >
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, overflowY: 'auto', p: 1 }}>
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
                {comparison ? (
                  <>
                    <tr>
                      <th scope="row">{build.style.name || t('Untitled Style')}</th>
                      <td>{formatTtk(comparison.build)}</td>
                      <td>{comparison.build.dpr.toLocaleString()}%</td>
                      <td>{comparison.build.damage.toLocaleString()}%</td>
                    </tr>
                    {comparison.references.map((row) => (
                      <tr key={row.name}>
                        <th scope="row">{t(row.name)}</th>
                        <td>{formatTtk(row)}</td>
                        <td>{row.dpr.toLocaleString()}%</td>
                        <td>{row.damage.toLocaleString()}%</td>
                      </tr>
                    ))}
                  </>
                ) : (
                  <tr>
                    <td colSpan={4}>{failed ? t('Balance check failed.') : status}</td>
                  </tr>
                )}
              </tbody>
            </Box>
          </Box>
        </GameDialog>
      )}
    </>
  );
}

export function StyleVotes({
  request,
  entity,
  onTest,
  canTest,
}: {
  request: StyleRequest;
  entity: CombatEntity;
  canTest: boolean;
  onTest: (build: SubmittedStyle['build']) => void;
}) {
  const [builds, setBuilds] = useState<SubmittedStyle[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [pending, setPending] = useState<Set<string>>(new Set());
  const busy = useRef(new Set<string>());
  const generation = useRef(0);

  const load = async (next?: string) => {
    const current = ++generation.current;
    setLoading(true);
    setError('');
    try {
      const page = await fetchSubmittedStyles(request.technique, next);
      if (current !== generation.current) return;
      setBuilds((previous) => (next ? [...previous, ...page.builds] : page.builds));
      setCursor(page.nextCursor);
    } catch (cause) {
      if (current === generation.current)
        setError(cause instanceof Error ? t(cause.message) : t('Unable to load submitted styles.'));
    } finally {
      if (current === generation.current) setLoading(false);
    }
  };
  useEffect(() => {
    void load();
    return () => {
      generation.current++;
    };
  }, [request.technique]);

  const vote = async (entry: SubmittedStyle) => {
    if (busy.current.has(entry.id)) return;
    busy.current.add(entry.id);
    setPending(new Set(busy.current));
    setError('');
    try {
      const result = await setStyleStar(entry.id, !entry.starred);
      setBuilds((previous) =>
        previous.map((build) => (build.id === entry.id ? { ...build, ...result } : build)),
      );
    } catch (cause) {
      setError(cause instanceof Error ? t(cause.message) : t('Your vote could not be saved.'));
    } finally {
      busy.current.delete(entry.id);
      setPending(new Set(busy.current));
    }
  };

  const remove = async (entry: SubmittedStyle) => {
    if (busy.current.has(entry.id)) return;
    busy.current.add(entry.id);
    setPending(new Set(busy.current));
    setError('');
    try {
      await deleteSubmittedStyle(entry.id);
      setBuilds((previous) => previous.filter((build) => build.id !== entry.id));
    } catch (cause) {
      setError(
        cause instanceof Error
          ? t(cause.message)
          : t('Your style could not be deleted. Please try again.'),
      );
    } finally {
      busy.current.delete(entry.id);
      setPending(new Set(busy.current));
    }
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0, gap: 1 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        <Typography sx={{ flex: 1 }}>
          {t('Star the builds you think work best. Select a filled star to remove your vote.')}
        </Typography>
        <GameButton disabled={loading || pending.size > 0} onClick={() => void load()}>
          {t('Refresh')}
        </GameButton>
      </Box>
      {error && (
        <Typography role="alert" color="error">
          {error}
        </Typography>
      )}
      {loading && <CircularProgress size={24} aria-label={t('Loading styles')} />}
      {!loading && !error && builds.length === 0 && (
        <Typography>{t('No styles submitted yet.')}</Typography>
      )}
      <Box sx={{ overflowY: 'auto', flex: 1, minHeight: 0 }}>
        {[...builds]
          .sort((a, b) => b.stars - a.stars || a.id.localeCompare(b.id))
          .map((entry) => (
            <Box key={entry.id} sx={{ border: '1px solid #78613c', borderRadius: 1, p: 2, mb: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                <Typography sx={{ flex: 1, fontSize: '130%' }}>
                  {entry.build.style.name || t('Untitled Style')}
                </Typography>
                {entry.owned && (
                  <GameIconButton
                    aria-label={t('Delete your build')}
                    disabled={pending.has(entry.id) || loading}
                    onClick={() => void remove(entry)}
                    tooltip={t('Delete your build')}
                    sx={{ color: '#d66b5f' }}
                  >
                    <Close />
                  </GameIconButton>
                )}
                <GameIconButton
                  aria-label={entry.starred ? t('Remove star') : t('Star build')}
                  aria-pressed={entry.starred}
                  disabled={pending.has(entry.id) || loading}
                  onClick={() => void vote(entry)}
                  sx={{ color: entry.starred ? '#edcf6d' : '#cbb989' }}
                >
                  {entry.starred ? <Star /> : <StarBorder />}
                </GameIconButton>
                <Typography aria-label={t('{count} stars', { count: entry.stars })}>
                  {entry.stars}
                </Typography>
                <GameButton disabled={!canTest} onClick={() => onTest(entry.build)}>
                  {t('Test Style')}
                </GameButton>
                {request.echo && <StyleStatComparison echo={request.echo} build={entry.build} />}
              </Box>
              {request.echo && entry.build.equipment && (
                <Typography>
                  {[entry.build.equipment.clothing, ...entry.build.equipment.talismans]
                    .flatMap((item) => (item ? [t(item.name)] : []))
                    .join(', ')}
                </Typography>
              )}
              {entry.build.style.conditionalCycles?.map((cycle) => (
                <Typography key={cycle.id} variant="body2">
                  {cycle.name}: {formatRuleBlocksText(getRuleBlocks(cycle))}
                </Typography>
              ))}
              {entry.build.style.stances.map((stance, index) => (
                <Box key={index} sx={{ py: 1 }}>
                  <Typography>
                    {stance.name} · {getRulePreviewText(stance.stanceRule)}
                  </Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', mt: 1 }}>
                    <TechniqueSlotList
                      techniques={stance.techniques}
                      slots={request.slots}
                      combatEntity={entity}
                      getTechnique={(name) =>
                        request.echo
                          ? techniqueFromKnown(
                              entry.build.knownTechniques.find((tech) => tech.name === name) ?? {
                                name,
                              },
                            )
                          : techniqueMap[name]
                      }
                    />
                  </Box>
                </Box>
              ))}
            </Box>
          ))}
        {cursor && (
          <GameButton disabled={loading || pending.size > 0} onClick={() => void load(cursor)}>
            {t('Load More')}
          </GameButton>
        )}
      </Box>
    </Box>
  );
}

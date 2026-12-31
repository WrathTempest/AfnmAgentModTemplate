import { Box, Typography, useTheme } from '@mui/material';
import { Diamond } from '@mui/icons-material';
import { useCallback, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../store';
import type { ItemDesc } from '../../types/item';
import { elementToTint } from '../../types/element';
import { getFullItem } from '../../util/getFullItem';
import { getItemKey } from '../../util/itemMatching';
import { isUnidentifiedRelic } from '../../util/relics';
import {
  commitRelicIdentification,
  getRelicIdentificationCost,
  planRelicIdentification,
  type RelicIdentificationPlan,
} from '../../util/identifyRelic';
import { formatNumber } from '../../util/formatNumber';
import { getIconStroke } from '../../util/getIconStroke';
import { rarities } from '../../types/rarity';
import { t } from '../../util/translation';
import { GameButton } from '../mui/GameButton';
import { NumericField } from '../mui/NumericField';
import { usePlaySfx } from '../audio/usePlaySfx';
import { GameTooltip } from '../tooltip/GameTooltip';
import { ItemTooltip } from '../tooltip/ItemTooltip';
import { usePlayerCombatEntities } from '../hooks/usePlayerCombatEntities';
import { usePlayerCraftingEntities } from '../hooks/usePlayerCraftingEntities';
import { GameDialog } from './GameDialog';
import ItemComponent from './ItemComponent';
import { RelicIdentificationBurst } from './RelicIdentificationBurst';

interface RelicAppraiserDialogProps {
  onClose: () => void;
  initialItem?: ItemDesc;
}

export const RelicAppraiserDialog = ({ onClose, initialItem }: RelicAppraiserDialogProps) => {
  const theme = useTheme();
  const dispatch = useDispatch<AppDispatch>();
  const inventory = useSelector((state: RootState) => state.inventory);
  const player = useSelector((state: RootState) => state.player.player);
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  const playSfx = usePlaySfx();
  const [selection, setSelection] = useState<Record<string, number>>(() =>
    initialItem ? { [getItemKey(initialItem)]: 1 } : {},
  );
  const [phase, setPhase] = useState<'select' | 'identifying' | 'results'>('select');
  const [plan, setPlan] = useState<RelicIdentificationPlan>();
  const [burstMounted, setBurstMounted] = useState(false);
  const [error, setError] = useState('');
  const committed = useRef(false);
  const starting = useRef(false);

  const owned = useMemo(
    () =>
      inventory.items
        .flatMap((state) => {
          const item = getFullItem(state);
          if (state.stacks <= 0 || !isUnidentifiedRelic(item)) return [];
          return [
            {
              state,
              item,
              key: getItemKey(state),
              cost: getRelicIdentificationCost(item),
            },
          ];
        })
        .sort((a, b) => a.item.name.localeCompare(b.item.name)),
    [inventory.items],
  );

  const selected = owned.filter((entry) => (selection[entry.key] ?? 0) > 0);
  const totalCount = selected.reduce((sum, entry) => sum + selection[entry.key], 0);
  const totalCost = selected.reduce((sum, entry) => sum + selection[entry.key] * entry.cost, 0);
  const canAfford = totalCost <= inventory.money;
  const setCount = (key: string, count: number, available: number) => {
    setSelection((old) => ({ ...old, [key]: Math.min(available, Math.max(0, count)) }));
    setError('');
  };
  const pairs = useMemo(
    () =>
      plan?.changes.map(({ previous, next }) => ({
        shard: getFullItem(previous),
        drop: getFullItem(next),
      })) ?? [],
    [plan],
  );
  const results = useMemo(() => {
    const grouped = new Map<string, { item: ReturnType<typeof getFullItem>; count: number }>();
    for (const { next } of plan?.changes ?? []) {
      const key = getItemKey(next);
      const entry = grouped.get(key) ?? { item: getFullItem(next), count: 0 };
      entry.count++;
      grouped.set(key, entry);
    }
    return [...grouped.entries()];
  }, [plan]);

  const selectAffordable = () => {
    const next: Record<string, number> = {};
    let remaining = inventory.money;
    let added = true;
    while (added) {
      added = false;
      for (const entry of owned) {
        if ((next[entry.key] ?? 0) < entry.state.stacks && remaining >= entry.cost) {
          next[entry.key] = (next[entry.key] ?? 0) + 1;
          remaining -= entry.cost;
          added = true;
        }
      }
    }
    setSelection(next);
  };

  const start = () => {
    if (starting.current) return;
    starting.current = true;
    const next = dispatch(
      planRelicIdentification(
        selected.map((entry) => ({
          item: entry.state,
          count: selection[entry.key],
        })),
      ),
    );
    if (!next) {
      starting.current = false;
      setError(t('Check that you have enough spirit stones and still hold the selected relics.'));
      return;
    }
    committed.current = false;
    setError('');
    setPlan(next);
    setPhase('identifying');
    setBurstMounted(true);
    playSfx('Confirm');
  };

  const reveal = useCallback((): boolean => {
    if (committed.current) return true;
    if (!plan) return false;
    if (dispatch(commitRelicIdentification(plan))) {
      committed.current = true;
      setSelection({});
      playSfx('BuySell');
      return true;
    } else {
      setError(
        t('Identification could not be completed. Your relics and spirit stones were kept.'),
      );
      setPhase('select');
      setBurstMounted(false);
      setPlan(undefined);
      starting.current = false;
      return false;
    }
  }, [dispatch, plan, playSfx]);
  const collect = useCallback(() => {
    if (reveal()) setPhase('results');
  }, [reveal]);
  const completeBurst = useCallback(() => setBurstMounted(false), []);
  const cancel = useCallback(() => {
    setBurstMounted(false);
    if (committed.current) {
      setPhase('results');
      return;
    }
    setPlan(undefined);
    setPhase('select');
    starting.current = false;
  }, []);

  const renderItem = (item: ReturnType<typeof getFullItem>) => (
    <GameTooltip
      provider={() => (
        <ItemTooltip
          item={item}
          equipped={undefined}
          entity={getPlayerCombatEntity()}
          craftingEntity={getPlayerCraftingEntity()}
          player={player}
        />
      )}
    >
      <Box sx={{ display: 'flex', justifyContent: 'center' }}>
        <ItemComponent item={item} equipped={false} />
      </Box>
    </GameTooltip>
  );

  return (
    <>
      {burstMounted && (
        <RelicIdentificationBurst
          pairs={pairs}
          onRevealStart={reveal}
          onCollectStart={collect}
          onComplete={completeBurst}
          onCancel={cancel}
        />
      )}
      {phase === 'select' && (
        <GameDialog
          id="relic-appraiser"
          title={t('Relic Appraiser', undefined, 'buildingType')}
          width="md"
          height="80vh"
          showBackdrop
          onClose={onClose}
        >
          <Box
            sx={{
              p: 2,
              display: 'flex',
              flexDirection: 'column',
              flexGrow: 1,
              minHeight: 0,
              gap: 1.5,
            }}
          >
            <Box
              sx={{
                display: 'flex',
                gap: 2,
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
              }}
            >
              <Typography
                sx={{ color: 'lightgrey', fontStyle: 'italic', fontSize: '95%', flex: '1 1 240px' }}
              >
                {t('Select relics to identify. Each reveals equipment and its hidden attunement.')}
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, flexShrink: 0 }}>
                <GameButton
                  onClick={selectAffordable}
                  disabled={!owned.some((entry) => entry.cost <= inventory.money)}
                >
                  {t('Select affordable')}
                </GameButton>
                <GameButton onClick={() => setSelection({})} disabled={!totalCount}>
                  {t('Deselect All')}
                </GameButton>
              </Box>
            </Box>
            <Box
              sx={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 1.5,
                flexGrow: 1,
                overflowY: 'auto',
                alignContent: 'flex-start',
                minHeight: 0,
                p: 1,
              }}
            >
              {!owned.length && (
                <Typography sx={{ m: 'auto', textAlign: 'center' }}>
                  {t('You have no unidentified relics. Trials in the fallen ruins reward them.')}
                </Typography>
              )}
              {owned.map((entry) => {
                const count = selection[entry.key] ?? 0;
                const colour = entry.item.relic
                  ? elementToTint[entry.item.relic.school]
                  : '#c6b67b';
                const remaining = Math.max(0, inventory.money - (totalCost - count * entry.cost));
                const max = Math.min(entry.state.stacks, Math.floor(remaining / entry.cost));
                const rowAffordable = count * entry.cost <= inventory.money;
                return (
                  <Box
                    key={entry.key}
                    sx={{
                      width: 180,
                      p: 1,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 0.5,
                      borderRadius: '4px',
                    }}
                    style={{
                      background: count ? 'rgba(0,0,0,.25)' : 'rgba(0,0,0,.1)',
                      border: count ? `2px solid ${colour}` : '2px solid transparent',
                    }}
                  >
                    <Typography
                      style={{ color: colour }}
                      sx={{
                        fontWeight: 600,
                        fontSize: '95%',
                        textAlign: 'center',
                        minHeight: '2.4em',
                        lineHeight: 1.2,
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                      }}
                    >
                      {t(entry.item.displayName ?? entry.item.name)}
                    </Typography>
                    {renderItem({ ...entry.item, stacks: entry.state.stacks })}
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 0.5,
                        mt: 0.5,
                      }}
                    >
                      <Diamond
                        sx={{ fontSize: '110%', strokeWidth: '1px' }}
                        style={{
                          color: rowAffordable ? 'gold' : '#ff8080',
                          stroke: getIconStroke(theme),
                        }}
                      />
                      <Typography
                        sx={{ fontSize: '90%', fontWeight: 600 }}
                        style={{ color: rowAffordable ? undefined : '#ff8080' }}
                      >
                        {t('{cost} each', { cost: formatNumber(entry.cost) })}
                      </Typography>
                    </Box>
                    <Box
                      sx={{
                        display: 'flex',
                        gap: 0.5,
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: '100%',
                        mt: 0.5,
                      }}
                    >
                      <GameButton
                        aria-label={t('Decrease quantity')}
                        sx={{ minWidth: 32, py: 0 }}
                        disabled={count <= 0}
                        onClick={() => setCount(entry.key, count - 1, entry.state.stacks)}
                      >
                        -
                      </GameButton>
                      <NumericField
                        currentValue={String(count)}
                        numericType="integer"
                        variant="standard"
                        onNumericChange={(value) => {
                          const parsed = Number.parseInt(value, 10);
                          if (!Number.isNaN(parsed))
                            setCount(entry.key, parsed, entry.state.stacks);
                        }}
                        slotProps={{
                          htmlInput: {
                            'aria-label': t('Quantity'),
                            inputMode: 'numeric',
                            style: {
                              textAlign: 'center',
                              fontWeight: 600,
                              fontSize: '115%',
                              padding: 0,
                              color: count ? 'gold' : 'lightgrey',
                              minWidth: 24,
                            },
                          },
                        }}
                        sx={{
                          minWidth: 40,
                          '& .MuiInput-underline:before': { borderBottomColor: 'transparent' },
                          '& .MuiInput-underline:hover:before': {
                            borderBottomColor: 'transparent',
                          },
                        }}
                        onFocus={(event) => event.target.select()}
                      />
                      <GameButton
                        aria-label={t('Increase quantity')}
                        sx={{ minWidth: 32, py: 0 }}
                        disabled={count >= entry.state.stacks}
                        onClick={() => setCount(entry.key, count + 1, entry.state.stacks)}
                      >
                        +
                      </GameButton>
                    </Box>
                    <GameButton
                      sx={{ py: 0, width: '100%' }}
                      disabled={!count && !max}
                      onClick={() =>
                        setCount(entry.key, count > 0 && count >= max ? 0 : max, entry.state.stacks)
                      }
                    >
                      {count > 0 && count >= max ? t('Clear') : t('Max')}
                    </GameButton>
                  </Box>
                );
              })}
            </Box>
            {error && (
              <Typography role="alert" sx={{ color: '#ed8f7c' }}>
                {error}
              </Typography>
            )}
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 2,
                flexWrap: 'wrap',
                flexShrink: 0,
                borderTop: '1px solid rgba(255,255,255,.15)',
                pt: 1.5,
              }}
            >
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.25 }}>
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Typography sx={{ fontWeight: 600 }}>{t('Selected:')}</Typography>
                  <Typography sx={{ fontWeight: 600, color: 'gold' }}>{totalCount}</Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <Typography
                    sx={{ fontWeight: 600 }}
                    style={{ color: canAfford ? undefined : '#ff8080' }}
                  >
                    {t('Total:')}
                  </Typography>
                  <Diamond
                    sx={{ fontSize: '110%', strokeWidth: '1px' }}
                    style={{ color: canAfford ? 'gold' : '#ff8080', stroke: getIconStroke(theme) }}
                  />
                  <Typography
                    sx={{ fontWeight: 600 }}
                    style={{ color: canAfford ? undefined : '#ff8080' }}
                  >
                    {formatNumber(totalCost)}
                  </Typography>
                </Box>
                <Typography sx={{ color: 'lightgrey', fontSize: '90%' }}>
                  {t('You have:')} {formatNumber(inventory.money)}
                  <Diamond
                    sx={{ color: 'gold', fontSize: '95%', verticalAlign: 'middle', ml: 0.5 }}
                  />
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <GameButton onClick={onClose}>{t('Cancel')}</GameButton>
                <GameButton disabled={!totalCount || !canAfford} onClick={start} keybinding="Enter">
                  {t('Identify')}
                </GameButton>
              </Box>
            </Box>
          </Box>
        </GameDialog>
      )}
      {phase === 'results' && plan && (
        <GameDialog
          id="relic-appraiser-results"
          title={t('Relics Identified')}
          width="sm"
          height="50vh"
          showBackdrop
          onClose={onClose}
        >
          <Box
            sx={{
              p: 2,
              display: 'flex',
              flexDirection: 'column',
              flexGrow: 1,
              minHeight: 0,
              gap: 2,
            }}
          >
            <Box
              sx={{
                flexGrow: 1,
                overflowY: 'auto',
                minHeight: 0,
                display: 'flex',
                justifyContent: 'center',
              }}
            >
              <Box
                sx={{
                  m: 'auto',
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'center',
                  gap: 1,
                  p: 1,
                }}
              >
                {[...results]
                  .sort(
                    ([, a], [, b]) =>
                      rarities.indexOf(b.item.rarity) - rarities.indexOf(a.item.rarity) ||
                      a.item.name.localeCompare(b.item.name),
                  )
                  .map(([key, entry]) => (
                    <Box key={key}>{renderItem({ ...entry.item, stacks: entry.count })}</Box>
                  ))}
              </Box>
            </Box>
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <GameButton onClick={onClose} keybinding="Enter">
                {t('Return')}
              </GameButton>
            </Box>
          </Box>
        </GameDialog>
      )}
    </>
  );
};

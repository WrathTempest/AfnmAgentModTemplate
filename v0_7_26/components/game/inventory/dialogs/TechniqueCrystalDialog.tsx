import { Avatar, Box, Typography } from '@mui/material';
import { useMemo, useState } from 'react';
import { useSelector, useStore } from 'react-redux';
import { hasSectRaidRank } from '../../../../battle/playerProgression';
import { exchangeBattleCrystals } from '../../../../battle/progressionCommands';
import { battleInstructionStarted } from '../../../../battle/progressionFlags';
import { battleArtMap } from '../../../../data/battleArts/battleArts';
import { enhancementDust } from '../../../../data/items/technique/dust';
import type { RootState } from '../../../../store';
import {
  addItem,
  removeItemBatch,
  setCrystalDustLock,
} from '../../../../store/slices/inventorySlice';
import { addTechniqueBatch } from '../../../../store/slices/playerSlice';
import type { Item, TechniqueCrystalItem } from '../../../../types/item';
import { getTechniqueBackgroundGradient } from '../../../../util/getTechniqueBackgroundGradient';
import { getItemKey } from '../../../../util/itemMatching';
import { addMetric } from '../../../../util/playerMetrics';
import { t } from '../../../../util/translation';
import { GameButton } from '../../../mui/GameButton';
import { GameTooltip } from '../../../tooltip/GameTooltip';
import { ItemTooltip } from '../../../tooltip/ItemTooltip';
import { TechniqueTooltip } from '../../../tooltip/TechniqueTooltip';
import { GameDialog } from '../../GameDialog';
import ItemComponent from '../../ItemComponent';
import { BattleArtRewards } from '../BattleArtRewards';
import { battleCrystalPreview } from '../actions/battleCrystalActions';
import {
  crystalDustConversion,
  ringCrystals,
  selectedCrystals,
  techniqueDraws,
} from '../actions/crystalSelection';
import { useInventoryActionDialogs } from '../inventoryActionDialogs';
import { useInventoryActionContext } from '../useInventoryActionContext';
import { CrystalGrid } from './CrystalGrid';
import { getStickyValue, setStickyValue } from '../../../../util/stickyState';

const CRYSTAL_SELECTION_STORAGE_KEY = 'techniqueCrystalSelection';

type CrystalSelectionPreference =
  | { mode: 'all' }
  | { mode: 'custom'; quantities: [string, number][] };

function readCrystalSelectionPreference(): CrystalSelectionPreference | undefined {
  const stored = getStickyValue<unknown>(CRYSTAL_SELECTION_STORAGE_KEY, undefined);
  if (!stored || typeof stored !== 'object' || Array.isArray(stored)) return undefined;

  if ('mode' in stored && stored.mode === 'all') return { mode: 'all' };
  if (
    'mode' in stored &&
    stored.mode === 'custom' &&
    'quantities' in stored &&
    Array.isArray(stored.quantities) &&
    stored.quantities.every(
      (entry): entry is [string, number] =>
        Array.isArray(entry) &&
        entry.length === 2 &&
        typeof entry[0] === 'string' &&
        typeof entry[1] === 'number' &&
        Number.isFinite(entry[1]) &&
        entry[1] >= 0,
    )
  ) {
    return { mode: 'custom', quantities: stored.quantities };
  }
  return undefined;
}

interface Props {
  initialItem: Item;
  onClose: () => void;
}

export function TechniqueCrystalDialog({ initialItem, onClose }: Props) {
  const {
    inventory,
    player,
    flags,
    knownBattleArts,
    usageRestricted,
    dispatch,
    playSfx,
    getCombatEntity,
  } = useInventoryActionContext();
  const { setOpenItem, setResult } = useInventoryActionDialogs();
  const store = useStore<RootState>();
  const battleAvailable = useSelector(
    (state: RootState) => hasSectRaidRank(state.sect.rank) && !state.battles.active,
  );
  const crystals = useMemo(() => ringCrystals(inventory.items), [inventory.items]);
  const [selectionPreference, setSelectionPreference] = useState(readCrystalSelectionPreference);
  const [quantities, setQuantities] = useState(() => {
    if (selectionPreference?.mode === 'all') {
      return new Map(crystals.map((item) => [getItemKey(item), item.stacks]));
    }
    if (selectionPreference?.mode === 'custom') {
      const saved = new Map(selectionPreference.quantities);
      const key = getItemKey(initialItem);
      if (!saved.get(key)) saved.set(key, initialItem.stacks);
      return saved;
    }
    return new Map([[getItemKey(initialItem), initialItem.stacks]]);
  });
  const activeQuantities = useMemo(
    () =>
      selectionPreference?.mode === 'all'
        ? new Map(crystals.map((item) => [getItemKey(item), item.stacks]))
        : quantities,
    [crystals, quantities, selectionPreference],
  );
  const selection = selectedCrystals(crystals, activeQuantities);
  const total = selection.reduce((sum, item) => sum + item.stacks, 0);
  const techniques = techniqueDraws(selection, player.knownTechniques).learned.length;
  const battle = flags[battleInstructionStarted]
    ? battleCrystalPreview(selection, knownBattleArts, flags)
    : undefined;
  const { spent, dust } = crystalDustConversion(selection, inventory.lockedCrystalKeys);
  const lockedCount = total - spent.reduce((sum, item) => sum + item.stacks, 0);
  const allLocked = total > 0 && spent.length === 0;

  function applySelection(action: 'techniques' | 'battle' | 'dust') {
    const state = store.getState();
    const selected = selectedCrystals(ringCrystals(state.inventory.items), activeQuantities);
    if (!selected.length) return;
    if (action === 'battle') {
      if (!battle || usageRestricted || !battleAvailable) return;
      const learned: string[] = [];
      let first: TechniqueCrystalItem | undefined;
      for (const item of selected) {
        const names = dispatch(exchangeBattleCrystals(item.name, item.stacks));
        if (names.length && !first) first = item;
        learned.push(...names);
      }
      if (!first) return;
      const arts = learned.map((name) => battleArtMap[name]);
      setOpenItem({
        kind: 'battleArt',
        item: first,
        data: arts[0],
        onComplete: () => setResult(<BattleArtRewards arts={arts} />),
      });
    } else if (action === 'techniques') {
      const { learned, spent } = techniqueDraws(
        selected,
        state.player.player.knownTechniques,
        true,
      );
      if (!learned.length) return;
      dispatch(removeItemBatch(spent));
      dispatch(addTechniqueBatch(learned.map(({ name }) => ({ name }))));
      for (const item of spent) addMetric('techniqueCrystalsOpened/' + item.name, item.stacks);
      setOpenItem({
        item: spent[0],
        data: learned[0],
        onComplete: () =>
          setResult(
            <>
              <Typography sx={{ fontSize: '150%', textAlign: 'center', mb: 1 }}>
                {t('Unveiled {count} [[{count} | 1 : Technique | Techniques]]', {
                  count: learned.length,
                })}
              </Typography>
              <Box
                sx={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'center',
                  gap: '10px',
                  maxWidth: 400,
                }}
              >
                {learned.map((technique) => (
                  <GameTooltip
                    key={technique.name}
                    provider={() => (
                      <TechniqueTooltip
                        technique={technique}
                        entity={getCombatEntity()}
                        opponent={undefined}
                      />
                    )}
                  >
                    <Box>
                      <Avatar
                        src={technique.icon}
                        sx={{ border: '2px outset gold', width: 64, height: 64 }}
                        style={{ background: getTechniqueBackgroundGradient(technique) }}
                      />
                    </Box>
                  </GameTooltip>
                ))}
              </Box>
            </>,
          ),
      });
    } else {
      const conversion = crystalDustConversion(selected, state.inventory.lockedCrystalKeys);
      if (!conversion.dust) return;
      const reward = { ...enhancementDust, stacks: conversion.dust };
      dispatch(removeItemBatch(conversion.spent));
      dispatch(addItem({ name: reward.name, stacks: reward.stacks }));
      for (const item of conversion.spent)
        addMetric('techniqueCrystalsDismantled/' + item.name, item.stacks);
      setResult(
        <>
          <Typography sx={{ fontSize: '120%', mb: 1 }}>
            {t('Created {name}', { name: reward.name })}
          </Typography>
          <GameTooltip
            provider={() => (
              <ItemTooltip
                item={reward}
                equipped={undefined}
                entity={undefined}
                craftingEntity={undefined}
                player={player}
              />
            )}
          >
            <Box>
              <ItemComponent item={reward} equipped={false} />
            </Box>
          </GameTooltip>
        </>,
      );
    }
    playSfx('Crystal');
    onClose();
  }

  const changeSelection = (next: Map<string, number>) => {
    const currentQuantities = new Map<string, number>();
    for (const item of crystals) {
      const key = getItemKey(item);
      const amount = Math.min(item.stacks, next.get(key) ?? 0);
      if (next.has(key)) currentQuantities.set(key, amount);
    }
    const selectAll =
      crystals.length > 0 &&
      crystals.every((item) => currentQuantities.get(getItemKey(item)) === item.stacks);
    const preference: CrystalSelectionPreference = selectAll
      ? { mode: 'all' }
      : { mode: 'custom', quantities: [...currentQuantities] };
    setQuantities(currentQuantities);
    setSelectionPreference(preference);
    setStickyValue(CRYSTAL_SELECTION_STORAGE_KEY, preference);
    playSfx('SelectItem');
  };
  const costLabel = (count: number) =>
    count || !total
      ? t('Uses {count} [[{count} | 1 : crystal | crystals]]', { count })
      : t('All known');

  return (
    <GameDialog
      id="technique-crystals"
      title={t('Technique Crystals')}
      showBackdrop
      width="md"
      height="auto"
      onClose={onClose}
    >
      <CrystalGrid
        initialRealm={initialItem.realm}
        crystals={crystals}
        quantities={activeQuantities}
        total={total}
        lockedKeys={inventory.lockedCrystalKeys ?? []}
        allLocked={allLocked}
        onToggleLock={() => {
          dispatch(setCrystalDustLock({ keys: selection.map(getItemKey), locked: !allLocked }));
          playSfx('SelectItem');
        }}
        onChange={changeSelection}
      />
      <Typography sx={{ textAlign: 'center', my: 0.5, color: 'text.secondary' }}>
        {lockedCount
          ? t('Dust conversion skips {count} locked [[{count} | 1 : crystal | crystals]].', {
              count: lockedCount,
            })
          : t('Click the number on a selected stack to change the quantity.')}
      </Typography>
      {battle?.hint && <Box sx={{ textAlign: 'center', mb: 1 }}>{battle.hint}</Box>}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: battle ? 'repeat(3, 1fr)' : 'repeat(2, 1fr)',
          gap: 1.5,
          mb: 2,
          '& > button': { flexDirection: 'column', lineHeight: 1.3, py: 1 },
          '& small': { fontSize: '80%', color: 'inherit', opacity: 0.85 },
          '@media (max-height: 760px)': { mb: 1, '& > button': { py: 0.5 } },
          '@media (max-width: 680px)': {
            gridTemplateColumns: '1fr',
            gap: 1,
            '& > button': { flexDirection: 'row', justifyContent: 'space-between', gap: 1 },
          },
        }}
      >
        <GameButton disabled={!techniques} onClick={() => applySelection('techniques')}>
          {t('Learn Techniques')}
          <small>{costLabel(techniques)}</small>
        </GameButton>
        {battle && (
          <GameButton
            disabled={!battle.count || usageRestricted || !battleAvailable}
            onClick={() => applySelection('battle')}
          >
            {t('Learn Battle Arts')}
            <small>
              {usageRestricted || !battleAvailable || battle.hint
                ? t('Unavailable')
                : total > 0 && !battle.eligible
                  ? t('Select a school crystal')
                  : costLabel(battle.count)}
            </small>
          </GameButton>
        )}
        <GameButton disabled={!dust} onClick={() => applySelection('dust')}>
          {t('Convert to Dust')}
          <small>
            {allLocked
              ? t('All selected stacks locked')
              : t('{count} Enhancement Dust', { count: String(dust) })}
          </small>
        </GameButton>
      </Box>
    </GameDialog>
  );
}

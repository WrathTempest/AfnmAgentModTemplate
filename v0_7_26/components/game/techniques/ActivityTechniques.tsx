import { Avatar, Box, Typography } from '@mui/material';
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../../store';
import {
  setActivityMasteries,
  toggleMasteryLock,
  updatePlayer,
} from '../../../store/slices/playerSlice';
import type { KnownTechniqueMastery } from '../../../types/technique';
import { realms } from '../../../types/realm';
import { rarities } from '../../../types/rarity';
import { getAuctionAbilityTooltipString } from '../../../util/getAuctionAbilityTooltipString';
import { getCharisma } from '../../../util/getCharisma';
import { getCharismaDiscount } from '../../../util/getCharismaDiscount';
import { getIntimateTechniqueTooltipString } from '../../../util/getIntimateTechniqueTooltipString';
import { getMasteryPoints } from '../../../util/getMasteryPoints';
import {
  getMasteryQiCost,
  getMasteryRealm,
  getUpgradeCost,
  rollMasteries,
  RolledMastery,
} from '../../../util/masteryUtils';
import {
  activityKey,
  activityMasteries,
  activityPool,
  ActivityTechnique,
  ActivityMasteryRarityMap,
  ResolvedActivityMastery,
  masteredIntimateTechnique,
  masteredAuctionAbility,
  unlockedActivitySlots,
} from '../../../util/activityMastery';
import { t } from '../../../util/translation';
import { usePlaySfx } from '../../audio/usePlaySfx';
import { GameButton } from '../../mui/GameButton';
import { AuctionAbilityComponent } from '../AuctionAbilityComponent';
import { IntimateTechniqueComponent } from '../IntimateTechniqueComponent';
import { ActivityMasteryTooltip } from '../../tooltip/ActivityMasteryTooltip';
import {
  getActivityMasteryTooltipString,
  getIntimateLossTooltip,
} from '../../../util/getActivityMasteryTooltipString';
import { parseTooltipLine } from '../../tooltip/tooltipUtils';
import { DrinkElixirRow } from '../DrinkElixirRow';
import { GameDialog } from '../GameDialog';
import { MasteryOverwriteDialog } from './CraftingMasteryPreviewDialog';
import { MasteryDisplay } from './MasteryDisplay';
import { MasteryList } from './MasteryList';
import { MasteryRollDialog } from './MasteryRollDialog';

function label(technique: ActivityTechnique) {
  return t('energyCost' in technique ? (technique.displayName ?? technique.name) : technique.name);
}

export function ActivityTechniques({ techniques }: { techniques: ActivityTechnique[] }) {
  const [selected, setSelected] = useState<ActivityTechnique>();
  const playSfx = usePlaySfx();
  return (
    <Box
      sx={{
        flexGrow: 1,
        display: 'flex',
        flexWrap: 'wrap',
        alignContent: 'flex-start',
        gap: '5px',
        p: 1,
        overflowY: 'auto',
      }}
    >
      {techniques.map((technique) => {
        const inspect = () => {
          setSelected(technique);
          playSfx('ChangeTab');
        };
        return 'energyCost' in technique ? (
          <IntimateTechniqueComponent
            key={technique.name}
            technique={technique}
            energy={100}
            resources={{ pain: 0, rhythm: 0, harmony: 0, excitement: 0 }}
            typeMultiplier={0}
            onInspect={inspect}
          />
        ) : (
          <AuctionAbilityComponent
            key={technique.name}
            ability={technique}
            disabled={false}
            onInspect={inspect}
          />
        );
      })}
      {selected && (
        <GameDialog
          id="activity-mastery"
          width="lg"
          height="75vh"
          showBackdrop
          title={t('Technique Mastery')}
          onClose={() => setSelected(undefined)}
        >
          <ActivityMasteryEditor technique={selected} />
        </GameDialog>
      )}
    </Box>
  );
}

type Roll = RolledMastery<ActivityMasteryRarityMap>;
function resolvedRoll(roll: Roll): ResolvedActivityMastery {
  return { name: roll.masteryName, tier: roll.rarity, mastery: roll.rarityMap[roll.rarity] };
}

function ActivityMasteryEditor({ technique }: { technique: ActivityTechnique }) {
  const dispatch = useDispatch<AppDispatch>();
  const playSfx = usePlaySfx();
  const player = useSelector((s: RootState) => s.player.player);
  const breakthrough = useSelector((s: RootState) => s.breakthrough);
  const [rolls, setRolls] = useState<Roll[]>([]);
  const [reverted, setReverted] = useState<boolean[]>([]);
  const [preview, setPreview] = useState<number>();
  const key = activityKey(technique);
  const locked = player.lockedMasteries?.[key] ?? [];
  const actualRealm = player.realmOverride ?? player.realm;
  const masteryRealm = getMasteryRealm(actualRealm);
  const slots = unlockedActivitySlots(actualRealm);
  const cost = getMasteryQiCost(player.realm);
  const current = activityMasteries(player, technique);
  const save = (values: KnownTechniqueMastery[]) => {
    const hidden = player.activityMasteries?.[key]?.slice(slots.length) ?? [];
    dispatch(
      setActivityMasteries({
        key,
        masteries: [...values.map(({ name, tier }) => ({ name, tier })), ...hidden],
      }),
    );
  };
  const attempt = () => {
    const next = rollMasteries(
      slots.length,
      (realm) => activityPool(technique, realm),
      masteryRealm,
    );
    dispatch(updatePlayer({ ...player, qi: player.qi - cost }));
    setReverted(next.map((_, i) => !!current[i] && !!locked[i]));
    setRolls(next);
    playSfx('Confirm');
    next.forEach((_, i) => setTimeout(() => playSfx('MasteryUnveil'), i * 250));
  };
  const proposed = rolls.length
    ? rolls.map((roll, i) => (reverted[i] ? current[i] : resolvedRoll(roll)))
    : current;
  const intimatePreview =
    'energyCost' in technique ? masteredIntimateTechnique(technique, proposed) : undefined;
  const effects =
    'energyCost' in technique
      ? getIntimateTechniqueTooltipString(intimatePreview ?? technique)
      : getAuctionAbilityTooltipString(masteredAuctionAbility(technique, proposed), {
          discountMult: 2 - getCharismaDiscount(getCharisma(player, breakthrough), player.realm),
        });
  const renderMastery = (entry: ResolvedActivityMastery) => (
    <MasteryDisplay
      rarity={entry.tier}
      description={getActivityMasteryTooltipString(entry, technique)}
      tooltipProvider={() => <ActivityMasteryTooltip entry={entry} technique={technique} />}
    />
  );
  const header = (
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 2, my: 2 }}>
      <Avatar src={technique.icon} variant="rounded" sx={{ width: 64, height: 64 }} />
      <Box>
        <Typography variant="h5">{label(technique)}</Typography>
        <Typography>{parseTooltipLine(effects)}</Typography>
        {intimatePreview && (
          <Typography>
            {parseTooltipLine(
              t('Consumes <num>{cost}</num> Energy', { cost: intimatePreview.energyCost }) +
                ' ' +
                getIntimateLossTooltip(intimatePreview),
            )}
          </Typography>
        )}
      </Box>
    </Box>
  );
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', flexGrow: 1, minHeight: 0, m: 3 }}>
      {header}
      <Box sx={{ flexGrow: 1, overflowY: 'auto', minHeight: 0 }}>
        <MasteryList
          masteries={current}
          allowedMasteries={slots.length}
          renderMastery={renderMastery}
          lockedMastery={locked}
          onToggleLocked={(index) => dispatch(toggleMasteryLock({ techniqueName: key, index }))}
          onOverwriteMastery={setPreview}
          playSfx={playSfx}
        />
      </Box>
      {player.qi < cost && <DrinkElixirRow />}
      <Typography sx={{ textAlign: 'center' }}>
        {t('Available qi: {player_qi}', { player_qi: player.qi })}
      </Typography>
      <GameButton sx={{ alignSelf: 'center', px: 3 }} disabled={player.qi < cost} onClick={attempt}>
        {t('Attempt Mastery ({masteryCost} qi)', { masteryCost: cost })}
      </GameButton>
      <MasteryRollDialog
        showDialog={rolls.length > 0}
        newMastery={rolls}
        revertMastery={reverted}
        originalMasteries={current}
        totalPoints={getMasteryPoints(player, breakthrough)}
        maxRealm={masteryRealm}
        title={t('Technique Mastery')}
        header={header}
        renderMastery={(m, disabled, _, roll) => (
          <Box sx={{ display: 'flex', flexGrow: 1, opacity: disabled ? 0.45 : 1 }}>
            {renderMastery(roll ? resolvedRoll(roll) : m)}
          </Box>
        )}
        getUpgradeCost={getUpgradeCost}
        onConfirm={(final, flags) => {
          save(final.map((roll, i) => (flags[i] ? current[i] : resolvedRoll(roll))));
          setRolls([]);
        }}
        onUpdateMastery={setRolls}
        onUpdateRevert={setReverted}
      />
      {preview !== undefined && (
        <MasteryOverwriteDialog
          preview={{
            realm: slots[preview],
            masteries: Object.entries(activityPool(technique, slots[preview])).flatMap(
              ([name, map]) => {
                const currentTier = current[preview].tier;
                const tier = rarities.slice(rarities.indexOf(currentTier)).find((r) => map[r]);
                if (
                  !tier ||
                  (tier === 'transcendent' &&
                    realms.indexOf(masteryRealm) < realms.indexOf('pillarCreation'))
                )
                  return [];
                return [
                  {
                    mastery: { name, tier, mastery: map[tier] },
                    known: { name, tier },
                    canSelect: tier === currentTier,
                  },
                ];
              },
            ),
          }}
          currentMastery={current[preview]}
          currentMasteryName={current[preview].name}
          actualRealm={actualRealm}
          renderMastery={renderMastery}
          onClose={() => setPreview(undefined)}
          onSelect={(m) => save(current.map((old, i) => (i === preview ? m : old)))}
        />
      )}
    </Box>
  );
}

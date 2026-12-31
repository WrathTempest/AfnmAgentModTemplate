import { Box, Typography } from '@mui/material';
import React, { ReactNode, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getFullMasteryPool } from '../../../data/techniques/mastery/mastery';
import { attemptMasteryButton } from '../../../data/tutorial/tutorialIds';
import type { AppDispatch, RootState } from '../../../store';
import {
  toggleMasteryLock,
  updatePlayer,
  updateTechnique,
} from '../../../store/slices/playerSlice';
import { advanceTutorial } from '../../../store/slices/tutorialSlice';
import { Rarity, rarities } from '../../../types/rarity';
import { Realm, realms } from '../../../types/realm';
import {
  KnownTechnique,
  KnownTechniqueMastery,
  TechniqueMastery,
  TechniqueMasteryRarityMap,
} from '../../../types/technique';
import { usePlayerCombatEntities } from '../../hooks/usePlayerCombatEntities';
import { getMasteryPoints } from '../../../util/getMasteryPoints';
import { getVariablesFromEntity } from '../../../util/getVariablesFromEntity';
import { techniqueFromKnown } from '../../../util/techniqueFromKnown';
import { usePlaySfx } from '../../audio/usePlaySfx';
import { GameButton } from '../../mui/GameButton';
import { TechniqueMasteryTooltip } from '../../tooltip/TechniqueMasteryTooltip';
import { getMasteryTooltipString } from '../../../util/getMasteryTooltipString';
import TutorialWrapper from '../../tutorial/TutorialWrapper';
import { PowerBuckets, calculatePower } from '../../../util/calculatePower';
import { getTypeValueFromVariables } from '../../../util/getTypeValueFromVariables';
import { getTechniqueTypes } from '../../../util/techniqueTypes';
import { MasteryDisplay } from './MasteryDisplay';
import { MasteryList } from './MasteryList';
import { MasteryRollDialog } from './MasteryRollDialog';
import { DrinkElixirRow } from '../DrinkElixirRow';
import { MasteryPreview, MasteryPreviewDialog } from './MasteryPreviewDialog';
import { TechniqueMasteryHeader } from './TechniqueMasteryHeader';
import {
  getMasteryQiCost,
  getMasteryRealm,
  getUpgradeCost,
  isMasteryConditionMet,
  rollMasteries,
} from '../../../util/masteryUtils';
import { t } from '../../../util/translation';
import { questHighlightSx } from '../questHighlightSx';

interface EditTechniqueProps {
  technique: KnownTechnique;
  highlightMasteryButton?: boolean;
}

interface RolledMastery {
  rarityMap: TechniqueMasteryRarityMap;
  masteryName: string;
  rolledRarity: Rarity;
  rarity: Rarity;
  realm: Realm;
  usedMasteryPoints: number;
}

export const EditTechnique: React.FC<EditTechniqueProps> = (props) => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const playSfx = usePlaySfx();
  const dispatch = useDispatch<AppDispatch>();
  const player = useSelector((state: RootState) => state.player.player);
  const gameData = useSelector((state: RootState) => state.gameData);
  const breakthrough = useSelector((state: RootState) => state.breakthrough);

  const [showDialog, setShowDialog] = useState<boolean>(false);
  const [revertMastery, setRevertMastery] = useState<boolean[]>([]);
  const lockedMastery =
    useSelector(
      (state: RootState) => state.player.player.lockedMasteries?.[props.technique.name],
    ) ?? [];
  const [newMastery, setNewMastery] = useState<RolledMastery[]>([]);
  const [previewMasteries, setPreviewMasteries] = useState<MasteryPreview | undefined>(undefined);

  let technique = props.technique;
  if (newMastery.length > 0 && showDialog) {
    const mastery: KnownTechniqueMastery[] = newMastery.map((m) => ({
      name: m.masteryName,
      tier: m.rarity,
    }));

    if (technique.mastery) {
      for (let i = 0; i < newMastery.length; i++) {
        if (revertMastery[i] && technique.mastery.length > i) {
          mastery[i] = technique.mastery[i];
        }
      }
    }

    technique = {
      ...technique,
      mastery,
    };
  }
  const actual = techniqueFromKnown(technique);
  const original = techniqueFromKnown(props.technique);

  const entity = getPlayerCombatEntity();
  const variables = getVariablesFromEntity(entity).asRecord();
  variables.converted = 1;

  const actualRealm = player.realmOverride ?? player.realm;

  const actualTypes = getTechniqueTypes(actual);
  const powerBuckets: PowerBuckets = {
    basePower: entity.stats.power,
    enhancement: actual.enhancement ?? 0,
    buffPower: variables.power - entity.stats.power,
    affinityMult: getTypeValueFromVariables(variables, 'Affinity', actualTypes, actual.noneType),
    boostMult: getTypeValueFromVariables(variables, 'Boost', actualTypes, actual.noneType),
    masteryMult: 0,
  };

  if (actual.mastery) {
    for (const mastery of actual.mastery) {
      if (mastery.kind === 'power' && !mastery.condition) {
        powerBuckets.masteryMult += mastery.percentage / 100;
      }
    }
  }
  variables.power = calculatePower(powerBuckets);

  const masteryRealm = getMasteryRealm(actualRealm);
  const allowedMasteries = realms.indexOf(masteryRealm);

  const renderMastery = (m: TechniqueMastery): ReactNode => {
    return (
      <MasteryDisplay
        rarity={m.rarity ?? 'mundane'}
        description={getMasteryTooltipString(m, { entity, variables, parentTechnique: actual })}
        tooltipProvider={() => (
          <TechniqueMasteryTooltip
            mastery={m}
            technique={actual}
            entity={getPlayerCombatEntity()}
          />
        )}
      />
    );
  };

  const rollMastery = () => {
    const rolled = rollMasteries(
      allowedMasteries,
      (realm) => getFullMasteryPool(actual, realm),
      masteryRealm,
      gameData.flags,
    );

    setRevertMastery(rolled.map((_, i) => lockedMastery[i] ?? false));
    setNewMastery(rolled);
  };

  const renderMasteryForDialog = (
    mastery: TechniqueMastery,
    disabled: boolean,
    _index: number,
    rolled?: RolledMastery,
  ): ReactNode => {
    const masteryToRender = rolled
      ? { ...rolled.rarityMap[rolled.rarity]!, rarity: rolled.rarity }
      : mastery;

    if (disabled) {
      return (
        <Box
          sx={{
            flexGrow: 1,
            display: 'flex',
            position: 'relative',
            mr: rolled ? '96px' : undefined,
            ml: !rolled ? '96px' : undefined,
          }}
        >
          <Box
            sx={{
              flexGrow: 1,
              display: 'flex',
              opacity: 0.6,
            }}
          >
            {renderMastery(masteryToRender)}
          </Box>
          <Box
            sx={{
              width: '100%',
              height: '100%',
              position: 'absolute',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
            }}
          >
            <Box
              sx={{
                width: '100%',
                height: '2px',
                background: 'rgba(0,0,0,0.3)',
              }}
            />
          </Box>
        </Box>
      );
    }

    return (
      <Box
        sx={{
          flexGrow: 1,
          display: 'flex',
          ml: !rolled ? '96px' : undefined,
        }}
      >
        {renderMastery(masteryToRender)}
      </Box>
    );
  };

  const handleMasteryConfirm = (finalMastery: RolledMastery[], revertFlags: boolean[]) => {
    const mastery: KnownTechniqueMastery[] = finalMastery.map((m) => ({
      name: m.masteryName,
      tier: m.rarity,
    }));

    if (props.technique.mastery) {
      for (let i = 0; i < finalMastery.length; i++) {
        if (revertFlags[i] && props.technique.mastery.length > i) {
          mastery[i] = props.technique.mastery[i];
        }
      }
    }

    dispatch(
      updateTechnique({
        ...props.technique,
        mastery: mastery,
      }),
    );
    setShowDialog(false);
  };

  const renderHeader = (): ReactNode => (
    <TechniqueMasteryHeader
      technique={props.technique}
      actual={actual}
      entity={entity}
      variables={variables}
      powerBuckets={powerBuckets}
    />
  );

  const masteryCost = getMasteryQiCost(player.realm);

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        m: 3,
        flexGrow: 1,
      }}
    >
      {renderHeader()}
      <Box
        sx={{
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
          mt: 2,
          overflowY: 'auto',
          flexBasis: 0,
          minHeight: 0,
        }}
      >
        <MasteryList
          masteries={original.mastery ?? []}
          allowedMasteries={allowedMasteries}
          renderMastery={renderMastery}
          lockedMastery={lockedMastery}
          onToggleLocked={(index) => {
            dispatch(toggleMasteryLock({ techniqueName: props.technique.name, index }));
          }}
          onOverwriteMastery={(index) => {
            const rarity = original.mastery?.[index]?.rarity ?? 'mundane';
            const allMasteries = getFullMasteryPool(actual, realms[index + 1]);
            const canRollTranscendent =
              realms.indexOf(actualRealm) >= realms.indexOf('pillarCreation');
            // Keys whose value (or override) comes from the technique's own
            // upgradeMasteries object. These are the "common" upgrade stats
            // (Increase power bonus, Increase protection bonus, etc.) and must
            // always sort to the end of the list, after the realm-pool unique
            // stats (Building Focus, Building Barrier, etc.).
            const upgradeKeys = new Set(Object.keys(actual.upgradeMasteries ?? {}));
            setPreviewMasteries({
              realm: realms[index + 1],
              masteries: Object.keys(allMasteries)
                .filter(
                  (e) =>
                    (canRollTranscendent || allMasteries[e].rarity !== 'transcendent') &&
                    isMasteryConditionMet(allMasteries[e], masteryRealm, gameData.flags),
                )
                .map((e) => {
                  let mastery = allMasteries[e][rarity];
                  const selectable = mastery !== undefined;

                  let r = rarity;
                  while (!mastery) {
                    r = rarities[rarities.indexOf(r) + 1];
                    mastery = allMasteries[e][r];
                  }

                  return {
                    mastery: { ...mastery, rarity: r },
                    known: { name: e, tier: r },
                    canSelect: selectable,
                    isUpgrade: upgradeKeys.has(e),
                  };
                })
                .filter((entry) => canRollTranscendent || entry.known.tier !== 'transcendent')
                .sort((a, b) => {
                  // Group by source first: realm pool entries before upgrade
                  // masteries. Within each group, sort by rarity ascending.
                  if (a.isUpgrade !== b.isUpgrade) {
                    return a.isUpgrade ? 1 : -1;
                  }
                  return rarities.indexOf(a.mastery.rarity!) - rarities.indexOf(b.mastery.rarity!);
                }),
            });
          }}
          playSfx={playSfx}
        />
      </Box>
      {player.qi < masteryCost && (
        <Box sx={{ my: 1 }}>
          <DrinkElixirRow />
        </Box>
      )}
      <Typography
        sx={{
          textAlign: 'center',
        }}
      >
        {t('Available qi: {player_qi}', { player_qi: player.qi })}
      </Typography>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
        }}
      >
        <TutorialWrapper elementId={attemptMasteryButton}>
          <Box sx={props.highlightMasteryButton ? questHighlightSx : undefined}>
            <GameButton
              disabled={masteryCost > player.qi}
              onClick={() => {
                const newPlayer = { ...player };
                newPlayer.qi -= masteryCost;

                dispatch(updatePlayer(newPlayer));

                rollMastery();
                setShowDialog(true);
                playSfx('Confirm');
                dispatch(advanceTutorial(attemptMasteryButton));

                for (let i = 0; i < allowedMasteries; i++) {
                  setTimeout(() => {
                    playSfx('MasteryUnveil');
                  }, i * 250);
                }
              }}
              sx={{ px: 3 }}
            >
              {t('Attempt Mastery ({masteryCost} qi)', { masteryCost: masteryCost })}
            </GameButton>
          </Box>
        </TutorialWrapper>
      </Box>
      <MasteryRollDialog
        showDialog={showDialog}
        newMastery={newMastery}
        revertMastery={revertMastery}
        originalMasteries={original.mastery}
        totalPoints={getMasteryPoints(player, breakthrough)}
        maxRealm={masteryRealm}
        title={t('Master Technique')}
        header={renderHeader()}
        renderMastery={renderMasteryForDialog}
        getUpgradeCost={getUpgradeCost}
        onConfirm={handleMasteryConfirm}
        onUpdateMastery={setNewMastery}
        onUpdateRevert={setRevertMastery}
      />
      {previewMasteries && (
        <MasteryPreviewDialog
          preview={previewMasteries}
          technique={props.technique}
          actual={actual}
          actualRealm={actualRealm}
          renderMastery={renderMastery}
          onClose={() => setPreviewMasteries(undefined)}
        />
      )}
    </Box>
  );
};

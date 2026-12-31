import { Avatar, Box, Divider, Typography } from '@mui/material';
import React, { ReactNode, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { attemptMasteryButton } from '../../../data/tutorial/tutorialIds';
import type { AppDispatch, RootState } from '../../../store';
import {
  toggleMasteryLock,
  updatePlayer,
  updateCraftingTechnique,
} from '../../../store/slices/playerSlice';
import { advanceTutorial } from '../../../store/slices/tutorialSlice';
import { Rarity, rarities } from '../../../types/rarity';
import { Realm, realms } from '../../../types/realm';
import { getMasteryPoints } from '../../../util/getMasteryPoints';
import { usePlaySfx } from '../../audio/usePlaySfx';
import { GameButton } from '../../mui/GameButton';
import { GameTooltip } from '../../tooltip/GameTooltip';
import { CraftingTechniqueMasteryTooltip } from '../../tooltip/CraftingTechniqueMasteryTooltip';
import { CraftingTechniqueTooltip } from '../../tooltip/CraftingTechniqueTooltip';
import { getCraftingMasteryTooltipString } from '../../../util/getCraftingMasteryTooltipString';
import { getCraftingTechniqueTooltipString } from '../../../util/getCraftingTechniqueTooltipString';
import { parseTooltipLine } from '../../tooltip/tooltipUtils';
import TutorialWrapper from '../../tutorial/TutorialWrapper';
import {
  CraftingTechniqueMastery,
  CraftingTechniqueMasteryRarityMap,
  KnownCraftingTechnique,
  KnownCraftingTechniqueMastery,
} from '../../../types';
import { craftingTechniqueFromKnown } from '../../../util/craftingTechniqueFromKnown';
import { getCraftingVariables } from '../../../util/craftingUtils';
import { usePlayerCraftingEntities } from '../../hooks/usePlayerCraftingEntities';
import { defaultProgressState, defaultRecipeStats } from '../../tooltip/defaultCraftingState';
import { getFullMasteryPool } from '../../../data/crafting/mastery/mastery';
import { craftingTechniqueTypeToBg } from '../../../types/crafting';
import { CraftingMasteryPreviewDialog } from './CraftingMasteryPreviewDialog';
import { MasteryDisplay } from './MasteryDisplay';
import { MasteryList } from './MasteryList';
import { MasteryRollDialog } from './MasteryRollDialog';
import { DrinkElixirRow } from '../DrinkElixirRow';
import {
  getMasteryQiCost,
  getMasteryRealm,
  getUpgradeCost,
  isMasteryConditionMet,
  rollMasteries,
} from '../../../util/masteryUtils';
import { t } from '../../../util/translation';
import { questHighlightSx } from '../questHighlightSx';

interface EditCraftingTechniqueProps {
  technique: KnownCraftingTechnique;
  highlightMasteryButton?: boolean;
}

interface RolledMastery {
  rarityMap: CraftingTechniqueMasteryRarityMap;
  masteryName: string;
  rolledRarity: Rarity;
  rarity: Rarity;
  realm: Realm;
  usedMasteryPoints: number;
}

export const EditCraftingTechnique: React.FC<EditCraftingTechniqueProps> = (props) => {
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  const playSfx = usePlaySfx();
  const dispatch = useDispatch<AppDispatch>();
  const player = useSelector((state: RootState) => state.player.player);
  const gameData = useSelector((state: RootState) => state.gameData);
  const breakthrough = useSelector((state: RootState) => state.breakthrough);

  const [showDialog, setShowDialog] = useState<boolean>(false);
  const [revertMastery, setRevertMastery] = useState<boolean[]>([]);
  const lockedMastery = useSelector(
    (state: RootState) => state.player.player.lockedMasteries?.[props.technique.technique] ?? [],
  );
  const [newMastery, setNewMastery] = useState<RolledMastery[]>([]);
  const [previewMasteries, setPreviewMasteries] = useState<
    | {
        realm: Realm;
        masteries: {
          mastery: CraftingTechniqueMastery;
          known: KnownCraftingTechniqueMastery;
          canSelect: boolean;
        }[];
      }
    | undefined
  >(undefined);

  let technique = props.technique;
  if (newMastery.length > 0 && showDialog) {
    const mastery: KnownCraftingTechniqueMastery[] = newMastery.map((m) => ({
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
  const actual = craftingTechniqueFromKnown(technique);
  const original = craftingTechniqueFromKnown(props.technique);

  const entity = getPlayerCraftingEntity();

  const actualRealm = player.realmOverride ?? player.realm;

  const variables = getCraftingVariables(entity, defaultRecipeStats, defaultProgressState);

  if (actual.mastery) {
    for (const mastery of actual.mastery) {
      if (mastery.kind === 'control' && !mastery.condition) {
        variables.control *= 1 + mastery.percentage / 100;
      } else if (mastery.kind === 'intensity' && !mastery.condition) {
        variables.intensity *= 1 + mastery.percentage / 100;
      }
    }
  }

  const masteryRealm = getMasteryRealm(actualRealm);
  const allowedMasteries = realms.indexOf(masteryRealm);

  const renderMastery = (m: CraftingTechniqueMastery): ReactNode => {
    return (
      <MasteryDisplay
        rarity={m.rarity ?? 'mundane'}
        description={getCraftingMasteryTooltipString(m, { variables })}
        tooltipProvider={() => (
          <CraftingTechniqueMasteryTooltip
            mastery={m}
            technique={actual}
            entity={entity}
            recipe={defaultRecipeStats}
            progressState={defaultProgressState}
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
    mastery: CraftingTechniqueMastery,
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
            {renderMastery(masteryToRender as CraftingTechniqueMastery)}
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
        {renderMastery(masteryToRender as CraftingTechniqueMastery)}
      </Box>
    );
  };

  const handleMasteryConfirm = (finalMastery: RolledMastery[], revertFlags: boolean[]) => {
    const mastery: KnownCraftingTechniqueMastery[] = finalMastery.map((m) => ({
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
      updateCraftingTechnique({
        ...props.technique,
        mastery: mastery,
      }),
    );
    setShowDialog(false);
  };

  const createMasteryTitle = () => {
    return (
      <>
        <Box
          sx={{
            display: 'flex',
          }}
        >
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <Box
              sx={{
                display: 'flex',
              }}
            >
              <GameTooltip
                provider={() => (
                  <CraftingTechniqueTooltip
                    technique={actual}
                    entity={entity}
                    recipe={defaultRecipeStats}
                    progressState={defaultProgressState}
                  />
                )}
              >
                <Avatar
                  sx={{
                    width: '64px',
                    height: '64px',
                    border: '1px outset gold',
                  }}
                  src={actual.icon}
                  style={{
                    background: craftingTechniqueTypeToBg[actual.type],
                  }}
                />
              </GameTooltip>
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  ml: 3,
                }}
              >
                <Typography
                  sx={{
                    fontSize: '250%',
                    fontWeight: 600,
                  }}
                >
                  {t(actual.displayName ?? actual.name)}
                </Typography>
              </Box>
            </Box>
            <Box
              sx={{
                ml: '90px',
              }}
            >
              {parseTooltipLine(getCraftingTechniqueTooltipString(actual, { variables }))}
            </Box>
          </Box>

          <Box
            sx={{
              flexGrow: 1,
            }}
          />
        </Box>
        <Box
          sx={{
            width: '100%',
            display: 'flex',
            mt: 5,
          }}
        >
          <Divider sx={{ flexGrow: 1, alignSelf: 'center' }} />
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              mx: 3,
            }}
          >
            <Typography
              sx={{
                fontSize: '150%',
              }}
            >
              {t('Crafting Action Mastery')}
            </Typography>
          </Box>
          <Divider sx={{ flexGrow: 1, alignSelf: 'center' }} />
        </Box>
      </>
    );
  };

  const createMasteryPreviewDialog = () => {
    if (!previewMasteries) {
      return null;
    }
    return (
      <CraftingMasteryPreviewDialog
        preview={previewMasteries}
        technique={props.technique}
        currentMastery={original.mastery?.[realms.indexOf(previewMasteries.realm) - 1]}
        actualRealm={actualRealm}
        renderMastery={renderMastery}
        onClose={() => setPreviewMasteries(undefined)}
      />
    );
  };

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
      {createMasteryTitle()}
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
            dispatch(
              toggleMasteryLock({
                techniqueName: props.technique.technique,
                index,
              }),
            );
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
              {t('Attempt Mastery ({masteryCost} qi)', {
                masteryCost: masteryCost,
              })}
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
        title={t('Master Crafting Action')}
        header={createMasteryTitle()}
        renderMastery={renderMasteryForDialog}
        getUpgradeCost={getUpgradeCost}
        onConfirm={handleMasteryConfirm}
        onUpdateMastery={setNewMastery}
        onUpdateRevert={setRevertMastery}
      />
      {createMasteryPreviewDialog()}
    </Box>
  );
};

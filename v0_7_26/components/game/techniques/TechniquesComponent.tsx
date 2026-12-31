import { GameFlowBinding } from '../../../mcp/GameFlowBinding';
import { choiceFlow } from '../../../mcp/choiceFlow';
import { Badge, Box, Tab, Typography } from '@mui/material';
import React, { ReactNode, useContext } from 'react';
import { useBuildPlanningTime } from '../../hooks/useBuildPlanningTime';
import { useDispatch, useSelector } from 'react-redux';
import { t } from '../../../util/translation';
import { doneAuction } from '../../../data/flags/auctionFlags';
import {
  craftingTechniquesTab,
  manualsTab,
  stancesTab,
  techniquesTab,
} from '../../../data/tutorial/tutorialIds';
import type { AppDispatch, RootState } from '../../../store';
import { usePlaySfx } from '../../audio/usePlaySfx';
import { setLastSeenCraftingLoadoutLength } from '../../../store/slices/playerSlice';
import { setCurrentTechniquesTab } from '../../../store/slices/characterUiPreferencesSlice';
import { advanceTutorial } from '../../../store/slices/tutorialSlice';
import TutorialWrapper from '../../tutorial/TutorialWrapper';
import { ActionsLoadout } from '../ActionsLoadout';
import { AuctionAbilities } from './AuctionAbilities';
import { ManageStances } from './ManageStances';
import { ManualsList } from './ManualsList';
import { TechniqueList } from './TechniqueList';
import { IntimateTechniques } from './IntimateTechniques';
import { FigmentStancesManager } from './FigmentStancesManager';
import { doneDualCultivation } from '../../../data/flags/dualCultivationFlags';
import { ActionsList } from '../ActionsList';
import { ScrollableTabs } from '../../mui/ScrollableTabs';
import { getCraftingLoadoutLength } from '../../../util/getCraftingLoadoutLength';
import { getTechniqueSlots } from '../../../util/getTechniqueSlots';
import { getTotalStances } from '../../../util/getTotalStances';
import { GameSettings } from '../../contexts/gameSettings/gameSettingsContext';
import { useModTabs } from '../../../mod/useModTabs';
import { ModTabContent } from '../../../mod/ModTabContent';
import { useTutorialSurface } from '../../tutorial/tutorialContext';
import { GameDialogDepthContext } from '../GameDialogDepthContext';
import { questHighlightSx } from '../questHighlightSx';

import { PlayerBattleArts } from '../../../screens/battles/PlayerBattleArts';
import { battleTutorialTargets } from '../../../data/tutorial/sectBattleTutorial';
import { battleInstructionStarted } from '../../../battle/progressionFlags';

interface TechniquesComponentProps {
  highlightBattleArtsPreparationStep?: boolean;
  highlightFestivalMixedStanceStep?: boolean;
  highlightFestivalTechniqueMasteryStep?: boolean;
  highlightFestivalCraftingMasteryStep?: boolean;
}

type BuiltInTechniqueTab =
  | 'stances'
  | 'battleArts'
  | 'lifeform'
  | 'manuals'
  | 'techniques'
  | 'loadout'
  | 'actions'
  | 'auction'
  | 'dualCultivation';

export const TechniquesComponent: React.FC<TechniquesComponentProps> = ({
  highlightBattleArtsPreparationStep = false,
  highlightFestivalMixedStanceStep = false,
  highlightFestivalTechniqueMasteryStep = false,
  highlightFestivalCraftingMasteryStep = false,
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const playSfx = usePlaySfx();
  const gameData = useSelector((state: RootState) => state.gameData);
  const player = useSelector((state: RootState) => state.player);
  const { hideEmptySlotWarnings } = useContext(GameSettings);
  const evokedFigmentId = useSelector(
    (state: RootState) => state.breakthrough.lifeFlourishing?.evokedFigmentId,
  );
  const modTabs = useModTabs('techniques');
  const currentTab = useSelector(
    (state: RootState) => state.characterUiPreferences.currentTechniquesTab ?? 'stances',
  );
  // The stance editors also open independently for disciples, figments and Style Builder.
  useBuildPlanningTime(
    currentTab === 'stances' || currentTab === 'lifeform' ? undefined : 'techniques',
  );
  const dialog = useContext(GameDialogDepthContext);
  useTutorialSurface('techniques:' + currentTab, (dialog?.depth ?? 0) + 0.5, dialog?.id);
  const setCurrentTab = (val: BuiltInTechniqueTab | string) => {
    dispatch(setCurrentTechniquesTab(val));
  };
  const slots = getTechniqueSlots(player.player.realm);
  const totalStances = getTotalStances(player.player);
  const hasEmptyStanceSlots =
    !hideEmptySlotWarnings &&
    (player.player.stances.filter((e) => e.techniques.filter((e) => e).length !== slots).length >
      0 ||
      player.numStancesSeen < totalStances);

  // Check for empty crafting loadout slots
  const craftingLoadoutLength = getCraftingLoadoutLength(
    player.player.realm,
    player.player.socialStats.craftskill,
  );
  const hasCraftingEmptySlots =
    !hideEmptySlotWarnings &&
    craftingLoadoutLength > (player.lastSeenCraftingLoadoutLength ?? -1) &&
    player.player.craftingLoadout.length < craftingLoadoutLength &&
    player.player.craftingTechniques.length >= craftingLoadoutLength;

  const createContent = (): ReactNode => {
    switch (currentTab) {
      case 'battleArts':
        return <PlayerBattleArts highlightPreparation={highlightBattleArtsPreparationStep} />;
      case 'stances':
        return <ManageStances highlightMixedStanceStep={highlightFestivalMixedStanceStep} />;
      case 'techniques':
        return <TechniqueList highlightQiPunch={highlightFestivalTechniqueMasteryStep} />;
      case 'loadout':
        return <ActionsLoadout />;
      case 'actions':
        return <ActionsList highlightCraftingMasteryStep={highlightFestivalCraftingMasteryStep} />;
      case 'auction':
        return <AuctionAbilities />;
      case 'dualCultivation':
        return <IntimateTechniques />;
      case 'lifeform':
        return <FigmentStancesManager />;
      case 'manuals':
        return <ManualsList />;
      default: {
        const modTab = modTabs.find((entry) => entry.id === currentTab);
        if (modTab) {
          return <ModTabContent key={modTab.key} tab={modTab} />;
        }
        return <ManualsList />;
      }
    }
  };

  return (
    <Box
      sx={{
        flexGrow: 1,
        display: "flex",
        flexDirection: "column",
        mt: 1
      }}>
      <GameFlowBinding flow={() => {
        const tabs = ['stances', 'manuals', 'techniques', 'loadout', 'actions'];
        if (evokedFigmentId) tabs.push('lifeform');
        if (gameData.flags?.[battleInstructionStarted]) tabs.push('battleArts');
        if (gameData.flags?.[doneAuction]) tabs.push('auction');
        if (gameData.flags?.[doneDualCultivation]) tabs.push('dualCultivation');
        return choiceFlow('techniques_section', currentTab, tabs.map(id => ({ id, label: id, select: () => {
          setCurrentTab(id);
          if (id === 'stances') dispatch(advanceTutorial(stancesTab));
          if (id === 'manuals') dispatch(advanceTutorial(manualsTab));
          if (id === 'techniques') dispatch(advanceTutorial(techniquesTab));
          if (id === 'loadout') dispatch(setLastSeenCraftingLoadoutLength(craftingLoadoutLength));
          if (id === 'actions') dispatch(advanceTutorial(craftingTechniquesTab));
          playSfx('ChangeTab');
        } })));
      }} />
      <ScrollableTabs
        value={currentTab}
        onChange={(_e, val) => {
          setCurrentTab(val);
          playSfx('ChangeTab');
        }}
        textColor="secondary"
        indicatorColor="secondary"
        variant="scrollable"
        scrollButtons="auto"
        sx={{
          pl: 1,
          mr: 8,
        }}
      >
        <Tab
          sx={
            highlightFestivalMixedStanceStep && currentTab !== 'stances'
              ? questHighlightSx
              : undefined
          }
          onClick={() => {
            dispatch(advanceTutorial(stancesTab));
          }}
          label={
            <TutorialWrapper elementId={stancesTab}>
              <Badge
                badgeContent={
                  <Box
                    sx={{
                      background: 'red',
                      color: 'white',
                      borderRadius: '50%',
                      width: '15px',
                      height: '15px',
                      p: 0.25,
                      mt: 2,
                      pointerEvents: 'none',
                    }}
                    style={{
                      opacity: hasEmptyStanceSlots ? undefined : 0,
                    }}
                  >
                    <Typography sx={{
                      lineHeight: "12px"
                    }}>!</Typography>
                  </Box>
                }
                anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
              >
                <Typography
                  sx={{
                    fontSize: "150%",
                    fontWeight: 600
                  }}>
                  {t('Stances')}
                </Typography>
              </Badge>
            </TutorialWrapper>
          }
          value="stances"
          onMouseEnter={() => playSfx('Hover')}
        />
        {evokedFigmentId && (
          <Tab
            label={
              <Typography
                sx={{
                  fontSize: "150%",
                  fontWeight: 600
                }}>
                {t('Lifeform')}
              </Typography>
            }
            value="lifeform"
            onMouseEnter={() => playSfx('Hover')}
          />
        )}
        <Tab
          onClick={() => {
            setCurrentTab('manuals');
            dispatch(advanceTutorial(manualsTab));
          }}
          label={
            <TutorialWrapper elementId={manualsTab}>
              <Typography
                sx={{
                  fontSize: "150%",
                  fontWeight: 600
                }}>
                {t('Manuals', undefined, 'manuals')}
              </Typography>
            </TutorialWrapper>
          }
          value="manuals"
          onMouseEnter={() => playSfx('Hover')}
        />
        <Tab
          onClick={() => {
            setCurrentTab('techniques');
            dispatch(advanceTutorial(techniquesTab));
          }}
          sx={
            highlightFestivalTechniqueMasteryStep && currentTab !== 'techniques'
              ? questHighlightSx
              : undefined
          }
          label={
            <TutorialWrapper elementId={techniquesTab}>
              <Typography
                sx={{
                  fontSize: "150%",
                  fontWeight: 600
                }}>
                {t('Techniques', undefined, 'techniques')}
              </Typography>
            </TutorialWrapper>
          }
          value="techniques"
          onMouseEnter={() => playSfx('Hover')}
        />
        {gameData.flags?.[battleInstructionStarted] && (
          <Tab sx={highlightBattleArtsPreparationStep && currentTab !== 'battleArts' ? questHighlightSx : undefined} value="battleArts" onClick={() => {
            setCurrentTab('battleArts');
          }} onMouseEnter={() => playSfx('Hover')} label={
            <TutorialWrapper elementId={battleTutorialTargets.tab}>
              <Typography sx={{ fontSize: '150%', fontWeight: 600 }}>{t('Battle Arts')}</Typography>
            </TutorialWrapper>
          } />
        )}
        <Tab
          onClick={() => {
            if (player.lastSeenCraftingLoadoutLength !== craftingLoadoutLength) {
              dispatch(setLastSeenCraftingLoadoutLength(craftingLoadoutLength));
            }
          }}
          label={
            <Badge
              badgeContent={
                <Box
                  sx={{
                    background: 'red',
                    color: 'white',
                    borderRadius: '50%',
                    width: '15px',
                    height: '15px',
                    p: 0.25,
                    mt: 2,
                    pointerEvents: 'none',
                  }}
                  style={{
                    opacity: hasCraftingEmptySlots ? undefined : 0,
                  }}
                >
                  <Typography sx={{
                    lineHeight: "12px"
                  }}>!</Typography>
                </Box>
              }
              anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
            >
              <Typography
                sx={{
                  fontSize: "150%",
                  fontWeight: 600
                }}>
                {t('Crafting Loadout')}
              </Typography>
            </Badge>
          }
          value="loadout"
          onMouseEnter={() => playSfx('Hover')}
        />
        <Tab
          sx={
            highlightFestivalCraftingMasteryStep && currentTab !== 'actions'
              ? questHighlightSx
              : undefined
          }
          onClick={() => {
            setCurrentTab('actions');
            dispatch(advanceTutorial(craftingTechniquesTab));
          }}
          label={
            <TutorialWrapper elementId={craftingTechniquesTab}>
              <Typography
                sx={{
                  fontSize: "150%",
                  fontWeight: 600
                }}>
                {t('Crafting Actions')}
              </Typography>
            </TutorialWrapper>
          }
          value="actions"
          onMouseEnter={() => playSfx('Hover')}
        />
        {gameData?.flags?.[doneAuction] && (
          <Tab
            label={
              <Typography
                sx={{
                  fontSize: "150%",
                  fontWeight: 600
                }}>
                {t('Auction Abilities')}
              </Typography>
            }
            value="auction"
            onMouseEnter={() => playSfx('Hover')}
          />
        )}
        {gameData?.flags?.[doneDualCultivation] && (
          <Tab
            label={
              <Typography
                sx={{
                  fontSize: "150%",
                  fontWeight: 600
                }}>
                {t('Intimate Techniques')}
              </Typography>
            }
            value="dualCultivation"
            onMouseEnter={() => playSfx('Hover')}
          />
        )}
        {modTabs.map((modTab) => (
          <Tab
            key={modTab.key}
            value={modTab.id}
            label={
              <Typography
                sx={{
                  fontSize: "150%",
                  fontWeight: 600
                }}>
                {t(modTab.title)}
              </Typography>
            }
            onMouseEnter={() => playSfx('Hover')}
          />
        ))}
      </ScrollableTabs>
      <Box
        sx={{
          flexGrow: 1,
          display: "flex",
          pb: 1,
          minWidth: 0
        }}>
        {createContent()}
      </Box>
    </Box>
  );
};

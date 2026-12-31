import { cssVariableStyle } from '../../util/inlineStyles';
import { Box, Typography, useTheme } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import ItemComponent from '../../components/game/ItemComponent';
import { getFullItem } from '../../util/getFullItem';
import TutorialWrapper from '../../components/tutorial/TutorialWrapper';
import { advanceTutorial } from '../../store/slices/tutorialSlice';
import type { AppDispatch, RootState } from '../../store';
import {
  currentHarvestSection,
  futureHarvestSection,
  harvestButton,
  plantButton,
} from '../../data/tutorial/tutorialIds';
import { t } from '../../util/translation';

import panelHeader from '../../assets/screens/herbField/panelHeader.png';
import { GameButton } from '../../components/mui/GameButton';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { ItemTooltip } from '../../components/tooltip/ItemTooltip';
import { usePlayerCombatEntities } from '../../components/hooks/usePlayerCombatEntities';
import { usePlayerCraftingEntities } from '../../components/hooks/usePlayerCraftingEntities';
import { SoundEffectName } from '../../types/audio';

interface HarvestModePanelProps {
  currentHarvest: Array<{ item: string; count: number }>;
  futureHarvest: Array<{ item: string; count: number; daysRemaining: number }>;
  nextHarvestDaysRemaining: number;
  onHarvest: () => void;
  onSwitchToPlant: () => void;
  playSfx: (sfx: SoundEffectName) => void;
}

export const HarvestModePanel: React.FC<HarvestModePanelProps> = ({
  currentHarvest,
  futureHarvest,
  nextHarvestDaysRemaining,
  onHarvest,
  onSwitchToPlant,
  playSfx: _playSfx,
}) => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  const player = useSelector((state: RootState) => state.player.player);

  // Resolve only when a tooltip is inspected. The global getters share the work
  // across items and refresh after appearance, translation or mod changes too.
  const getTooltipEntities = () => ({
    entity: getPlayerCombatEntity(),
    craftingEntity: getPlayerCraftingEntity(),
  });

  const dispatch = useDispatch<AppDispatch>();
  const theme = useTheme();
  const isDarkMode = theme.palette.mode === 'dark';

  return (
    <>
      <Box
        aria-label={t('Harvest mode panel header')}
        sx={{
          position: 'relative',
          marginBottom: '8px',
          marginLeft: '-12px',
          marginRight: '-12px',
          marginTop: '-12px',
        }}
      >
        <Box
          sx={{
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
            padding: '12px 20px',
          }}
          style={{
            backgroundImage: `url(${panelHeader})`,
            borderBottom: isDarkMode
              ? '2px solid rgba(212, 175, 55, 0.4)'
              : '2px solid rgba(107, 68, 35, 0.5)',
          }}
        >
          <Typography
            sx={{
              color: '#FFD700',
              textAlign: 'center',
              fontSize: '22px',
              fontWeight: 'bold',
              fontFamily: 'fancyFont',
              textShadow: '3px 3px 6px rgba(0,0,0,0.9), 0 0 10px rgba(255, 215, 0, 0.3)',
              letterSpacing: '1px',
            }}
          >
            {t('Harvest')}
          </Typography>
        </Box>
      </Box>

      <Box
        aria-label={t('Harvest status and upcoming harvests')}
        sx={{
          flex: 1,
          overflowY: 'auto',
          padding: '12px',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
          '&::-webkit-scrollbar': {
            width: '8px',
          },
          '&::-webkit-scrollbar-track': {
            background: 'var(--afnm-harvestmodepanel-3-0)',
            borderRadius: '4px',
          },
          '&::-webkit-scrollbar-thumb': {
            background: 'linear-gradient(135deg, #8B6F47, #D4AF37)',
            borderRadius: '4px',
            '&:hover': {
              background: 'linear-gradient(135deg, #A0845A, #FFD700)',
            },
          },
        }}
        style={cssVariableStyle({
          '--afnm-harvestmodepanel-3-0': isDarkMode
            ? 'rgba(0, 0, 0, 0.3)'
            : 'rgba(212, 175, 55, 0.1)',
        })}
      >
        {/* Current Harvest Section */}
        <TutorialWrapper elementId={currentHarvestSection}>
          <Box>
            <Typography
              sx={{
                fontSize: '16px',
                fontWeight: 'bold',
                fontFamily: 'normalFont',
                marginBottom: '8px',
              }}
              style={{
                color: isDarkMode ? '#22C55E' : '#15803D',
                textShadow: isDarkMode
                  ? '1px 1px 2px rgba(0, 0, 0, 0.8)'
                  : '1px 1px 2px rgba(255, 255, 255, 0.8)',
              }}
            >
              {t('Ready to Harvest')}
            </Typography>
            {currentHarvest.length > 0 ? (
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                  gap: '8px',
                  padding: '8px',
                  borderRadius: '8px',
                }}
                style={{
                  background: isDarkMode ? 'rgba(34, 197, 94, 0.15)' : 'rgba(34, 197, 94, 0.08)',
                  border: isDarkMode
                    ? '2px solid rgba(34, 197, 94, 0.4)'
                    : '2px solid rgba(21, 128, 61, 0.3)',
                }}
              >
                {currentHarvest.map(({ item: itemName, count }) => {
                  const item = getFullItem({ name: itemName });
                  if (!item) return null;
                  const itemWithCount = { ...item, stacks: count };
                  return (
                    <Box
                      key={itemName}
                      sx={{
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                      }}
                    >
                      <GameTooltip
                        provider={() => (
                          <ItemTooltip
                            item={itemWithCount}
                            equipped={undefined}
                            {...getTooltipEntities()}
                            player={player}
                          />
                        )}
                      >
                        <Box>
                          <ItemComponent
                            item={itemWithCount}
                            equipped={false}
                            size="70px"
                            borderThickness="4px"
                            removeOverlays
                            showStackCount
                          />
                        </Box>
                      </GameTooltip>
                    </Box>
                  );
                })}
              </Box>
            ) : (
              <Typography
                sx={{
                  fontSize: '14px',
                  fontFamily: 'normalFont',
                  fontStyle: 'italic',
                }}
                style={{
                  color: isDarkMode ? 'rgba(255, 255, 255, 0.5)' : 'rgba(0, 0, 0, 0.4)',
                }}
              >
                {t('No crops ready')}
              </Typography>
            )}
          </Box>
        </TutorialWrapper>

        {/* Future Harvest Section */}
        {futureHarvest.length > 0 && (
          <TutorialWrapper elementId={futureHarvestSection}>
            <Box>
              <Typography
                sx={{
                  fontSize: '16px',
                  fontWeight: 'bold',
                  fontFamily: 'normalFont',
                  marginBottom: '8px',
                }}
                style={{
                  color: isDarkMode ? '#FFA500' : '#C77700',
                  textShadow: isDarkMode
                    ? '1px 1px 2px rgba(0, 0, 0, 0.8)'
                    : '1px 1px 2px rgba(255, 255, 255, 0.8)',
                }}
              >
                {t('Growing ({maxDaysRemaining} days)', {
                  maxDaysRemaining: nextHarvestDaysRemaining,
                })}
              </Typography>
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                  gap: '8px',
                  padding: '8px',
                  borderRadius: '8px',
                }}
                style={{
                  background: isDarkMode ? 'rgba(255, 165, 0, 0.15)' : 'rgba(255, 165, 0, 0.08)',
                  border: isDarkMode
                    ? '2px solid rgba(255, 165, 0, 0.4)'
                    : '2px solid rgba(199, 119, 0, 0.3)',
                }}
              >
                {futureHarvest.map(({ item: itemName, count }) => {
                  const item = getFullItem({ name: itemName });
                  if (!item) return null;
                  const itemWithCount = { ...item, stacks: count };
                  return (
                    <Box
                      key={itemName}
                      sx={{
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                      }}
                    >
                      <GameTooltip
                        provider={() => (
                          <ItemTooltip
                            item={itemWithCount}
                            equipped={undefined}
                            {...getTooltipEntities()}
                            player={player}
                          />
                        )}
                      >
                        <Box>
                          <ItemComponent
                            item={itemWithCount}
                            equipped={false}
                            size="70px"
                            borderThickness="4px"
                            removeOverlays
                            showStackCount
                          />
                        </Box>
                      </GameTooltip>
                    </Box>
                  );
                })}
              </Box>
            </Box>
          </TutorialWrapper>
        )}
      </Box>

      {/* Action Buttons */}
      <Box
        aria-label={t('Harvest actions')}
        sx={{
          display: 'flex',
          gap: '12px',
          padding: '12px',
          marginTop: '8px',
        }}
        style={{
          borderTop: isDarkMode
            ? '2px solid rgba(212, 175, 55, 0.4)'
            : '2px solid rgba(107, 68, 35, 0.5)',
        }}
      >
        <TutorialWrapper elementId={harvestButton}>
          <GameButton
            data-controller-default="true"
            data-herb-garden-action="harvest"
            onClick={() => {
              onHarvest();
              dispatch(advanceTutorial(harvestButton));
            }}
            disabled={currentHarvest.length === 0}
            aria-label={
              currentHarvest.length === 0
                ? t('No crops ready to harvest')
                : t('Harvest {count} ready [[{count} | 1 : crop | crops]]', {
                    count: currentHarvest.length,
                  })
            }
            fullWidth
            fancyBorder={currentHarvest.length > 0}
          >
            {t('HARVEST')}
          </GameButton>
        </TutorialWrapper>
        <TutorialWrapper elementId={plantButton}>
          <GameButton
            onClick={() => {
              onSwitchToPlant();
              dispatch(advanceTutorial(plantButton));
            }}
            aria-label={t('Switch to plant mode')}
            data-herb-garden-action="mode"
            data-controller-key="herb-garden-mode"
            data-controller-default={currentHarvest.length === 0 ? 'true' : undefined}
            fullWidth
          >
            {t('PLANT')}
          </GameButton>
        </TutorialWrapper>
      </Box>
    </>
  );
};

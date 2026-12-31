import { Box, Typography } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../../store';
import { advanceTutorial } from '../../../store/slices/tutorialSlice';
import { GameTooltip } from '../../tooltip/GameTooltip';
import { GameTooltipBox } from '../../tooltip/GameTooltipBox';
import { TooltipLine } from '../../tooltip/TooltipLine';
import { parseTooltipLine } from '../../tooltip/tooltipUtils';
import { GameButton } from '../../mui/GameButton';
import TutorialWrapper from '../../tutorial/TutorialWrapper';
import { beginCraftButton } from '../../../data/tutorial/tutorialIds';
import CraftingLoadoutSelector from './CraftingLoadoutSelector';
import { sublimeButtonTextSx } from './sublimeButtonTextSx';
import { t } from '../../../util/translation';
import type { RecipeCraftButtonsProps } from '../../../types/components';

const RecipeCraftButtons: React.FC<RecipeCraftButtonsProps> = ({
  selected,
  canStartCraft,
  days,
  isButtonDisabled,
  disabledReason,
  disabledLabel,
  handleBeginCraft,
  canSublime,
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const player = useSelector((state: RootState) => state.player.player);

  if (!canStartCraft || !selected) {
    return (
      <Box
        sx={{
          mt: 3,
        }}
      />
    );
  }

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        mt: 0.25,
      }}
    >
      <CraftingLoadoutSelector />

      {player.craftingLoadout.length === 0 && (
        <Typography
          sx={{
            color: 'darkred',
            textAlign: 'center',
            fontSize: '120%',
            fontWeight: 600,
            mb: 2,
          }}
        >
          {t('No Crafting Actions Set')}
        </Typography>
      )}

      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          gap: 5,
        }}
      >
        <TutorialWrapper elementId={beginCraftButton}>
          <GameTooltip
            disabled={!isButtonDisabled || !disabledReason}
            provider={() => (
              <GameTooltipBox>
                <TooltipLine>{parseTooltipLine(disabledReason ?? '')}</TooltipLine>
              </GameTooltipBox>
            )}
          >
            {/* Single entry point. Once harmony crafting is unlocked this opens
                the harmony picker, which also carries the basic craft option. */}
            <GameButton
              data-controller-key="recipe-begin-craft"
              onClick={() => {
                dispatch(advanceTutorial(beginCraftButton));
                handleBeginCraft(canSublime);
              }}
              disabled={isButtonDisabled}
              keybinding="Enter"
            >
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                {/* While disabled the label drops to the short form so the
                    reason fits on one line, and drops the gold styling. */}
                <Typography
                  sx={[
                    {
                      fontSize: '120%',
                    },
                    canSublime && !isButtonDisabled ? sublimeButtonTextSx() : { mx: 1 },
                  ]}
                >
                  {isButtonDisabled
                    ? `${t('Begin Craft')}${disabledLabel ? ` (${disabledLabel})` : ''}`
                    : canSublime
                      ? t('Choose Harmony & Begin Craft')
                      : t('Begin Craft')}
                </Typography>
                <Typography
                  sx={{
                    fontSize: '100%',
                    lineHeight: '5px',
                    mx: 1,
                    opacity: 0.7,
                  }}
                >
                  {t('{days} [[{days} | 1 : day | days]]', { days })}
                </Typography>
              </Box>
            </GameButton>
          </GameTooltip>
        </TutorialWrapper>
      </Box>
    </Box>
  );
};

export default RecipeCraftButtons;

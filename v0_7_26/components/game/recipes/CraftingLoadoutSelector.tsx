import { AutorenewOutlined, Done } from '@mui/icons-material';
import { Box, Typography } from '@mui/material';
import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../../store';
import { changeCraftingLoadout } from '../../../store/slices/playerSlice';
import { GameTooltip } from '../../tooltip/GameTooltip';
import { GameTooltipBox } from '../../tooltip/GameTooltipBox';
import { generateCraftingLoadoutName } from '../../../util/generateLoadoutName';
import { PopoverButton } from '../../mui/PopoverButton';
import CraftingActionComponent from '../CraftingActionComponent';
import { craftingTechniqueMap } from '../../../data/crafting/allActions';
import { usePlaySfx } from '../../audio/usePlaySfx';
import { KnownCraftingTechnique } from '../../../types/craftingTechnique';
import { GameDialog } from '../GameDialog';
import { EditCraftingTechnique } from '../techniques/EditCraftingTechnique';
import { t } from '../../../util/translation';

// Width cap for each loadout's action-icon row in the "Change Crafting
// Loadout" popover (issue #10797). Crafting actions are 75px wide with 8px
// left margins, so 10 icons fit at ~830px before the next icon would wrap.
const LOADOUT_ACTIONS_MAX_WIDTH = 840;

// Shows the current crafting loadout with a popover to switch between the
// player's stored loadouts. Rendered both on the recipe view and on the
// harmony selection dialog so the player can adjust their loadout after seeing
// which harmony best suits the item they are about to craft. Renders nothing
// unless the player has more than one stored loadout to choose from.
const CraftingLoadoutSelector: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const playSfx = usePlaySfx();
  const player = useSelector((state: RootState) => state.player.player);
  const [editingTechnique, setEditingTechnique] = useState<KnownCraftingTechnique | undefined>(
    undefined,
  );

  // Right-click on a loadout action opens its mastery screen (issue #10046).
  const openMastery = (techniqueName: string) => {
    const known = player.craftingTechniques.find((kt) => kt.technique === techniqueName);
    if (known) {
      setEditingTechnique(known);
      playSfx('ChangeTab');
    }
  };

  if ((player.storedCraftingLoadouts?.length ?? 0) <= 1) {
    return null;
  }

  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "center"
      }}>
      <Typography
        sx={{
          fontWeight: 600,
          fontSize: "100%",
          alignSelf: "center",
          whiteSpace: "nowrap",
          opacity: 0.7
        }}>
        {t('Current Loadout:')}
      </Typography>
      <GameTooltip
        placement="avoid"
        provider={() => (
          <GameTooltipBox removeWidthLimit>
            <Box
              sx={{
                display: "flex",
                flexDirection: "column"
              }}>
              <Typography
                sx={{
                  fontWeight: 600,
                  fontSize: "120%",
                  alignSelf: "center"
                }}>
                {player.currentCraftingLoadout?.name ??
                  generateCraftingLoadoutName(player.craftingLoadout)}
              </Typography>
              <Box
                sx={{
                  display: "flex",
                  flexWrap: "wrap"
                }}>
                {player.craftingLoadout
                  .map((e) => craftingTechniqueMap[e])
                  .filter((e) => e !== undefined)
                  .map((e) => (
                    <CraftingActionComponent key={e.name} technique={e} successChance={1} />
                  ))}
              </Box>
            </Box>
          </GameTooltipBox>
        )}
      >
        <Typography
          sx={{
            fontWeight: 600,
            fontSize: "100%",
            alignSelf: "center",
            ml: 0.5,
            whiteSpace: "nowrap",
            textOverflow: "ellipsis",
            overflow: "hidden",
            minWidth: 0,
            maxWidth: 240
          }}>
          {player.currentCraftingLoadout?.name ??
            generateCraftingLoadoutName(player.craftingLoadout)}
        </Typography>
      </GameTooltip>
      <PopoverButton
        onMouseEnter={() => playSfx('Hover')}
        buttonContent={
          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <Typography sx={{
                  fontSize: "120%"
                }}>{t('Change Crafting Loadout')}</Typography>
              </GameTooltipBox>
            )}
          >
            <AutorenewOutlined sx={{ width: '16px', height: '16px' }} />
          </GameTooltip>
        }
        buttonStyle="icon"
        size="small"
        sx={{ alignSelf: 'center' }}
      >
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: "5px"
          }}>
          {player.storedCraftingLoadouts
            ?.map((e, i) => ({ e, i }))
            .map(({ e, i }) => (
              <Box
                key={i}
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  p: 1,
                  background: 'rgba(0,0,0,0.1)',

                  '&:hover': {
                    background: 'rgba(0,0,0,0.2)',
                  }
                }}>
                <Box
                  role="button"
                  tabIndex={0}
                  onClick={() => {
                    dispatch(changeCraftingLoadout(e.id));
                    playSfx('ChangeTab');
                  }}
                  onMouseEnter={() => playSfx('Hover')}
                  sx={{
                    display: "flex",
                    flexGrow: 1,
                    cursor: 'pointer'
                  }}>
                  <Done
                    sx={{
                      alignSelf: 'center',
                      mr: 1,
                    }}
                    style={{
                      opacity: e.id === player.currentCraftingLoadout?.id ? 1 : 0,
                    }}
                  />
                  <Typography sx={{ pointerEvents: 'none', alignSelf: 'center' }}>
                    {e.name}
                  </Typography>
                </Box>
                {/* Bound the actions row so a long loadout wraps inside the
                    popover instead of expanding past the screen edge (issue
                    #10797). flexWrap carries the overflow onto a new line. */}
                <Box
                  data-testid="loadout-actions"
                  style={{ maxWidth: LOADOUT_ACTIONS_MAX_WIDTH }}
                  sx={{
                    display: "flex",
                    flexWrap: "wrap",
                    mt: 0.5
                  }}>
                  {e.loadout
                    .map((name) => craftingTechniqueMap[name])
                    .filter((e) => e !== undefined)
                    .map((tech) => (
                      <Box data-controller-context-label={t('Edit')}
                        key={tech.name}
                        onContextMenu={(ev) => {
                          ev.preventDefault();
                          openMastery(tech.name);
                        }}
                        onMouseEnter={() => playSfx('Hover')}
                      >
                        <CraftingActionComponent technique={tech} successChance={1} />
                      </Box>
                    ))}
                </Box>
              </Box>
            ))}
        </Box>
      </PopoverButton>
      {editingTechnique && (
        <GameDialog
          id="crafting-loadout-edit-technique"
          onClose={() => setEditingTechnique(undefined)}
          width="lg"
          showBackdrop
          title={t('Edit Crafting Action')}
        >
          <EditCraftingTechnique technique={editingTechnique} />
        </GameDialog>
      )}
    </Box>
  );
};

export default CraftingLoadoutSelector;

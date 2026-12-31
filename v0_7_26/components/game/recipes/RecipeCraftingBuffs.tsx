import { Avatar, Badge, Box, Typography } from '@mui/material';
import { usePlayerCraftingEntities } from '../../hooks/usePlayerCraftingEntities';
import { GameTooltip } from '../../tooltip/GameTooltip';
import { CraftingBuffTooltip } from '../../tooltip/CraftingBuffTooltip';
import { defaultProgressState, defaultRecipeStats } from '../../tooltip/defaultCraftingState';
import { t } from '../../../util/translation';
import type { RecipeCraftingBuffsProps } from '../../../types/components';

const RecipeCraftingBuffs: React.FC<RecipeCraftingBuffsProps> = ({ craftingBuffs }) => {
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexWrap: 'wrap',
        gap: 0.5,
      }}
    >
      <Typography
        sx={{
          alignSelf: 'center',
          fontSize: '100%',
          lineHeight: 1,
          color: 'text.primary',
          opacity: 0.7,
        }}
      >
        {t('Buffs:')}
      </Typography>
      {craftingBuffs.map((e) => (
        <GameTooltip
          key={e.name}
          provider={() => (
            <CraftingBuffTooltip
              buff={e}
              entity={getPlayerCraftingEntity()}
              recipe={defaultRecipeStats}
              progressState={defaultProgressState}
            />
          )}
        >
          <Badge
            badgeContent={
              <Box
                sx={{
                  background: 'black',
                  color: 'white',
                  borderRadius: '50%',
                  p: 0.25,
                  marginTop: '-15px',
                  marginRight: '20px',
                  width: '14px',
                  height: '14px',
                  border: '1px outset gold',
                }}
              >
                <Typography
                  sx={{
                    textAlign: 'center',
                    fontSize: '85%',
                    lineHeight: '12px',
                    ml: '-1px',
                  }}
                >
                  {e.stacks}
                </Typography>
              </Box>
            }
            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          >
            <Avatar
              sx={{
                width: '28px',
                height: '28px',
                border: '1px outset gold',
                background: 'rgb(50,50,50)',
              }}
              src={e.icon}
            />
          </Badge>
        </GameTooltip>
      ))}
    </Box>
  );
};

export default RecipeCraftingBuffs;

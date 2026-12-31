import { cssVariableStyle } from '../../../util/inlineStyles';
import { PushPin, PushPinOutlined } from '@mui/icons-material';
import { IconButton } from '@mui/material';
import { GameTooltip } from '../../tooltip/GameTooltip';
import { GameTooltipBox } from '../../tooltip/GameTooltipBox';
import { TooltipLine } from '../../tooltip/TooltipLine';
import { t } from '../../../util/translation';
import type { RecipePinButtonProps } from '../../../types/components';

const RecipePinButton: React.FC<RecipePinButtonProps> = ({
  isPinned,
  selected,
  pinnedRecipes,
  setPinnedRecipes,
}) => {
  return (
    <GameTooltip
      provider={() => (
        <GameTooltipBox>
          <TooltipLine>
            {isPinned
              ? t('Unpin this recipe')
              : t(
                  "Pin this recipe. Pinned recipes can be viewed in the 'Pinned' tab, and their ingredients will be highlighted in shops.",
                )}
          </TooltipLine>
        </GameTooltipBox>
      )}
    >
      <IconButton
        data-controller-ignore
        sx={{
          position: 'absolute',
          top: 0,
          left: -30,
          transform: 'var(--afnm-recipepinbutton-3-0)',
        }}
        onClick={() => {
          if (isPinned) {
            setPinnedRecipes(pinnedRecipes.filter((e) => e !== selected.name));
          } else {
            setPinnedRecipes([...pinnedRecipes, selected.name]);
          }
        }}
        style={cssVariableStyle({
          '--afnm-recipepinbutton-3-0': isPinned ? undefined : 'rotate(45deg)',
        })}
      >
        {isPinned ? <PushPin /> : <PushPinOutlined />}
      </IconButton>
    </GameTooltip>
  );
};

export default RecipePinButton;

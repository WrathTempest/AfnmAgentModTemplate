import { AutorenewOutlined, Done, Edit } from '@mui/icons-material';
import { Box, Checkbox, FormControlLabel, SxProps, Theme, Typography } from '@mui/material';
import React from 'react';
import { AutoUseLoadout } from '../../types/entity';
import { generateAutoUseLoadoutName } from '../../util/generateLoadoutName';
import { t } from '../../util/translation';
import { usePlaySfx } from '../audio/usePlaySfx';
import { GameIconButton } from '../mui/GameIconButton';
import { PopoverButton } from '../mui/PopoverButton';
import { GameTooltip } from '../tooltip/GameTooltip';
import { GameTooltipBox } from '../tooltip/GameTooltipBox';

/** The name shown for a loadout: its custom name, or the generated one. */
const autoUseLoadoutDisplayName = (loadout: AutoUseLoadout | undefined): string =>
  !loadout || loadout.autoName || loadout.name.length === 0
    ? generateAutoUseLoadoutName(loadout?.slots ?? [])
    : loadout.name;

interface AutoUseEnabledCheckboxProps {
  enabled: boolean;
  onToggleEnabled: (enabled: boolean) => void;
  sx?: SxProps<Theme>;
}

/**
 * The auto-use kill switch. Shared by the loadout rows on the stances and
 * crafting-actions screens and by the in-combat / in-craft item bars, so the
 * control reads and behaves identically everywhere it appears.
 */
export const AutoUseEnabledCheckbox: React.FC<AutoUseEnabledCheckboxProps> = ({
  enabled,
  onToggleEnabled,
  sx,
}) => {
  const playSfx = usePlaySfx();

  return (
    <GameTooltip
      provider={() => (
        <GameTooltipBox>
          <Typography
            sx={{
              fontSize: '120%',
            }}
          >
            {t('Turn the auto-use loadout on or off. The slotted items are kept either way.')}
          </Typography>
        </GameTooltipBox>
      )}
    >
      <FormControlLabel
        sx={{ m: 0, ...sx }}
        control={
          <Checkbox
            size="small"
            color="secondary"
            checked={enabled}
            onChange={(e) => {
              onToggleEnabled(e.target.checked);
              playSfx('Select');
            }}
          />
        }
        label={
          <Typography
            sx={{
              fontSize: '85%',
              opacity: 0.9,
              textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
            }}
          >
            {t('Use auto-use items')}
          </Typography>
        }
      />
    </GameTooltip>
  );
};

interface AutoUseRowControlsProps {
  currentLoadout: AutoUseLoadout | undefined;
  /** All saved loadouts, listed in the switcher popover. */
  storedLoadouts: AutoUseLoadout[] | undefined;
  enabled: boolean;
  onChangeLoadout: (loadoutId: string) => void;
  onToggleEnabled: (enabled: boolean) => void;
  /** Opens the full loadout editor dialog. */
  onOpen: () => void;
}

/**
 * Loadout name, loadout switcher, kill switch and edit button, sitting at the
 * right end of an auto-use row. Shared by the combat row on the stances screen
 * and the crafting row on the actions screen so both offer the same controls.
 */
export const AutoUseRowControls: React.FC<AutoUseRowControlsProps> = ({
  currentLoadout,
  storedLoadouts,
  enabled,
  onChangeLoadout,
  onToggleEnabled,
  onOpen,
}) => {
  const playSfx = usePlaySfx();

  return (
    <>
      <Typography
        style={{
          opacity: enabled ? 0.75 : 0.35,
          fontStyle: enabled ? undefined : 'italic',
        }}
        sx={{
          fontSize: '85%',
          mr: 0.5,
        }}
      >
        {autoUseLoadoutDisplayName(currentLoadout)}
      </Typography>
      <PopoverButton
        disabled={!storedLoadouts?.length}
        onMouseEnter={() => playSfx('Hover')}
        buttonContent={
          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <Typography
                  sx={{
                    fontSize: '120%',
                  }}
                >
                  {t('Change Loadout')}
                </Typography>
              </GameTooltipBox>
            )}
          >
            <AutorenewOutlined sx={{ fontSize: '18px' }} />
          </GameTooltip>
        }
        buttonStyle="icon"
        size="small"
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: '5px',
            p: 0.5,
          }}
        >
          {storedLoadouts?.map((loadout) => (
            <Box
              role="button"
              tabIndex={0}
              key={loadout.id}
              onClick={() => {
                onChangeLoadout(loadout.id);
                playSfx('ChangeTab');
              }}
              onMouseEnter={() => playSfx('Hover')}
              sx={{
                display: 'flex',
                p: 1,
                background: 'rgba(0,0,0,0.1)',
                cursor: 'pointer',
                '&:hover': { background: 'rgba(0,0,0,0.2)' },
              }}
            >
              <Done
                sx={{
                  alignSelf: 'center',
                  mr: 1,
                }}
                style={{
                  opacity: loadout.id === currentLoadout?.id ? 1 : 0,
                }}
              />
              <Typography sx={{ pointerEvents: 'none', alignSelf: 'center' }}>
                {autoUseLoadoutDisplayName(loadout)}
              </Typography>
            </Box>
          ))}
        </Box>
      </PopoverButton>
      <AutoUseEnabledCheckbox
        enabled={enabled}
        onToggleEnabled={onToggleEnabled}
        sx={{ mr: 0.5 }}
      />
      <GameIconButton onClick={onOpen} tooltip={t('Edit auto-use items')}>
        <Edit sx={{ fontSize: '18px' }} />
      </GameIconButton>
    </>
  );
};

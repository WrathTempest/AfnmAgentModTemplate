import { cssVariableStyle } from '../../../util/inlineStyles';
import { ReactElement, useRef, useState } from 'react';
import { ManualStance } from '../../../types';
import { Box, Divider, Typography } from '@mui/material';
import { usePlaySfx } from '../../audio/usePlaySfx';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../../store';
import { getTotalStances } from '../../../util/getTotalStances';
import { techniqueFromKnown } from '../../../util/techniqueFromKnown';
import { GameTooltip } from '../../tooltip/GameTooltip';
import { TechniqueTooltip } from '../../tooltip/TechniqueTooltip';
import { usePlayerCombatEntities } from '../../hooks/usePlayerCombatEntities';
import { GameDialog } from '../GameDialog';
import { GameButton } from '../../mui/GameButton';
import { updatePlayer } from '../../../store/slices/playerSlice';
import { getRulePreviewText } from '../../../util/storedRuleUtils';
import { t } from '../../../util/translation';
import { TechniqueAvatar } from './TechniqueAvatar';

interface AddManualStanceProps {
  manualStance: ManualStance;
}

export const AddManualStance: React.FC<AddManualStanceProps> = (props) => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const playSfx = usePlaySfx();
  const player = useSelector((state: RootState) => state.player);
  const dispatch = useDispatch<AppDispatch>();
  const combatEntity = getPlayerCombatEntity();

  const isDisabled = getTotalStances(player.player) - player.player.stances.length <= 0;
  const hasUnknownTechniques = props.manualStance.stance.some(
    (name) => !player.player.knownTechniques.find((k) => k.name === name),
  );
  const hasRule = props.manualStance.stanceRule;

  const ref = useRef<HTMLDivElement>(null);
  const [confirm, setConfirmed] = useState<boolean>(false);

  const createTechniquePreview = (technique: string, index: number): ReactElement => {
    const known = player.player.knownTechniques.find((e) => e.name === technique);
    // Pass `{ name: technique }` when unknown so we still get the real icon/element
    const actual = techniqueFromKnown(known ?? { name: technique });

    return (
      <GameTooltip
        key={index}
        provider={() => (
          <TechniqueTooltip technique={actual} entity={combatEntity} opponent={undefined} />
        )}
      >
        <TechniqueAvatar
          technique={actual}
          entity={combatEntity}
          size="medium"
          showUnknown={!known}
          sx={{ ml: 2, mt: 2 }}
        />
      </GameTooltip>
    );
  };
  return (
    <>
      <Box sx={{
        position: "relative"
      }}>
        <Box
          role="button"
          tabIndex={0}
          ref={ref}
          onClick={() => {
            if (hasUnknownTechniques) return;
            setConfirmed(true);
            playSfx('OpenEquip');
          }}
          onMouseEnter={() => !hasUnknownTechniques && playSfx('Hover')}
          style={cssVariableStyle({
            '--afnm-addmanualstance-4-0': hasUnknownTechniques
              ? 'rgba(0,0,0,0.15)'
              : 'rgba(0,0,0,0.1)',
            cursor: hasUnknownTechniques ? 'not-allowed' : 'pointer',
            opacity: hasUnknownTechniques ? 0.6 : undefined,
          })}
          sx={{
            display: "flex",
            flexDirection: "column",
            background: 'rgba(0,0,0,0.15)',
            border: '1px solid rgba(0,0,0,0.2)',
            borderRadius: '2px',
            m: 2,
            py: 2,

            '&:hover': {
              background: 'var(--afnm-addmanualstance-4-0)',
            }
          }}>
          <Box
            sx={{
              display: "flex",
              flexDirection: "row",
              alignItems: 'center'
            }}>
            <Typography
              sx={{
                fontSize: "150%",
                fontWeight: 600,
                ml: 2,
                mb: 1,
                flexGrow: 7
              }}>
              {t(props.manualStance.displayName ?? props.manualStance.name)}
            </Typography>
            {hasRule && (
              <Typography sx={{
                pr: 2
              }}>
                {t('Recommended Rule [{rule}]', {
                  rule: getRulePreviewText(hasRule),
                })}
              </Typography>
            )}
          </Box>

          <Divider orientation="horizontal"></Divider>
          <Box sx={{
            display: "flex"
          }}>{props.manualStance.stance.map(createTechniquePreview)}</Box>
        </Box>
        {confirm && (
          <GameDialog
            id="add-manual-stance-confirm"
            onClose={() => setConfirmed(false)}
            showBackdrop
            width="sm"
            height="15vh"
            removePad
          >
            <Box
              ref={ref}
              sx={{
                display: "flex",
                flexDirection: "column",
                mt: 1,
                height: "90%"
              }}>
              <Typography
                sx={{
                  fontSize: "150%",
                  fontWeight: 600,
                  mb: 5,
                  textAlign: 'center'
                }}>
                {t('Add this stance to your stance list?')}
              </Typography>
              <GameButton
                disabled={isDisabled}
                sx={{ ml: 4, mr: 4 }}
                onClick={() => {
                  const newPlayer = { ...player.player };
                  newPlayer.stances = [...newPlayer.stances];
                  newPlayer.stances.push({
                    name: props.manualStance.name,
                    autoName: false,
                    techniques: [...props.manualStance.stance],
                  });
                  dispatch(updatePlayer(newPlayer));

                  setConfirmed(false);
                  playSfx('Confirm');
                }}
              >
                <Typography>
                  {isDisabled ? t('No Available Stance Slots') : t('Confirm')}
                </Typography>
              </GameButton>
            </Box>
          </GameDialog>
        )}
      </Box>
    </>
  );
};

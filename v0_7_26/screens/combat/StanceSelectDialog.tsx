import { GameFlowBinding } from '../../mcp/GameFlowBinding';
import { choiceFlow } from '../../mcp/choiceFlow';
import { Box, Divider, Popover, Typography } from '@mui/material';
import React, { ReactNode, useState } from 'react';
import { useSelector } from 'react-redux';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { useKeybindings } from '../../components/contexts/keybindings/KeybindingsContext';
import { GameDialog } from '../../components/game/GameDialog';
import { TechniqueAvatar } from '../../components/game/techniques/TechniqueAvatar';
import { EditTechnique } from '../../components/game/techniques/EditTechnique';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { TechniqueTooltip } from '../../components/tooltip/TechniqueTooltip';
import TutorialWrapper from '../../components/tutorial/TutorialWrapper';
import { firstStanceButton } from '../../data/tutorial/tutorialIds';
import type { RootState } from '../../store';
import { CombatEntity, ConditionalCycle, StoredStance } from '../../types/entity';
import { getKeyShortDisplayName } from '../../types/keybindings';
import { Realm } from '../../types/realm';
import { KnownTechnique } from '../../types/technique';
import { getTechniqueSlots } from '../../util/getTechniqueSlots';
import { techniqueFromKnown } from '../../util/techniqueFromKnown';
import { t } from '../../util/translation';
import { getStanceConditionPreviewText } from './stanceConditionPreview';

interface StanceSelectDialogProps {
  anchorEl: HTMLElement | null;
  open: boolean;
  onClose: () => void;
  stances: StoredStance[];
  conditionalCycles: ConditionalCycle[];
  currentStance: StoredStance | undefined;
  onSelectStance: (stance: StoredStance) => void;
  knownTechniques: KnownTechnique[];
  realm: Realm;
  entity: CombatEntity;
  opponent: CombatEntity;
}

export const StanceSelectDialog: React.FC<StanceSelectDialogProps> = ({
  anchorEl,
  open,
  onClose,
  stances,
  conditionalCycles,
  currentStance,
  onSelectStance,
  knownTechniques,
  realm,
  entity,
  opponent,
}) => {
  const playSfx = usePlaySfx();
  const { bindings } = useKeybindings();
  const playerKnownTechniques = useSelector(
    (state: RootState) => state.player.player.knownTechniques,
  );
  const [editingTechnique, setEditingTechnique] = useState<KnownTechnique | undefined>(undefined);

  // Right-click on a stance technique opens its mastery screen (issue #10046).
  const openMastery = (techniqueName: string) => {
    const known = playerKnownTechniques.find((kt) => kt.name === techniqueName);
    if (known) {
      setEditingTechnique(known);
      playSfx('ChangeTab');
    }
  };

  if (!open) {
    return null;
  }

  const renderStance = (stance: StoredStance, isCurrent: boolean, index: number): ReactNode => {
    if (!stance) {
      return null;
    }
    const conditionPreview = getStanceConditionPreviewText(stance, conditionalCycles);

    return (
      <TutorialWrapper
        key={stance.name + index}
        elementId={firstStanceButton}
        enabled={index === 0}
      >
        <Box
          role="button"
          tabIndex={0}
          onClick={() => onSelectStance(stance)}
          onMouseEnter={() => playSfx('Hover')}
          sx={{
            display: 'flex',
            flexDirection: 'column',
            background: 'rgba(0,0,0,0.05)',
            mt: 2,
            px: 2,
            py: 1,
            cursor: 'pointer',

            '&:hover': {
              background: 'rgba(0,0,0,0.1)',
            },

            userSelect: 'none',
          }}
        >
          <Box
            sx={{
              display: 'flex',
            }}
          >
            <Typography
              sx={{
                fontSize: '120%',
              }}
            >
              {t(stance.name)}
            </Typography>
            {isCurrent && (
              <Typography
                sx={{
                  alignSelf: 'center',
                  ml: 1,
                  opacity: 0.7,
                }}
              >
                ({t('Current')})
              </Typography>
            )}
            <Box
              sx={{
                flexGrow: 1,
              }}
            />
            {index < 10 && (
              <Typography
                sx={{
                  ml: 2,
                  opacity: 0.5,
                }}
              >
                {getKeyShortDisplayName(
                  bindings[`combatSelectStance${index}` as keyof typeof bindings],
                )}
              </Typography>
            )}
          </Box>
          {conditionPreview && (
            <Typography
              sx={{
                fontSize: '80%',
                opacity: 0.7,
                mt: '-7px',
                overflowWrap: 'anywhere',
              }}
            >
              {conditionPreview}
            </Typography>
          )}
          <Box
            sx={{
              display: 'flex',
            }}
          >
            {stance.techniques
              .filter((e, i) => Boolean(e) && i < getTechniqueSlots(realm))
              .map((e) => knownTechniques.find((k) => k.name === e)!)
              .filter(Boolean)
              .map((e: KnownTechnique, i) => {
                const technique = techniqueFromKnown(e);
                return (
                  <GameTooltip
                    key={i}
                    provider={() => (
                      <TechniqueTooltip technique={technique} entity={entity} opponent={opponent} />
                    )}
                  >
                    <TechniqueAvatar data-controller-context-label={t('Edit')}
                      technique={technique}
                      entity={entity}
                      size="small"
                      sx={{ mr: 1 }}
                      onContextMenu={(ev) => {
                        ev.preventDefault();
                        openMastery(technique.name);
                      }}
                    />
                  </GameTooltip>
                );
              })}
          </Box>
        </Box>
      </TutorialWrapper>
    );
  };

  return (
    <>
      <Popover
        anchorEl={anchorEl}
        anchorOrigin={{
          vertical: 'top',
          horizontal: 'center',
        }}
        transformOrigin={{
          vertical: 'bottom',
          horizontal: 'center',
        }}
        open={true}
        onClose={onClose}
        sx={{ pointerEvents: 'all' }}
      >
        <GameFlowBinding flow={() => choiceFlow('execute_combat_stance', currentStance?.name ?? '', stances.map((stance, index) => ({ id: String(index), label: stance.name + ': ' + stance.techniques.join(', '), select: () => onSelectStance(stance) })))} />
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            pb: 2,
            maxHeight: '85vh',
            overflowY: 'auto',
          }}
        >
          {currentStance && renderStance(currentStance, true, 0)}
          <Divider />
          {stances
            .filter((e) => e.techniques.length > 0)
            .map((e, i) => renderStance(e, e === currentStance, i + 1))}
        </Box>
      </Popover>
      {editingTechnique && (
        <GameDialog
          id="stance-select-edit-technique"
          onClose={() => setEditingTechnique(undefined)}
          width="lg"
          showBackdrop
          removePad
          title={t('Edit Technique')}
        >
          <EditTechnique technique={editingTechnique} />
        </GameDialog>
      )}
    </>
  );
};

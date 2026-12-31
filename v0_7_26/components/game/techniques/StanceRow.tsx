import { useTheme } from '@mui/material/styles';
import React, { ReactElement, ReactNode, useContext, useRef, useState } from 'react';
import { Box, Chip, IconButton, Typography } from '@mui/material';
import {
  ContentCopy,
  DeleteForever,
  EditOutlined,
  KeyboardArrowDown,
  KeyboardArrowUp,
} from '@mui/icons-material';
import { useDrag, useDrop } from 'react-dnd';
import type { Identifier, XYCoord } from 'dnd-core';
import { StoredStance, StoredRule, CombatEntity, ConditionalCycle } from '../../../types/entity';
import { Buff } from '../../../types/buff';
import { Technique } from '../../../types/technique';
import { StanceRuleEditor } from './StanceRuleEditor';
import { TechniqueSlotList } from './TechniqueSlotList';
import { GameTooltip } from '../../tooltip/GameTooltip';
import { GameTooltipBox } from '../../tooltip/GameTooltipBox';
import { GameDialog } from '../GameDialog';
import { GameButton } from '../../mui/GameButton';
import { usePlaySfx } from '../../audio/usePlaySfx';
import { useControllerActions } from '../../controller/useControllerActions';
import { ControllerContext } from '../../controller/ControllerContext';
import { t } from '../../../util/translation';
import { getStanceDisplayName } from '../../../util/generateTechniqueName';
import { GameSettings } from '../../contexts/gameSettings/gameSettingsContext';
import { questHighlightSx } from '../questHighlightSx';
import {
  canReverseStancePreview,
  getStanceDragId,
  hasCrossedStanceDropMidpoint,
  recordStancePreviewMove,
  STANCE_DRAG_TYPE,
  StanceDragItem,
  StanceDropResult,
} from './stanceDrag';

export interface StanceRowProps {
  /** The stance to display */
  stance: StoredStance;
  /** Index of this stance in the list */
  index: number;
  /** All stances (for rule options) */
  allStances: StoredStance[];
  /** Conditional cycles from the style */
  conditionalCycles?: ConditionalCycle[];
  /** Number of technique slots available */
  slots: number;
  /** Whether Qi Droplets condition is available */
  hasQiDroplets?: boolean;
  /** Combat entity for technique tooltips */
  combatEntity: CombatEntity;
  /** Function to resolve technique name to Technique object */
  getTechnique: (name: string) => Technique | undefined;
  /** Optional callback when a technique is right-clicked */
  onTechniqueRightClick?: (techniqueName: string) => void;
  /** Called when edit button is clicked */
  onEdit: (index: number) => void;
  /** Called when stance rule changes */
  onRuleChange: (rule: StoredRule | undefined, conflictingStanceIndex?: number) => void;
  /** Called when manage cycles is triggered */
  onManageCycles?: () => void;
  /** Called when duplicate button is clicked */
  onDuplicate: (index: number) => void;
  /** Called when delete is confirmed */
  onDelete: (index: number) => void;
  /** Updates the local drag preview and returns the block's new start index. */
  onReorder: (fromIndex: number, count: number, hoverIndex: number) => number;
  /** Freezes automatic group membership before the first preview update. */
  onDragStart: () => void;
  /** Commits the preview on a valid drop, or discards it when cancelled. */
  onDragEnd: (commit: boolean) => void;
  /** Removes the usual row gap when this row sits beneath a compact group header. */
  inGroup?: boolean;
  /** Whether delete button should be disabled */
  deleteDisabled?: boolean;
  /** Whether duplicate button should be disabled */
  duplicateDisabled?: boolean;
  /** Whether to show pointer controls for moving this stance in the list. */
  showReorderButtons?: boolean;
  /** Whether to show delete confirmation dialog */
  showDeleteConfirmation?: boolean;
  /** Optional content to render in the header (e.g., keybinding display) */
  headerExtra?: ReactNode;
  /** Optional wrapper for components that need tutorial support */
  editButtonWrapper?: (children: ReactElement) => ReactElement;
  highlightEditButton?: boolean;
  ruleEditorWrapper?: (children: ReactElement) => ReactElement;
  /** Lifeform evolution path (for figment stances). Forwarded to the stance
   *  rule editor so its condition picker includes built-in lifeform buffs. */
  evolutionPath?: string[];
  /** Figment's per-essence assigned tiers (for figment stances). Forwarded
   *  to the stance rule editor so its condition picker includes essence
   *  threshold buffs. */
  assignedTiers?: Record<string, number>;
  /** Realm-specific buff sources (pillar shards, condensation art, persistent
   *  buffs). Forwarded to the stance rule editor so its condition picker can
   *  target buffs that aren't reachable from stance techniques. */
  extraSeedBuffs?: Buff[];
  /** Known techniques with their unlocked mastery effects applied. */
  masteredTechniques?: Technique[];
}

export const StanceRow: React.FC<StanceRowProps> = ({
  stance,
  index,
  allStances,
  conditionalCycles = [],
  slots,
  hasQiDroplets = false,
  combatEntity,
  getTechnique,
  onTechniqueRightClick,
  onEdit,
  onRuleChange,
  onManageCycles,
  onDuplicate,
  onDelete,
  onReorder,
  onDragStart,
  onDragEnd,
  inGroup = false,
  deleteDisabled = false,
  duplicateDisabled = false,
  showReorderButtons = false,
  showDeleteConfirmation = true,
  headerExtra,
  editButtonWrapper,
  highlightEditButton = false,
  ruleEditorWrapper,
  evolutionPath,
  assignedTiers,
  extraSeedBuffs,
  masteredTechniques,
}) => {
  const inlineStyleTheme = useTheme();

  const playSfx = usePlaySfx();
  const [deletePrompt, setDeletePrompt] = useState(false);
  const { hideEmptySlotWarnings } = useContext(GameSettings);
  const controller = useContext(ControllerContext);

  const ref = useRef<HTMLDivElement>(null);
  const handleEdit = () => {
    onEdit(index);
    playSfx('ChangeTab');
  };
  const moveStance = (offset: number) => {
    const destination = index + offset;
    if (destination < 0 || destination >= allStances.length) return;
    onDragStart();
    onReorder(index, 1, destination);
    onDragEnd(true);
  };
  useControllerActions(ref, {
    alternate: { label: t('Edit'), run: handleEdit },
    leftTrigger: { label: t('Move earlier'), run: () => moveStance(-1) },
    rightTrigger: { label: t('Move later'), run: () => moveStance(1) },
  });

  const [{ handlerId }, drop] = useDrop<
    StanceDragItem,
    StanceDropResult,
    { handlerId: Identifier | null }
  >({
    accept: STANCE_DRAG_TYPE,
    collect: (monitor) => ({ handlerId: monitor.getHandlerId() }),
    hover(item, monitor) {
      if (!ref.current) return;

      const dragIndex = item.index;
      const hoverIndex = index;

      if (
        dragIndex === hoverIndex ||
        (item.count > 1 && hoverIndex >= dragIndex && hoverIndex < dragIndex + item.count)
      ) {
        return;
      }

      const hoverBoundingRect = ref.current.getBoundingClientRect();
      const hoverHeight = hoverBoundingRect.bottom - hoverBoundingRect.top;

      const clientOffset = monitor.getClientOffset() as XYCoord | null;
      if (!clientOffset) return;
      const hoverClientY = clientOffset.y - hoverBoundingRect.top;

      if (!hasCrossedStanceDropMidpoint(dragIndex, hoverIndex, hoverClientY, hoverHeight)) {
        return;
      }

      if (!canReverseStancePreview(item, hoverIndex, clientOffset.y)) return;
      const newIndex = onReorder(dragIndex, item.count, hoverIndex);
      recordStancePreviewMove(item, newIndex, clientOffset.y);
    },
    drop: () => ({ accepted: true }),
  });

  const [{ isDragging }, drag] = useDrag(
    {
      type: STANCE_DRAG_TYPE,
      item: (): StanceDragItem => {
        onDragStart();
        return { id: getStanceDragId(stance), index, count: 1 };
      },
      end: (_item: StanceDragItem, monitor) => onDragEnd(monitor.didDrop()),
      collect: (monitor) => ({ isDragging: monitor.isDragging() }),
    },
    [stance, index, onDragStart, onDragEnd],
  );

  const opacity = isDragging ? 0.5 : 1;
  drag(drop(ref));

  const hasEmptySlots = !hideEmptySlotWarnings && stance.techniques.filter((e) => e).length < slots;
  const stanceDisplayName = getStanceDisplayName(stance) || '<unset>';

  const handleDeleteClick = () => {
    if (showDeleteConfirmation) {
      setDeletePrompt(true);
      playSfx('ChangeTab');
    } else {
      onDelete(index);
      playSfx('Cancel');
    }
  };

  const ruleEditor = (
    <StanceRuleEditor
      currentStance={stance}
      allStances={allStances}
      conditionalCycles={conditionalCycles}
      onRuleChange={onRuleChange}
      onManageCycles={onManageCycles}
      hasQiDroplets={hasQiDroplets}
      evolutionPath={evolutionPath}
      assignedTiers={assignedTiers}
      extraSeedBuffs={extraSeedBuffs}
      masteredTechniques={masteredTechniques}
      size="small"
      sx={{
        alignSelf: 'center',
        mx: '10px',
        background: 'rgba(0,0,0,0.1)',
        '& .MuiSelect-select': {
          py: '3px',
          fontSize: '90%',
        },
        width: '400px',
      }}
    />
  );

  const editButton = (
    <IconButton
      size="small"
      onClick={handleEdit}
      sx={
        highlightEditButton
          ? [
              { alignSelf: 'center', mr: 0.5 },
              questHighlightSx,
              { '&::after': { borderRadius: '50%' } },
            ]
          : { alignSelf: 'center', mr: 0.5 }
      }
      onMouseEnter={() => playSfx('Hover')}
    >
      <EditOutlined sx={{ width: '28px', height: '28px' }} />
    </IconButton>
  );

  return (
    <>
      <Box
        ref={ref}
        data-controller-focusable
        data-controller-key={getStanceDragId(stance)}
        data-controller-default={index === 0 ? 'true' : undefined}
        data-controller-inspection-size="content"
        role="group"
        aria-label={stanceDisplayName}
        id="stance"
        data-handler-id={handlerId}
        style={{
          opacity: opacity,
          marginTop: inlineStyleTheme.spacing(inGroup ? 0 : 1),
        }}
        sx={{
          display: 'flex',
          width: '100%',
          position: 'relative',
          cursor: 'grab',
          background: 'rgba(0,0,0,0.15)',
          border: '1px solid rgba(0,0,0,0.2)',
          borderRadius: '4px',
          px: 1,
          pt: 1,
          pb: 1,
        }}
      >
        <GameTooltip
          disabled={!controller.active}
          controllerTarget={ref}
          provider={() => (
            <GameTooltipBox>
              <Typography sx={{ fontWeight: 600, fontSize: '140%', mb: 1 }}>
                {stanceDisplayName}
              </Typography>
              <Box data-controller-grid sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                <TechniqueSlotList
                  techniques={stance.techniques}
                  slots={slots}
                  combatEntity={combatEntity}
                  getTechnique={getTechnique}
                />
              </Box>
            </GameTooltipBox>
          )}
        >
          <Box
            sx={{
              width: '100%',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <Box
              sx={{
                display: 'flex',
              }}
            >
              <Typography
                sx={{
                  fontWeight: 600,
                  fontSize: '140%',
                  lineHeight: '30px',
                  mt: -0.5,
                }}
              >
                {stanceDisplayName}
              </Typography>
              {headerExtra}
              <Box
                sx={{
                  flexGrow: 1,
                }}
              />
            </Box>
            <Box
              data-controller-ignore
              sx={{
                display: 'flex',
              }}
            >
              <TechniqueSlotList
                techniques={stance.techniques}
                slots={slots}
                combatEntity={combatEntity}
                getTechnique={getTechnique}
                onTechniqueRightClick={onTechniqueRightClick}
              />
            </Box>
          </Box>
        </GameTooltip>
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
          }}
        >
          {hasEmptySlots && (
            <Chip
              size="small"
              sx={{ background: 'rgba(200,0,0,0.7)' }}
              label={
                <Typography sx={{ color: 'white', fontSize: '90%' }}>{t('Empty Slots')}</Typography>
              }
            />
          )}
        </Box>
        <Box
          sx={{
            display: 'flex',
            alignSelf: 'center',
          }}
        >
          {ruleEditorWrapper ? ruleEditorWrapper(ruleEditor) : ruleEditor}

          {showReorderButtons && (
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                alignSelf: 'center',
                width: '24px',
              }}
            >
              <GameTooltip
                provider={() => (
                  <GameTooltipBox>
                    <Typography sx={{ fontSize: '120%' }}>{t('Move earlier')}</Typography>
                  </GameTooltipBox>
                )}
              >
                <IconButton
                  size="small"
                  aria-label={t('Move earlier')}
                  disabled={index === 0}
                  onClick={() => {
                    moveStance(-1);
                    playSfx('ChangeTab');
                  }}
                  onMouseEnter={() => playSfx('Hover')}
                >
                  <KeyboardArrowUp sx={{ width: '20px', height: '20px' }} />
                </IconButton>
              </GameTooltip>
              <GameTooltip
                provider={() => (
                  <GameTooltipBox>
                    <Typography sx={{ fontSize: '120%' }}>{t('Move later')}</Typography>
                  </GameTooltipBox>
                )}
              >
                <IconButton
                  size="small"
                  aria-label={t('Move later')}
                  disabled={index === allStances.length - 1}
                  onClick={() => {
                    moveStance(1);
                    playSfx('ChangeTab');
                  }}
                  onMouseEnter={() => playSfx('Hover')}
                >
                  <KeyboardArrowDown sx={{ width: '20px', height: '20px' }} />
                </IconButton>
              </GameTooltip>
            </Box>
          )}

          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <Typography
                  sx={{
                    fontSize: '120%',
                  }}
                >
                  {t('Edit Stance')}
                </Typography>
              </GameTooltipBox>
            )}
          >
            {editButtonWrapper ? editButtonWrapper(editButton) : editButton}
          </GameTooltip>

          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <Typography
                  sx={{
                    fontSize: '120%',
                  }}
                >
                  {t('Duplicate Stance')}
                </Typography>
              </GameTooltipBox>
            )}
          >
            <IconButton
              size="small"
              disabled={duplicateDisabled}
              onClick={() => {
                onDuplicate(index);
                playSfx('Select');
              }}
              sx={{ alignSelf: 'center', mr: 0.5 }}
              onMouseEnter={() => playSfx('Hover')}
            >
              <ContentCopy
                sx={{
                  width: '28px',
                  height: '28px',
                  color: '#4a90e2',
                  opacity: 1,
                }}
              />
            </IconButton>
          </GameTooltip>

          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <Typography
                  sx={{
                    fontSize: '120%',
                  }}
                >
                  {t('Delete Stance')}
                </Typography>
              </GameTooltipBox>
            )}
          >
            <IconButton
              size="small"
              disabled={deleteDisabled}
              onClick={handleDeleteClick}
              sx={{ alignSelf: 'center', mr: 0.5 }}
              onMouseEnter={() => playSfx('Hover')}
            >
              <DeleteForever
                sx={{
                  width: '28px',
                  height: '28px',
                  color: '#ff6b6b',
                  opacity: 1,
                }}
              />
            </IconButton>
          </GameTooltip>
        </Box>
      </Box>
      {deletePrompt && (
        <GameDialog
          id="stance-row-delete"
          width="sm"
          showBackdrop
          onClose={() => setDeletePrompt(false)}
          height="30vh"
          title={t('Delete Stance')}
        >
          <Box
            sx={{
              flexGrow: 1,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              gap: '20px',
            }}
          >
            <Typography
              sx={{
                textAlign: 'center',
                fontSize: '120%',
              }}
            >
              {t("Are you sure you wish to delete the stance '{stance_name}'?", {
                stance_name: t(stance.name),
              })}
            </Typography>
            <GameButton
              onClick={() => {
                onDelete(index);
                setDeletePrompt(false);
                playSfx('Cancel');
              }}
            >
              {t('Delete Stance')}
            </GameButton>
          </Box>
        </GameDialog>
      )}
    </>
  );
};

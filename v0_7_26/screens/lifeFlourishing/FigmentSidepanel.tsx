import { GameFlowBinding } from '../../mcp/GameFlowBinding';
import { choiceFlow } from '../../mcp/choiceFlow';
import { cssVariableStyle } from '../../util/inlineStyles';
import React, { useRef, useState } from 'react';
import { Box, Typography, IconButton } from '@mui/material';
import { AddOutlined, DeleteOutlined, Star, AutoAwesome, DragIndicator } from '@mui/icons-material';
import { DndProvider, useDrag, useDrop } from 'react-dnd';
import { HTML5Backend } from '../../util/HTML5Backend';
import type { Identifier, XYCoord } from 'dnd-core';
import { GameButton } from '../../components/mui/GameButton';
import { GameDialog } from '../../components/game/GameDialog';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { lifeformMap } from '../../data/life/forms/forms';
import { StoredFigment } from '../../types/breakthrough';
import { t } from '../../util/translation';
import { getFigmentCustomIdleUrl } from '../../util/getFigmentCustomImages';
import { FigmentAvatar } from './FigmentAvatar';
import { FigmentExportImport } from './FigmentExportImport';
import { useControllerReorder } from '../../components/controller/useControllerReorder';

interface FigmentSidepanelProps {
  current: StoredFigment | null;
  evokedFigmentId: string | undefined;
  manifestedFigmentId: string | undefined;
  figments: StoredFigment[];
  onCreate: () => void;
  onSwitch: (figmentId: string) => void;
  onDelete: (figmentId: string) => void;
  onReorder: (fromIndex: number, toIndex: number) => void;
  /** Called when the player confirms the requirements dialog after importing
   *  a figment from file. The id has already been reassigned. */
  onImported: (figment: StoredFigment) => void;
}

interface FigmentDragItem {
  id: string;
  index: number;
  type: string;
}

const FIGMENT_DRAG_TYPE = 'Figment';

/**
 * Status chip for the figment roster. Two visually distinct states so the
 * player can tell at a glance which figment does what:
 *   - manifested = warm radiant gold (given flesh, leads incursion defence)
 *   - evoked     = cool spectral azure (summoned to fight as a party member)
 */
function FigmentStatusBadge({ kind }: { kind: 'manifested' | 'evoked' }) {
  const isManifested = kind === 'manifested';
  return (
    <GameTooltip
      provider={() => (
        <GameTooltipBox>
          <Typography
            sx={{
              fontSize: '120%',
              fontFamily: 'fancyFont',
            }}
          >
            {isManifested ? t('Manifested') : t('Evoked')}
          </Typography>
          <Typography
            sx={{
              fontSize: '100%',
            }}
          >
            {isManifested
              ? t('Given flesh in your world. Leads the defence against incursions.')
              : t('Summoned to fight as a party member beside you and your manifested figment.')}
          </Typography>
        </GameTooltipBox>
      )}
    >
      <Box
        sx={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 0.4,
          px: 0.7,
          py: 0.25,
          flexShrink: 0,
          borderRadius: '999px',
        }}
        style={{
          border: isManifested
            ? '1px solid rgba(255, 205, 110, 0.75)'
            : '1px solid rgba(125, 200, 255, 0.75)',
          background: isManifested
            ? 'linear-gradient(180deg, rgba(255, 200, 95, 0.3), rgba(165, 120, 35, 0.16))'
            : 'linear-gradient(180deg, rgba(120, 200, 255, 0.28), rgba(40, 105, 175, 0.16))',
          boxShadow: isManifested
            ? '0 0 8px rgba(255, 190, 90, 0.35)'
            : '0 0 8px rgba(110, 190, 255, 0.35)',
        }}
      >
        {isManifested ? (
          <AutoAwesome sx={{ fontSize: 13, color: '#ffe2a6' }} />
        ) : (
          <Star sx={{ fontSize: 13, color: '#c4e8ff' }} />
        )}
        <Typography
          sx={{
            fontFamily: 'fancyFont',
            fontSize: '72%',
            letterSpacing: '0.5px',
            lineHeight: 1,
          }}
          style={{
            color: isManifested ? '#ffeac4' : '#daf1ff',
          }}
        >
          {isManifested ? t('Manifested') : t('Evoked')}
        </Typography>
      </Box>
    </GameTooltip>
  );
}

interface FigmentRowProps {
  total: number;
  figment: StoredFigment;
  index: number;
  isCurrent: boolean;
  isEvoked: boolean;
  isManifested: boolean;
  onSwitch: (figmentId: string) => void;
  onRequestDelete: (figmentId: string) => void;
  onReorder: (fromIndex: number, toIndex: number) => void;
}

/**
 * One row in the figment roster. Mirrors the drag-and-drop pattern used by
 * StanceRow and ConditionalCycleRow: a DragIndicator icon at the start as the
 * visual grip, and the whole row acts as both drag source and drop target so
 * the player can grab it anywhere. Click-to-switch and click-to-delete keep
 * working, because react-dnd's HTML5 backend only consumes actual drag motions.
 */
const FigmentRow: React.FC<FigmentRowProps> = ({
  total,
  figment,
  index,
  isCurrent,
  isEvoked,
  isManifested,
  onSwitch,
  onRequestDelete,
  onReorder,
}) => {
  const playSfx = usePlaySfx();
  const ref = useRef<HTMLDivElement>(null);
  useControllerReorder(ref, (offset) => {
    const destination = index + offset;
    if (destination >= 0 && destination < total) onReorder(index,destination);
  });

  const primaryForm = figment.primarySpecies ? lifeformMap[figment.primarySpecies] : null;
  const figName =
    figment.customName ?? figment.autoName ?? primaryForm?.species ?? t('New Figment');

  const [{ handlerId }, drop] = useDrop<FigmentDragItem, void, { handlerId: Identifier | null }>({
    accept: FIGMENT_DRAG_TYPE,
    collect(monitor) {
      return { handlerId: monitor.getHandlerId() };
    },
    hover(item, monitor) {
      if (!ref.current) return;

      const dragIndex = item.index;
      const hoverIndex = index;
      if (dragIndex === hoverIndex) return;

      const hoverBoundingRect = ref.current.getBoundingClientRect();
      const hoverMiddleY = (hoverBoundingRect.bottom - hoverBoundingRect.top) / 2;
      const clientOffset = monitor.getClientOffset();
      if (!clientOffset) return;
      const hoverClientY = (clientOffset as XYCoord).y - hoverBoundingRect.top;

      // Only fire when the cursor crosses the row's vertical midpoint, so a
      // single drag does not flicker past several rows at once.
      if (dragIndex < hoverIndex && hoverClientY < hoverMiddleY) return;
      if (dragIndex > hoverIndex && hoverClientY > hoverMiddleY) return;

      onReorder(dragIndex, hoverIndex);
      item.index = hoverIndex;
    },
  });

  const [{ isDragging }, drag] = useDrag(
    {
      type: FIGMENT_DRAG_TYPE,
      item: () => ({ id: figment.id, index, type: FIGMENT_DRAG_TYPE }),
      collect: (monitor) => ({
        isDragging: monitor.getItem()?.id === figment.id,
      }),
    },
    [figment.id, index],
  );

  drag(drop(ref));

  return (
    <Box
      role="button"
      tabIndex={0}
      ref={ref}
      data-controller-key={figment.id}
      data-handler-id={handlerId}
      onClick={() => {
        if (!isCurrent) {
          onSwitch(figment.id);
          playSfx('ChangeTab');
        }
      }}
      onMouseEnter={() => !isCurrent && playSfx('Hover')}
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        px: 1,
        py: 0.8,
        borderRadius: '4px',
        cursor: 'grab',
        transition: 'background 0.2s, border-color 0.2s',
        '&:active': { cursor: 'grabbing' },
        '&:where([data-afnm-figmentsidepanel-style-9-0="false"]):hover': {
          background: 'rgba(255, 215, 110, 0.07)',
          borderColor: 'rgba(220, 180, 100, 0.55)',
        },
        background: 'var(--afnm-cascade-figmentsidepanel-8-0)',
      }}
      style={cssVariableStyle({
        border: isCurrent
          ? '1px solid rgba(255, 215, 110, 0.7)'
          : '1px solid rgba(120, 100, 60, 0.35)',
        '--afnm-cascade-figmentsidepanel-8-0': isCurrent
          ? 'linear-gradient(90deg, rgba(255, 215, 110, 0.18), rgba(255, 215, 110, 0.04))'
          : 'rgba(0, 0, 0, 0.32)',
        opacity: isDragging ? 0.4 : 1,
      })}
      data-afnm-figmentsidepanel-style-9-0={isCurrent ? 'true' : 'false'}
    >
      <GameTooltip
        provider={() => (
          <GameTooltipBox>
            <Typography
              sx={{
                fontSize: '120%',
              }}
            >
              {t('Drag to reorder')}
            </Typography>
          </GameTooltipBox>
        )}
      >
        <DragIndicator
          sx={{
            fontSize: 18,
            color: 'rgba(220, 180, 130, 0.55)',
            flexShrink: 0,
          }}
        />
      </GameTooltip>
      <Box
        sx={{
          alignSelf: 'center',
          height: '36px',
          borderRadius: '50%',
        }}
        style={{
          boxShadow: isManifested
            ? '0 0 0 2px rgba(255, 205, 110, 0.9), 0 0 12px rgba(255, 190, 90, 0.5)'
            : isEvoked
              ? '0 0 0 2px rgba(125, 200, 255, 0.9), 0 0 12px rgba(110, 190, 255, 0.5)'
              : 'none',
        }}
      >
        <FigmentAvatar
          speciesName={figment.primarySpecies}
          size={36}
          overrideImage={getFigmentCustomIdleUrl(figment.customImages)}
        />
      </Box>
      <Box
        sx={{
          flex: 1,
          pl: 1,
          minWidth: 0,
          display: 'flex',
          flexDirection: 'column',
          gap: 0.4,
        }}
      >
        <Typography
          sx={{
            fontFamily: 'fancyFont',
            fontSize: '105%',
            color: '#e5d6ad',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {figName}
        </Typography>
        {(isManifested || isEvoked) && (
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.4 }}>
            {isManifested && <FigmentStatusBadge kind="manifested" />}
            {isEvoked && <FigmentStatusBadge kind="evoked" />}
          </Box>
        )}
      </Box>
      <IconButton
        disabled={isManifested || isEvoked}
        size="small"
        onClick={(e) => {
          e.stopPropagation();
          playSfx('Cancel');
          onRequestDelete(figment.id);
        }}
        onMouseEnter={() => playSfx('Hover')}
        sx={{
          p: 0.4,
          color: 'rgba(220, 180, 130, 0.6)',
          '&:hover': { color: 'rgba(255, 120, 100, 0.95)' },
        }}
      >
        <DeleteOutlined sx={{ fontSize: 18 }} />
      </IconButton>
    </Box>
  );
};

export const FigmentSidepanel: React.FC<FigmentSidepanelProps> = ({
  current,
  evokedFigmentId,
  manifestedFigmentId,
  figments,
  onCreate,
  onSwitch,
  onDelete,
  onReorder,
  onImported,
}) => {
  const playSfx = usePlaySfx();
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const confirmTarget = confirmDeleteId
    ? figments.find((f) => f.id === confirmDeleteId)
    : undefined;
  const confirmName =
    confirmTarget?.customName ??
    confirmTarget?.autoName ??
    (confirmTarget?.primarySpecies && lifeformMap[confirmTarget.primarySpecies]?.species) ??
    t('this figment');

  return (
    <Box
      sx={{
        position: 'absolute',
        right: 24,
        top: 100,
        // Capped so the action buttons never slip under the world expansion bar
        // (the FirmamentProgressBar's title + bar + gate circles sit at the bottom
        // ~110px of the viewport). The roster scrolls inside the panel below.
        bottom: 130,
        width: 240,
        display: 'flex',
        flexDirection: 'column',
        zIndex: 5,
        gap: 1.2,
      }}
    >
      <GameFlowBinding flow={() => choiceFlow('select_figment', current?.id ?? '', figments.map(figment => ({ id: figment.id, label: figment.customName ?? figment.autoName ?? figment.primarySpecies ?? figment.id, select: () => onSwitch(figment.id) })))} />
      <Typography
        sx={{
          textAlign: 'center',
          fontFamily: 'fancyFont',
          fontSize: '150%',
          color: '#f3e3b8',
          letterSpacing: '3px',
          textShadow: '0 0 8px rgba(220, 180, 100, 0.4)',
          mb: 0.2,
        }}
      >
        {t('Figments')}
      </Typography>
      <Box
        sx={{
          flexGrow: 1,
          // minHeight: 0 lets this panel shrink inside the fixed-height sidepanel
          // so the inner scroll area is properly bounded instead of growing past
          // the action buttons below.
          minHeight: 0,
          display: 'flex',
          flexDirection: 'column',
          background:
            'linear-gradient(180deg, rgba(28, 22, 14, 0.92) 0%, rgba(14, 10, 6, 0.94) 100%)',
          border: '1px solid rgba(220, 180, 100, 0.45)',
          borderRadius: '8px',
          boxShadow:
            '0 0 24px rgba(0, 0, 0, 0.55), inset 0 0 14px rgba(0, 0, 0, 0.45), 0 0 18px rgba(220, 180, 100, 0.18)',
        }}
      >
        <Box
          sx={{
            flex: 1,
            // minHeight: 0 allows the scroll area to shrink below its content
            // size, so the roster actually scrolls inside the fixed panel
            // instead of pushing the action buttons out below.
            minHeight: 0,
            overflowY: 'auto',
            px: 1,
            py: 1,
            display: 'flex',
            flexDirection: 'column',
            gap: 0.75,
          }}
        >
          {figments.length === 0 ? (
            <Typography
              sx={{
                textAlign: 'center',
                opacity: 0.6,
                fontSize: '95%',
                mt: 2,
              }}
            >
              {t('No figments yet')}
            </Typography>
          ) : (
            <DndProvider backend={HTML5Backend}>
              {figments.map((figment, index) => (
                <FigmentRow
                  key={figment.id}
                  figment={figment}
                  total={figments.length}
                  index={index}
                  isCurrent={figment.id === current?.id}
                  isEvoked={figment.id === evokedFigmentId}
                  isManifested={figment.id === manifestedFigmentId}
                  onSwitch={onSwitch}
                  onRequestDelete={setConfirmDeleteId}
                  onReorder={onReorder}
                />
              ))}
            </DndProvider>
          )}
        </Box>

        <Box
          sx={{
            p: 1.2,
            borderTop: '1px solid rgba(220, 180, 100, 0.35)',
            display: 'flex',
            flexDirection: 'column',
            gap: 0.8,
          }}
        >
          <GameButton
            fullWidth
            onClick={() => {
              playSfx('ChangeTab');
              onCreate();
            }}
            onMouseEnter={() => playSfx('Hover')}
            sx={{ justifyContent: 'center' }}
          >
            <AddOutlined sx={{ mr: 1 }} />
            <Typography>{t('New Figment')}</Typography>
          </GameButton>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
            }}
          >
            <FigmentExportImport current={current} onImported={onImported} />
          </Box>
        </Box>
      </Box>

      {confirmTarget && (
        <GameDialog
          id="figment-delete-confirm"
          width="sm"
          showBackdrop
          onClose={() => setConfirmDeleteId(null)}
          height="30vh"
          title={t('Delete Figment')}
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
              {t("Are you sure you wish to delete '{displayName}'?", {
                displayName: confirmName,
              })}
            </Typography>
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                gap: 2,
              }}
            >
              <GameButton
                onClick={() => {
                  onDelete(confirmTarget.id);
                  setConfirmDeleteId(null);
                  playSfx('Cancel');
                }}
              >
                {t('Delete')}
              </GameButton>
              <GameButton
                onClick={() => {
                  setConfirmDeleteId(null);
                  playSfx('Select');
                }}
              >
                {t('Cancel')}
              </GameButton>
            </Box>
          </Box>
        </GameDialog>
      )}
    </Box>
  );
};

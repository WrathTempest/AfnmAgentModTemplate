import { cssVariableStyle, inlineCssLength, inlineDimension } from '../../util/inlineStyles';
import React, { useContext } from 'react';
import { Box, Typography } from '@mui/material';
import { FormationNode } from '../../types/formation';
import { VfxContext } from '../../components/contexts/vfx/vfxContext';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { FormationNodeComponent } from './FormationNodeComponent';
import {
  FORMATION_GOLD,
  FORMATION_GOLD_BRIGHT,
  FORMATION_GOLD_DEEP,
  FORMATION_VERMILLION,
} from './FormationParchment';
import TutorialWrapper from '../../components/tutorial/TutorialWrapper';
import { formationNodeList } from '../../data/tutorial/tutorialIds';
import { isDevBuild } from '../../util/devMode';
import { t } from '../../util/translation';
import { ControllerContext } from '../../components/controller/ControllerContext';

interface PoolEntry {
  node: FormationNode;
  remaining: number;
  total: number;
}

interface FormationPoolProps {
  sources: PoolEntry[];
  nodes: PoolEntry[];
  nodeRows?: (PoolEntry | undefined)[][];
  glyphs: PoolEntry[];
  selectedNodeId?: string;
  onSelectNode: (node: FormationNode) => void;
}

const TILE = 64;
const GAP = 14;
const COLS = 3;
const PANEL_WIDTH = TILE * COLS + GAP * (COLS - 1);

const PoolDraft: React.FC<{
  entry: PoolEntry;
  isSelected: boolean;
  onSelect: (node: FormationNode) => void;
}> = React.memo(({ entry, isSelected, onSelect }) => {
  const { node, remaining, total } = entry;
  const exhausted = remaining <= 0;
  // Only expose the entry as a keyboard-focusable button in screen-reader mode
  // so normal play keeps its existing tab order.
  const accessibilityMode = useContext(VfxContext).accessibilityMode;
  const controllerActive = useContext(ControllerContext).active;

  // Screen-reader description. Mentions the node type, how many remain, and
  // whether it is currently selected so the user can decide whether to lift it.
  const poolLabel = t('{name}, {remaining} of {total} remaining', {
    name: node.displayName,
    remaining,
    total,
  });

  return (
    <GameTooltip
      provider={() => (
        <GameTooltipBox>
          <Typography
            sx={{
              fontFamily: 'fancyFont',
              fontSize: '140%',
            }}
            style={{
              color: FORMATION_GOLD_BRIGHT,
            }}
          >
            {t(node.displayName)}
          </Typography>
          <Typography
            sx={{
              fontSize: '95%',
              mt: 0.5,
              mb: 2,
            }}
          >
            {t(node.description)}
          </Typography>
          {isDevBuild && (
            <Typography
              sx={{
                mt: -1.5,
                mb: 2,
                fontFamily: 'monospace',
              }}
              style={{
                color: FORMATION_GOLD_BRIGHT,
              }}
            >
              symbol: {node.gridSymbol} | id: {node.id} | complexity: {node.complexity}
            </Typography>
          )}
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              // Generous padding so the input/output arrow labels (which
              // extend ~30-40px past the node's bounding box) don't get
              // clipped at the tooltip's edges.
              py: 6,
              px: 8,
              overflow: 'visible',
              minWidth: 220,
              minHeight: 130,
            }}
          >
            <FormationNodeComponent
              node={node}
              size={56}
              rotation={0}
              renderArrows
              activated
              lifted={false}
            />
          </Box>
        </GameTooltipBox>
      )}
    >
      <Box
        role={accessibilityMode || controllerActive ? 'button' : undefined}
        tabIndex={accessibilityMode || controllerActive ? (exhausted ? -1 : 0) : undefined}
        aria-label={
          accessibilityMode || controllerActive
            ? `${poolLabel}${isSelected ? ', selected' : ''}${exhausted ? ', exhausted' : ''}`
            : undefined
        }
        aria-pressed={accessibilityMode || controllerActive ? isSelected : undefined}
        aria-disabled={exhausted || undefined}
        onClick={() => {
          if (!exhausted) onSelect(node);
        }}
        onKeyDown={
          accessibilityMode
            ? (e) => {
                if (exhausted) return;
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelect(node);
                }
              }
            : undefined
        }
        sx={{
          position: 'relative',
          // Visible focus ring so sighted keyboard users can see which pool
          // entry is focused. Outset to avoid being clipped by the tile.
          outline: 'none',
          '&:focus-visible': {
            boxShadow: 'var(--afnm-formationpool-7-2)',
            borderRadius: '50%',
          },
          '&:where([data-afnm-formationpool-style-8-0="true"])::before': {
            content: '""',
            position: 'absolute',
            inset: -2,
            borderRadius: '50%',
            boxShadow: 'var(--afnm-selector-formationpool-7-0)',
            pointerEvents: 'none',
            zIndex: 1,
          },
        }}
        style={cssVariableStyle({
          '--afnm-selector-formationpool-7-0': `0 0 0 1.5px ${FORMATION_GOLD}, 0 0 16px ${FORMATION_GOLD}aa`,
          ...cssVariableStyle({
            width: inlineCssLength(inlineDimension(TILE)),
            height: inlineCssLength(inlineDimension(TILE)),
            '--afnm-formationpool-7-2': `0 0 0 2px ${FORMATION_GOLD_BRIGHT}, 0 0 14px ${FORMATION_GOLD}aa`,
            cursor: exhausted ? 'not-allowed' : 'pointer',
            opacity: exhausted ? 0.4 : 1,
          }),
        })}
        data-afnm-formationpool-style-8-0={isSelected ? 'true' : 'false'}
      >
        {/* CarvedStone matches what placed (non-locked) nodes look like on
            the board. Pool entries are placeable, so they read as round
            stone discs (squares + paper are reserved for fixed/locked
            puzzle nodes). Lifted so it renders as an active disc with
            the symbol clear, but with the inactive Block overlay still
            communicating "not on the board yet". */}
        <FormationNodeComponent
          node={node}
          size={TILE}
          rotation={0}
          renderArrows={false}
          activated
          lifted={false}
        />
        {/* Remaining-count badge */}
        <Box
          aria-hidden="true"
          sx={{
            position: 'absolute',
            bottom: -4,
            right: -4,
            minWidth: 20,
            height: 20,
            borderRadius: '10px',
            px: 0.5,
            background: '#0c0805',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: 'inset 0 1px 1px rgba(255,210,140,0.18), 0 1px 2px rgba(0,0,0,0.7)',
            zIndex: 2,
          }}
          style={{
            border: `1px solid ${exhausted ? FORMATION_VERMILLION : FORMATION_GOLD_DEEP}`,
          }}
        >
          <Typography
            sx={{
              fontSize: '80%',
              fontFamily: 'fancyFont',
              fontWeight: 700,
              lineHeight: 1,
            }}
            style={{
              color: exhausted ? '#ff6b6b' : FORMATION_GOLD_BRIGHT,
            }}
          >
            {remaining}/{total}
          </Typography>
        </Box>
      </Box>
    </GameTooltip>
  );
});

const completeRows = (count: number, minRows: number) => {
  const currentRows = Math.ceil(count / COLS);
  const targetRows = Math.max(minRows, currentRows);
  return Math.max(0, targetRows * COLS - count);
};

const renderBlanks = (count: number, prefix: string) =>
  Array.from({ length: count }).map((_, i) => (
    <Box
      key={`${prefix}-blank-${i}`}
      sx={{
        border: '1px solid rgba(255,255,255,0.1)',
        background: 'rgba(255,255,255,0.05)',
        borderRadius: '4px',
        pointerEvents: 'none',
      }}
      style={{
        width: inlineCssLength(inlineDimension(TILE)),
        height: inlineCssLength(inlineDimension(TILE)),
      }}
    />
  ));

const Section: React.FC<{
  title: string;
  entries: PoolEntry[];
  minRows: number;
  prefix: string;
  rows?: (PoolEntry | undefined)[][];
  selectedNodeId?: string;
  onSelectNode: (node: FormationNode) => void;
}> = ({ title, entries, minRows, prefix, rows, selectedNodeId, onSelectNode }) => {
  if (entries.length === 0) return null;
  const blankCount = rows ? 0 : completeRows(entries.length, minRows);
  const displayRows = rows
    ? [...rows, ...Array.from({ length: Math.max(0, minRows - rows.length) }, () => [undefined, undefined, undefined])]
    : undefined;
  return (
    <Box
      sx={{
        mb: 3,
      }}
    >
      <Typography
        sx={{
          color: 'white',
          fontFamily: 'fancyFont',
          fontSize: '180%',
          textShadow: '-1px 1px 0 black, 1px 1px 0 black, 1px -1px 0 black, -1px -1px 0 black',
          mb: 1,
          textAlign: 'center',
        }}
        style={{
          width: inlineCssLength(inlineDimension(PANEL_WIDTH)),
        }}
      >
        {title}
      </Typography>
      <Box
        sx={{
          display: rows ? 'grid' : 'flex',
          flexWrap: rows ? undefined : 'wrap',
          gridTemplateColumns: rows ? `repeat(${COLS}, ${TILE}px)` : undefined,
        }}
        style={{
          width: inlineCssLength(inlineDimension(PANEL_WIDTH)),
          gap: `${GAP}px`,
        }}
      >
        {displayRows
          ? displayRows.flatMap((row, rowIndex) =>
              row.map((e, columnIndex) =>
                e ? (
                  <PoolDraft
                    key={e.node.id}
                    entry={e}
                    isSelected={selectedNodeId === e.node.id}
                    onSelect={onSelectNode}
                  />
                ) : (
                  <Box
                    key={`${prefix}-spacer-${rowIndex}-${columnIndex}`}
                    aria-hidden="true"
                    style={{
                      width: inlineCssLength(inlineDimension(TILE)),
                      height: inlineCssLength(inlineDimension(TILE)),
                    }}
                  />
                ),
              ),
            )
          : entries.map((e) => (
              <PoolDraft
                key={e.node.id}
                entry={e}
                isSelected={selectedNodeId === e.node.id}
                onSelect={onSelectNode}
              />
            ))}
        {renderBlanks(blankCount, prefix)}
      </Box>
    </Box>
  );
};

export const FormationPool: React.FC<FormationPoolProps> = React.memo(
  ({ sources, nodes, nodeRows, glyphs, selectedNodeId, onSelectNode }) => {
    return (
      <TutorialWrapper elementId={formationNodeList}>
        <Box
          data-formation-scrollable="true"
          onMouseDown={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
          onMouseMove={(e) => e.stopPropagation()}
          sx={{
            position: 'absolute',
            top: 25,
            left: 50,
            zIndex: 1,
            background: 'rgba(0, 0, 0, 0.4)',
            borderRadius: 1,
            p: 1.5,
            maxHeight: 'calc(100vh - 50px)',
            overflowY: 'auto',
            overflowX: 'hidden',
            pointerEvents: 'auto',
            '&::-webkit-scrollbar': { width: '5px' },
            '&::-webkit-scrollbar-track': {
              background: 'rgba(0, 0, 0, 0.1)',
              borderRadius: '4px',
            },
            '&::-webkit-scrollbar-thumb': {
              background: 'var(--afnm-ring-formationpool-17-1)',
              borderRadius: '4px',
              '&:hover': { background: 'var(--afnm-ring-formationpool-17-2)' },
            },
          }}
          style={cssVariableStyle({
            border: `1px solid ${FORMATION_GOLD_DEEP}55`,
            '--afnm-ring-formationpool-17-1': `${FORMATION_GOLD_DEEP}99`,
            '--afnm-ring-formationpool-17-2': FORMATION_GOLD_DEEP,
          })}
        >
          <Section
            title={t('Sources')}
            entries={sources}
            minRows={1}
            prefix="source"
            selectedNodeId={selectedNodeId}
            onSelectNode={onSelectNode}
          />
          <Section
            title={t('Nodes')}
            entries={nodes}
            minRows={2}
            prefix="node"
            rows={nodeRows}
            selectedNodeId={selectedNodeId}
            onSelectNode={onSelectNode}
          />
          <Section
            title={t('Glyphs')}
            entries={glyphs}
            minRows={1}
            prefix="glyph"
            selectedNodeId={selectedNodeId}
            onSelectNode={onSelectNode}
          />
        </Box>
      </TutorialWrapper>
    );
  },
);

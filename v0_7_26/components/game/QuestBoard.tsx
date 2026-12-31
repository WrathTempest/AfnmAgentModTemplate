import { Box, Divider } from '@mui/material';
import React, { Children, ReactNode, useLayoutEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import { MonthEndDialog } from './MonthEndDialog';
import BackgroundImage from '../mui/BackgroundImage';
import { GameDialog } from './GameDialog';
import { GameButton } from '../mui/GameButton';
import PlayerComponent from './PlayerComponent';
import type { QuestProgressState } from '../../types/quest';
import type { ScreenEffectType } from '../../types/ScreenEffectType';
import { getQuestBoardStatus, QuestBoardEntry, QuestBoardStatus } from '../../util/questBoardUtils';
import type { SoundEffectName } from '../../types/audio';
import paintedRail from '../../assets/ui/questBoard/painted-rail.png';

export const QuestBoardGrid = ({ children }: { children: ReactNode }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [availableColumns, setAvailableColumns] = useState(1);
  const cards = Children.toArray(children);
  const columns = Math.min(availableColumns, Math.max(1, cards.length));
  const gridTemplateColumns = `repeat(${columns}, calc(100% / ${availableColumns}))`;

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const updateColumns = () => {
      const fontSize = Number.parseFloat(getComputedStyle(container).fontSize) || 16;
      const minimumWidth = Math.max(280, fontSize * 15);
      setAvailableColumns(Math.max(1, Math.floor(container.clientWidth / minimumWidth)));
    };
    updateColumns();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(updateColumns);
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  return (
    <Box
      ref={containerRef}
      sx={{ width: '100%', minWidth: 0, display: 'flex', flexDirection: 'column', gap: '16px' }}
    >
      {Array.from({ length: Math.ceil(cards.length / columns) }, (_, row) => (
        <Box
          key={row}
          style={{ gridTemplateColumns }}
          sx={{
            '--quest-card-width': '100%',
            position: 'relative',
            display: 'grid',
            justifyContent: 'center',
            alignItems: 'stretch',
            isolation: 'isolate',
            '& > *': { minWidth: 0, maxWidth: '100%' },
          }}
        >
          <Box
            aria-hidden="true"
            sx={{
              position: 'absolute',
              top: '4px',
              left: 0,
              width: '100%',
              height: '24px',
              overflow: 'hidden',
              pointerEvents: 'none',
            }}
          >
            <Box
              component="img"
              src={paintedRail}
              alt=""
              sx={{ position: 'absolute', left: 0, top: '-100%', width: '100%', height: '300%' }}
            />
          </Box>
          {cards.slice(row * columns, (row + 1) * columns)}
        </Box>
      ))}
    </Box>
  );
};

export interface QuestBoardListProps<T extends QuestBoardEntry> {
  activeQuests: readonly QuestProgressState[];
  entries: readonly T[];
  acceptedQuestNames: readonly string[];
  renderActiveQuest: (quest: QuestProgressState) => ReactNode;
  renderAvailableEntry: (entry: T, status: QuestBoardStatus) => ReactNode;
}

export function QuestBoardList<T extends QuestBoardEntry>(
  props: QuestBoardListProps<T>,
): React.ReactElement {
  const activeQuestNames = props.activeQuests.map((quest) => quest.name);
  const activeQuestsByName = new Map(props.activeQuests.map((quest) => [quest.name, quest]));
  const entryQuestNames = new Set(props.entries.map((entry) => entry.quest));
  const extraActiveQuests = props.activeQuests.filter((quest) => !entryQuestNames.has(quest.name));

  return (
    <QuestBoardGrid>
      {extraActiveQuests.map((quest) => props.renderActiveQuest(quest))}
      {props.entries.map((entry) => {
        const activeQuest = activeQuestsByName.get(entry.quest);
        if (activeQuest) {
          return props.renderActiveQuest(activeQuest);
        }
        return props.renderAvailableEntry(
          entry,
          getQuestBoardStatus(entry.quest, activeQuestNames, props.acceptedQuestNames),
        );
      })}
    </QuestBoardGrid>
  );
}

interface QuestBoardFooterProps {
  refreshMessage: ReactNode;
  onAcceptAll: () => void;
  acceptAllDisabled: boolean;
  additionalActions?: ReactNode;
  children: ReactNode;
  trailingContent?: ReactNode;
}

export const QuestBoardFooter: React.FC<QuestBoardFooterProps> = ({
  refreshMessage,
  onAcceptAll,
  acceptAllDisabled,
  additionalActions,
  children,
  trailingContent,
}) => {
  return (
    <>
      <Divider sx={{ mx: 3, flexShrink: 0 }} />
      <Box
        sx={{
          flexShrink: 0,
          padding: '12px 24px',
          '@media (max-width: 600px)': { padding: '10px 16px' },
          '& > *': { minWidth: 0 },
          '& > div:first-child > .MuiTypography-root': { marginLeft: 0 },
          display: 'grid',
          gridTemplateColumns: {
            xs: 'minmax(0, 1fr) auto',
            md: 'minmax(0, 1fr) auto minmax(0, 1fr)',
          },
          alignItems: 'center',
          gap: 2,
          color: 'text.secondary',
        }}
      >
        <Box sx={{ minWidth: 0 }}>{refreshMessage}</Box>
        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 1,
            justifyContent: 'center',
          }}
        >
          <GameButton onClick={onAcceptAll} disabled={acceptAllDisabled}>
            {children}
          </GameButton>
          {additionalActions}
        </Box>
        <Box
          sx={{
            justifySelf: 'end',
            gridColumn: { xs: '1 / -1', md: 'auto' },
            '&:empty': { display: 'none' },
          }}
        >
          {trailingContent}
        </Box>
      </Box>
    </>
  );
};

interface QuestBoardLayoutProps {
  background: string;
  screenEffect: ScreenEffectType;
  dialogId: string;
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer: ReactNode;
  header?: ReactNode;
  decoration?: ReactNode;
  closeElementId?: string;
  closeSfx?: SoundEffectName;
  playerKeybindingPriority?: number;
  stableScrollbarGutter?: boolean;
}

export const QuestBoardLayout: React.FC<QuestBoardLayoutProps> = ({
  background,
  screenEffect,
  dialogId,
  title,
  onClose,
  children,
  footer,
  header,
  decoration,
  closeElementId,
  closeSfx = 'BuildingLeave',
  playerKeybindingPriority,
  stableScrollbarGutter = false,
}) => {
  const showMonthEnd = useSelector(
    (state: RootState) => state.month.monthEnd && !state.gameEvent.gameEvent,
  );
  return (
    <Box
      sx={{
        position: 'relative',
        flexGrow: 1,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <BackgroundImage image={background} screenEffect={screenEffect} />
      <GameDialog
        id={dialogId}
        onClose={onClose}
        closeElementId={closeElementId}
        closeSfx={closeSfx}
        removePad
        title={title}
      >
        <Box
          sx={{
            color: 'text.primary',
            flexGrow: 1,
            minHeight: 0,
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {header}
          <Box
            sx={{
              flexGrow: 1,
              minHeight: 0,
              position: 'relative',
            }}
          >
            <Box
              style={{
                scrollbarGutter: stableScrollbarGutter ? 'stable' : undefined,
              }}
              sx={{
                position: 'absolute',
                width: '100%',
                height: '100%',
                p: 3,
                overflowY: 'auto',
              }}
            >
              {children}
            </Box>
          </Box>
          {footer}
        </Box>
        {decoration}
      </GameDialog>
      <Box
        sx={{
          position: 'absolute',
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <Box
          sx={{
            flexGrow: 1,
          }}
        />
        <Box
          sx={{
            display: 'flex',
          }}
        >
          <PlayerComponent keybindingPriority={playerKeybindingPriority} />
        </Box>
      </Box>
      {showMonthEnd && <MonthEndDialog />}
    </Box>
  );
};

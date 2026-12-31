import { GameFlowBinding } from '../../mcp/GameFlowBinding';
import { choiceFlow } from '../../mcp/choiceFlow';
import { Box } from '@mui/material';
import { GameDialog } from '../../components/game/GameDialog';
import type { Item, PlayerEntity } from '../../types';
import type { BreakthroughState } from '../../types/breakthrough';
import type { InventoryItemState } from '../../types/reduxState';
import type { SoundEffectName } from '../../types/audio';
import { t } from '../../util/translation';
import { CostPanel } from './CostPanel';
import { SelectedItemSlot } from './SelectedItemSlot';
import { EmptyItemSlot } from './EmptyItemSlot';
import { toRgba } from './reforgeAccent';
import { ReactNode } from 'react';

export interface ReforgeOperationPanelProps {
  id: string;
  title: string;
  background: string;
  accentRgb: [number, number, number];
  confirmLabel: string;
  /** When omitted (alongside onTogglePin), the pin button is hidden (retarget is not pinnable). */
  tooltipPin?: string;
  tooltipUnpin?: string;
  selectedItem: Item | undefined;
  resultItem: Item | undefined;
  costItems: Item[];
  player: PlayerEntity;
  breakthrough: BreakthroughState;
  inventory: { items: InventoryItemState[]; storage: InventoryItemState[] };
  isPinned?: boolean;
  onClose?: () => void;
  onOpenPicker: () => void;
  onTogglePin?: () => void;
  onConfirm?: () => void;
  playSfx: (sfx: SoundEffectName) => void;
  actionPreviewComponent?: ReactNode;
}

export const ReforgeOperationPanel: React.FC<ReforgeOperationPanelProps> = ({
  id,
  title,
  background,
  accentRgb,
  confirmLabel,
  tooltipPin,
  tooltipUnpin,
  selectedItem,
  resultItem,
  costItems,
  player,
  breakthrough,
  inventory,
  isPinned,
  onClose,
  onOpenPicker,
  onTogglePin,
  onConfirm,
  playSfx,
  actionPreviewComponent,
}) => (
  <GameDialog
    id={id}
    onClose={onClose}
    width="sm"
    height="600px"
    removePad
    showBackdrop
    removeBorder
    title={title}
    backgroundPaper={
      <Box
        component="img"
        src={background}
        sx={{
          position: 'absolute',
          width: '110%',
          height: '110%',
          opacity: 1,
          overflow: 'hidden',
          transform: 'translate(-5%, -5%)',
        }}
      />
    }
  >
    <GameFlowBinding flow={() => choiceFlow('select_reforge_item', selectedItem?.name ?? '', [{ id: 'choose', label: 'Choose eligible item', select: onOpenPicker }])} />
    <Box
      sx={{
        flexGrow: 1,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center"
      }}>
      {selectedItem ? (
        <SelectedItemSlot
          item={selectedItem}
          player={player}
          breakthrough={breakthrough}
          onChangeItem={() => {
            onOpenPicker();
            playSfx('ChangeTab');
          }}
          isPinned={isPinned}
          onTogglePin={onTogglePin}
          tooltipPin={tooltipPin ? t(tooltipPin) : undefined}
          tooltipUnpin={tooltipUnpin ? t(tooltipUnpin) : undefined}
          shadowColor={toRgba(accentRgb, 1)}
        />
      ) : (
        <EmptyItemSlot
          onSelect={onOpenPicker}
          playSfx={playSfx}
          shadowColor={toRgba(accentRgb, 0.4)}
        />
      )}

      {selectedItem && resultItem && (
        <Box
          sx={{
            alignSelf: 'center',
            pointerEvents: 'all',
            cursor: 'pointer',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            position: 'absolute',
            top: 200,
          }}
          tabIndex={0}
        >
          <CostPanel
            costItems={costItems}
            resultItem={resultItem}
            baseItem={selectedItem}
            inventory={inventory}
            player={player}
            breakthrough={breakthrough}
            onConfirm={onConfirm ? onConfirm : () => {}}
            confirmLabel={confirmLabel}
            accentRgb={accentRgb}
            actionPreviewComponent={actionPreviewComponent}
          />
        </Box>
      )}
    </Box>
  </GameDialog>
);

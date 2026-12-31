import { useControllerReorder } from '../../controller/useControllerReorder';
import React, { useState, useRef } from 'react';
import { Box, IconButton, TextField, Typography } from '@mui/material';
import { AddOutlined, DeleteForever, EditOutlined, DragIndicator } from '@mui/icons-material';
import { useDrag, useDrop } from 'react-dnd';
import { ConditionalCycle, RuleBlocks } from '../../../types/entity';
import { GameDialog } from '../GameDialog';
import { GameButton } from '../../mui/GameButton';
import { GameTooltip } from '../../tooltip/GameTooltip';
import { GameTooltipBox } from '../../tooltip/GameTooltipBox';
import { usePlaySfx } from '../../audio/usePlaySfx';
import { t } from '../../../util/translation';
import uuid from 'v4-uuid';
import { editableRuleBlocks, formatRuleBlocksText, getRuleBlocks } from '../../../util/storedRuleUtils';
import { StanceConditionEditor } from './StanceConditionEditor';

interface ConditionalCycleRowProps {
  cycle: ConditionalCycle;
  index: number;
  onEdit: (cycle: ConditionalCycle) => void;
  onDelete: (id: string) => void;
  onMove: (fromIndex: number, toIndex: number) => void;
}

const ConditionalCycleRow: React.FC<ConditionalCycleRowProps> = ({
  cycle,
  index,
  onEdit,
  onDelete,
  onMove,
}) => {
  const playSfx = usePlaySfx();

  const [{ isDragging }, drag] = useDrag({
    type: 'CYCLE',
    item: { index },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  const [, drop] = useDrop({
    accept: 'CYCLE',
    hover: (item: { index: number }) => {
      if (item.index !== index) {
        onMove(item.index, index);
        item.index = index;
      }
    },
  });

  const controllerRef = useRef<HTMLDivElement>(null);
  useControllerReorder(controllerRef, (offset) => onMove(index, index + offset));
  const dragDropRef = (node: HTMLDivElement | null) => {
    controllerRef.current = node;
    drag(drop(node));
  };

  return (
    <Box
      ref={dragDropRef}
      data-controller-key={cycle.id}
      style={{
        opacity: isDragging ? 0.5 : 1,
      }}
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        p: 1,
        mb: 1,
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        borderRadius: '4px',
        cursor: 'move',
      }}
    >
      <DragIndicator sx={{ color: 'rgba(255, 255, 255, 0.3)' }} />

      <Box
        sx={{
          flexGrow: 1,
        }}
      >
        <Typography
          sx={{
            fontSize: '120%',
            fontWeight: 'bold',
          }}
        >
          {cycle.name || t('Unnamed Cycle')}
        </Typography>
        <Typography
          sx={{
            fontSize: '90%',
            color: 'rgba(255, 255, 255, 0.7)',
          }}
        >
          {formatRuleBlocksText(getRuleBlocks(cycle))}
        </Typography>
      </Box>

      <GameTooltip
        provider={() => (
          <GameTooltipBox>
            <Typography
              sx={{
                fontSize: '120%',
              }}
            >
              {t('Edit Cycle')}
            </Typography>
          </GameTooltipBox>
        )}
      >
        <IconButton
          onClick={() => {
            playSfx('ChangeTab');
            onEdit(cycle);
          }}
          onMouseEnter={() => playSfx('Hover')}
          size="small"
        >
          <EditOutlined />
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
              {t('Delete Cycle')}
            </Typography>
          </GameTooltipBox>
        )}
      >
        <IconButton
          onClick={() => {
            playSfx('Cancel');
            onDelete(cycle.id);
          }}
          onMouseEnter={() => playSfx('Hover')}
          size="small"
          sx={{ color: '#ff6b6b' }}
        >
          <DeleteForever />
        </IconButton>
      </GameTooltip>
    </Box>
  );
};

interface ManageConditionalCyclesDialogProps {
  cycles: ConditionalCycle[];
  conditionKeys: string[];
  onClose: () => void;
  onSave: (cycles: ConditionalCycle[]) => void;
}

export const ManageConditionalCyclesDialog: React.FC<ManageConditionalCyclesDialogProps> = ({
  cycles,
  conditionKeys,
  onClose,
  onSave,
}) => {
  const playSfx = usePlaySfx();
  const [editingCycle, setEditingCycle] = useState<ConditionalCycle | null>(null);
  const [editName, setEditName] = useState('');
  const [editRuleBlocks, setEditRuleBlocks] = useState<RuleBlocks>(() =>
    editableRuleBlocks(undefined),
  );
  const [editMaxCount, setEditMaxCount] = useState<number | undefined>(undefined);

  const handleAddCycle = () => {
    const newCycle: ConditionalCycle = {
      id: uuid(),
      name: t('New Cycle'),
      position: cycles.length,
      blocks: [{ conditions: [{ condition: 'Health', check: '<', value: 50 }] }],
      rootOperator: 'AND',
    };
    setEditingCycle(newCycle);
    setEditName(newCycle.name);
    setEditRuleBlocks(editableRuleBlocks(newCycle));
    setEditMaxCount(undefined);
    playSfx('Select');
  };

  const handleEditCycle = (cycle: ConditionalCycle) => {
    setEditingCycle(cycle);
    setEditName(cycle.name);
    setEditRuleBlocks(editableRuleBlocks(cycle));
    setEditMaxCount(cycle.maxCount);
  };

  const handleSaveCycle = () => {
    if (!editingCycle) return;

    const updatedCycle: ConditionalCycle = {
      ...editingCycle,
      name: editName,
      ...editRuleBlocks,
      maxCount: editMaxCount,
      // Drop the legacy single-level fields now that blocks are authoritative.
      conditions: undefined,
      operator: undefined,
    };

    const existingIndex = cycles.findIndex((c) => c.id === editingCycle.id);
    if (existingIndex >= 0) {
    const newCycles = [...cycles];
      newCycles[existingIndex] = updatedCycle;
      onSave(newCycles);
    } else {
      onSave([...cycles, updatedCycle]);
    }

    setEditingCycle(null);
    playSfx('Select');
  };

  const handleDeleteCycle = (id: string) => {
    onSave(cycles.filter((c) => c.id !== id));
  };

  const handleMoveCycle = (fromIndex: number, toIndex: number) => {
    if (fromIndex < 0 || toIndex < 0 || fromIndex >= cycles.length || toIndex >= cycles.length) return;
    const newCycles = [...cycles];
    const [moved] = newCycles.splice(fromIndex, 1);
    newCycles.splice(toIndex, 0, moved);

    // Update positions (must clone each cycle to avoid mutating Redux state)
    for (let i = 0; i < newCycles.length; i++) {
      newCycles[i] = { ...newCycles[i], position: i };
    }

    onSave(newCycles);
  };

  return (
    <GameDialog
      id="manage-conditional-cycles"
      title={t('Manage Conditional Cycles')}
      onClose={onClose}
      showBackdrop
      width="lg"
    >
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          flexGrow: 1,
          minHeight: 0,
          p: 2,
        }}
      >
        <Typography
          sx={{
            fontSize: '110%',
            mb: 2,
            color: 'rgba(255, 255, 255, 0.7)',
          }}
        >
          {t(
            'Define conditional cycles here, then assign stances to them. Cycles are evaluated in order from top to bottom. Note: Conditional stances always take precedence over cycles.',
          )}
        </Typography>

        <Box
          sx={{
            flexGrow: 1,
            flexBasis: 0,
            mb: 2,
            overflowY: 'auto',
          }}
        >
          {cycles.length === 0 ? (
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                height: '100px',
                color: 'rgba(255, 255, 255, 0.5)',
              }}
            >
              <Typography
                sx={{
                  fontSize: '120%',
                }}
              >
                {t('No conditional cycles defined')}
              </Typography>
            </Box>
          ) : (
            cycles.map((cycle, index) => (
              <ConditionalCycleRow
                key={cycle.id}
                cycle={cycle}
                index={index}
                onEdit={handleEditCycle}
                onDelete={handleDeleteCycle}
                onMove={handleMoveCycle}
              />
            ))
          )}
        </Box>

        <GameButton onClick={handleAddCycle}>
          <AddOutlined sx={{ mr: 1 }} />
          {t('Add Conditional Cycle')}
        </GameButton>
      </Box>

      {/* Edit Cycle Dialog */}
      {editingCycle && (
        <GameDialog
          id="manage-conditional-cycles-edit"
          title={t('Edit Conditional Cycle')}
          onClose={() => setEditingCycle(null)}
          showBackdrop
          width="md"
        >
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              flexGrow: 1,
              minHeight: 0,
              p: 2.5,
              gap: 2,
            }}
          >
            <TextField
              label={t('Cycle Name')}
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              fullWidth
              variant="outlined"
              sx={{
                '& .MuiOutlinedInput-root': {
                  fontSize: '120%',
                },
              }}
            />

            <StanceConditionEditor
              value={editRuleBlocks}
              onChange={setEditRuleBlocks}
              conditionKeys={conditionKeys}
              leadIn={t('Use this cycle when')}
              maxCount={editMaxCount}
              onMaxCountChange={setEditMaxCount}
              saveLabel={t('Save Cycle')}
              onSave={handleSaveCycle}
            />
          </Box>
        </GameDialog>
      )}
    </GameDialog>
  );
};

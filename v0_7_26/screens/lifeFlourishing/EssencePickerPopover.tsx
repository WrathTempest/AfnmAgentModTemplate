import React from 'react';
import { Box, Typography } from '@mui/material';
import { Block } from '@mui/icons-material';
import { PopoverButton } from '../../components/mui/PopoverButton';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { essences } from '../../data/life/essence/essences';
import { t } from '../../util/translation';

interface EssencePickerPopoverProps {
  buttonContent: React.ReactNode;
  alreadySlotted: (string | undefined)[];
  currentSelection?: string;
  onSelect: (essenceName: string) => void;
  onClear: () => void;
}

export const EssencePickerPopover: React.FC<EssencePickerPopoverProps> = ({
  buttonContent,
  alreadySlotted,
  currentSelection,
  onSelect,
  onClear,
}) => {
  const playSfx = usePlaySfx();
  const slottedSet = new Set(alreadySlotted.filter((e): e is string => !!e));

  return (
    <PopoverButton
      buttonContent={buttonContent}
      buttonStyle="icon"
      size="medium"
      onMouseEnter={() => playSfx('Hover')}
    >
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, minWidth: 200 }}>
        {currentSelection && (
          <Box
            role="button"
            tabIndex={0}
            onClick={() => {
              playSfx('Cancel');
              onClear();
            }}
            onMouseEnter={() => playSfx('Hover')}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              p: 1,
              cursor: 'pointer',
              borderRadius: '4px',
              '&:hover': { background: 'rgba(255, 80, 80, 0.15)' },
            }}
          >
            <Block fontSize="small" sx={{ color: '#d96475' }} />
            <Typography>{t('Remove essence')}</Typography>
          </Box>
        )}
        {essences.map((essence) => {
          const taken = slottedSet.has(essence.name) && essence.name !== currentSelection;
          const colour = essence.color;
          return (
            <Box
              role="button"
              tabIndex={0}
              key={essence.name}
              onClick={() => {
                if (taken) {
                  playSfx('Cancel');
                  return;
                }
                playSfx('Select');
                onSelect(essence.name);
              }}
              onMouseEnter={() => !taken && playSfx('Hover')}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1.5,
                p: 1,
                borderRadius: '4px',
                '&:where([data-afnm-essencepickerpopover-style-6-0="false"]):hover': {
                  background: 'rgba(255,255,255,0.05)',
                },
              }}
              style={{
                cursor: taken ? 'not-allowed' : 'pointer',
                opacity: taken ? 0.4 : 1,
              }}
              data-afnm-essencepickerpopover-style-6-0={taken ? 'true' : 'false'}
            >
              <Box
                sx={{
                  width: 28,
                  height: 28,
                  borderRadius: '50%',
                  overflow: 'hidden',
                }}
                style={{
                  border: `2px solid ${colour}`,
                  boxShadow: `0 0 6px ${colour}`,
                }}
              >
                <Box
                  component="img"
                  src={essence.icon}
                  alt={essence.name}
                  sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </Box>
              <Typography sx={{ flex: 1 }}>{t(essence.name)}</Typography>
              {taken && (
                <Typography
                  sx={{
                    fontSize: '80%',
                    opacity: 0.6,
                  }}
                >
                  {t('In use')}
                </Typography>
              )}
            </Box>
          );
        })}
      </Box>
    </PopoverButton>
  );
};

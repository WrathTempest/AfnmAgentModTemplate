import { Box } from '@mui/material';
import React from 'react';
import type { Save } from '../../types/mod';
import { SaveCard } from './SaveCard';
import { MainMenuScreenProps } from './saveUtils';

interface ContinueScreenProps extends MainMenuScreenProps {
  saves: Save[];
  setPromptDelete: (save: Save) => void;
}

export const ContinueScreen: React.FC<ContinueScreenProps> = ({
  saves,
  setSave,
  setPromptDelete,
}) => {
  return (
    <Box
      sx={{
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        gap: 3,
        flex: '1 1 0',
        minHeight: 0,
        alignContent: 'flex-start',
        overflowY: 'auto',
        overflowX: 'hidden',
        p: 3,
      }}
    >
      {saves.map((e) => (
        <SaveCard key={e.dbName} save={e} setSave={setSave} setPromptDelete={setPromptDelete} />
      ))}
    </Box>
  );
};

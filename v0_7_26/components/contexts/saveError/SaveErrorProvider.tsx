import React, { PropsWithChildren, useState, useCallback, useMemo } from 'react';
import { Box, Typography } from '@mui/material';
import { SaveErrorContext, SaveErrorContextProps } from './SaveErrorContext';
import { Warning } from '@mui/icons-material';
import { t } from '../../../util/translation';

export const SaveErrorProvider: React.FC<PropsWithChildren> = ({ children }) => {
  const [saveError, setSaveError] = useState<Error | null>(null);
  const [errorCount, setErrorCount] = useState<number>(0);

  const reportSaveError = useCallback((error: Error) => {
    console.error('Save error reported:', error);
    setSaveError(error);
    setErrorCount((prev) => prev + 1);
  }, []);

  const clearSaveError = useCallback(() => {
    setSaveError(null);
    setErrorCount(0);
  }, []);

  const contextValue: SaveErrorContextProps = useMemo(
    () => ({
      reportSaveError,
      clearSaveError,
    }),
    [reportSaveError, clearSaveError],
  );

  return (
    <SaveErrorContext.Provider value={contextValue}>
      {children}
      {saveError && (
        <Box
          sx={{
            position: 'fixed',
            top: 20,
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 10000,
            background: 'rgba(139, 0, 0, 0.95)',
            border: '3px solid #ff0000',
            borderRadius: '8px',
            padding: '16px 24px',
            minWidth: '400px',
            maxWidth: '600px',
            boxShadow: '0 8px 32px rgba(255, 0, 0, 0.5)',
            animation: 'pulse 2s ease-in-out infinite',

            '@keyframes pulse': {
              '0%, 100%': {
                boxShadow: '0 8px 32px rgba(255, 0, 0, 0.5)',
              },
              '50%': {
                boxShadow: '0 8px 32px rgba(255, 0, 0, 0.8), 0 0 20px rgba(255, 0, 0, 0.6)',
              },
            },
          }}
        >
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 2,
              mb: 1,
            }}
          >
            <Warning sx={{ fontSize: '32px', color: '#ffff00' }} />
            <Typography sx={{ color: 'white', fontSize: '150%', fontWeight: 700 }}>
              {t('CRITICAL: Save System Error!')}
            </Typography>
          </Box>
          <Typography sx={{ color: 'white', fontSize: '110%', mb: 1 }}>
            {t('Your game progress is NOT being saved!')}
          </Typography>
          <Typography
            sx={{
              fontSize: '90%',
              color: '#ffcccc',
              mb: 1,
            }}
          >
            {t('Error: {message}', { message: saveError.message })}
          </Typography>
          <Typography
            sx={{
              fontSize: '90%',
              color: '#ffcccc',
              mb: 1,
            }}
          >
            {t('Failed attempts: {count}', { count: errorCount })}
          </Typography>
          <Typography sx={{ color: 'white', fontSize: '95%', fontWeight: 600 }}>
            {t('⚠️ Please exit to main menu immediately to avoid losing progress!')}
          </Typography>
          <Typography
            sx={{
              fontSize: '85%',
              color: '#ffdddd',
              mt: 1,
            }}
          >
            {t('Check disk space, file permissions, or antivirus settings.')}
          </Typography>
        </Box>
      )}
    </SaveErrorContext.Provider>
  );
};

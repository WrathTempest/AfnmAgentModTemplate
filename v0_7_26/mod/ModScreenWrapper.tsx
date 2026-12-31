import React from 'react';
import { useDispatch } from 'react-redux';
import { ModScreenFC } from '../types/mod';
import { GameDialog } from '../components/game/GameDialog';
import { navigate } from '../store/slices/screenSlice';
import { t } from '../util/translation';
import type { AppDispatch } from '../store';
import { useModReduxAPI } from './useModReduxAPI';
import { Box, Typography } from '@mui/material';
import { ErrorBoundary } from 'react-error-boundary';

interface ModScreenWrapperProps {
  modName: string;
  component: ModScreenFC;
}

/**
 * Wrapper component that provides Redux context to mod screens
 * This ensures mod screens have proper access to Redux store
 */
export const ModScreenWrapper: React.FC<ModScreenWrapperProps> = ({
  modName,
  component: Component,
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const modReduxAPI = useModReduxAPI(modName);

  // Render the mod component
  return (
    <Box
      id="modScreenWrapper"
      sx={{
        width: "100%",
        height: "100%",
        position: "fixed",
        display: "flex"
      }}>
      <ErrorBoundary
        fallbackRender={(error) => (
          <Box
            sx={{
              width: "100%",
              height: "100%",
              position: "fixed",
              background: 'black'
            }}>
            <GameDialog
              id="mod-screen-error"
              title="Mod screen error"
              onClose={() => dispatch(navigate('map'))}
            >
              <Box
                sx={{
                  width: "100%",
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 2,
                  p: 2
                }}>
                <Typography
                  sx={{
                    fontWeight: "bold",
                    textAlign: 'center'
                  }}>
                  {t('The screen from mod {modName} failed to load with the error:', { modName })}
                </Typography>
                <Typography component="pre" sx={{ whiteSpace: 'pre-wrap' }}>
                  {error.error instanceof Error
                    ? error.error.message
                    : String(error.error ?? 'Unknown error')}
                  {error.error instanceof Error &&
                    error.error.stack &&
                    '\n\nStack trace:\n' + error.error.stack}
                </Typography>
              </Box>
            </GameDialog>
          </Box>
        )}
      >
        <Component screenAPI={modReduxAPI} />
      </ErrorBoundary>
    </Box>
  );
};

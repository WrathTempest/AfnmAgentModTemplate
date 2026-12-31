import { Box, Dialog, DialogContent, Grow } from '@mui/material';
import { useContext, useEffect, useMemo, useState, useCallback, useRef } from 'react';
import { ReactReduxContext, useDispatch, useStore } from 'react-redux';
import { OldPaper } from '../mui/ThemeProvider';
import TutorialWrapper from '../tutorial/TutorialWrapper';
import { usePlaySfx } from '../audio/usePlaySfx';
import { useKeybinding } from '../hooks/keybinding/useKeybinding';
import { KeybindingContext } from '../hooks/keybinding/KeybindingContext';
import { GameCloseButton } from '../mui/GameCloseButton';
import { ModUISlot } from '../../mod/ModUISlot';
import type { AppDispatch, RootState } from '../../store';
import { advanceTutorial } from '../../store/slices/tutorialSlice';
import { ThemeContext } from '../contexts/theme/ThemeContext';

import { GameDialogFC } from '../../types/components';
import { useMobileLayout } from '../hooks/useMobileLayout';
import { GameDialogDepthContext, GameDialogDepthContextProps } from './GameDialogDepthContext';
import { FancyBorder } from './FancyBorder';
import { incrementOpenDialogs, decrementOpenDialogs } from './dialogOpenStore';
import { useTutorialSurface } from '../tutorial/tutorialContext';

let dialogDepth = 0;

interface GameDialogReduxBehaviorProps {
  closeElementId: string | undefined;
  onDispatchReady: (dispatch: AppDispatch) => void;
  onShouldBlockEscKey: (block: boolean) => void;
}

/** Inner component that safely calls Redux hooks unconditionally.
 *  Only rendered when a Redux Provider is in scope. */
const GameDialogReduxBehavior: React.FC<GameDialogReduxBehaviorProps> = ({
  closeElementId: _closeElementId,
  onDispatchReady,
  onShouldBlockEscKey,
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const store = useStore<RootState>();
  useEffect(() => {
    const state = store.getState();
    onShouldBlockEscKey(state.tutorial.currentTutorial?.name === 'houseTutorial');
  }, [store, onShouldBlockEscKey]);

  useEffect(() => {
    onDispatchReady(dispatch);
  }, [dispatch, onDispatchReady]);

  return null;
};

export const GameDialog: GameDialogFC = ({
  animateEntrance = false,
  visuallyHidden = false,
  id,
  onClose,
  closeSfx,
  closeButtonSx,
  width: widthProp,
  mx: mxProp,
  height,
  viewportSized = false,
  fullScreen = false,
  showBackdrop,
  removePad,
  minWidth: minWidthProp,
  closeElementId,
  tutorialEnabled,
  allowKeybinding,
  backgroundPaper,
  title,
  removeBorder,
  keybindingPriority,
  dialogZIndex,
  portalContainer,
  children,
  borderType = 'wood',
}) => {
  const playSfx = usePlaySfx();
  const isMobileLayout = useMobileLayout();
  const { fontSize } = useContext(ThemeContext);

  const defaultMx = fontSize <= 15 ? '200px' : fontSize <= 18 ? '100px' : '50px';
  const width = isMobileLayout ? 'md' : widthProp;
  const minWidth = isMobileLayout ? undefined : minWidthProp;
  const expandToViewport = viewportSized && !isMobileLayout;
  const autoHeight = height === 'auto' && !fullScreen;
  // Preserve the existing 1080p layout and scale its caps only when both
  // viewport dimensions exceed 1920x1080.
  const dialogHeight = fullScreen
    ? '100dvh'
    : expandToViewport
      ? `min(${height ?? '80vh'}, max(1000px, min(${(1000 / 1920) * 100}vw, ${(1000 / 1080) * 100}vh)))`
      : `min(${height ?? '80vh'}, 1000px)`;
  const mx = isMobileLayout ? '0' : (mxProp ?? defaultMx);

  const hasRedux = Boolean(useContext(ReactReduxContext));
  const dispatchRef = useRef<AppDispatch | undefined>(undefined);
  const [shouldBlockEscKey, setShouldBlockEscKey] = useState(false);
  const parentDialog = useContext(GameDialogDepthContext);
  const keybindings = useContext(KeybindingContext);
  useTutorialSurface(id, (parentDialog?.depth ?? 0) + 1, id);
  const [depth, setDepth] = useState<number>(-1);
  const [dialogElement, setDialogElement] = useState<HTMLElement | null>(null);
  const dialogContentRef = useCallback((node: HTMLElement | null) => setDialogElement(node), []);

  const doClose = () => {
    // Blur the trigger element (e.g. the button that opened this dialog) so
    // its focus ring doesn't remain visible after the dialog unmounts.
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    onClose?.();
    if (closeSfx) {
      playSfx(closeSfx);
    }
    if (closeElementId && dispatchRef.current) {
      dispatchRef.current(advanceTutorial(closeElementId));
    }
  };

  const createCloseButton = () => {
    const button = (
      <GameCloseButton
        onClose={doClose}
        clickSfx={closeSfx === undefined ? undefined : null}
        sx={[
          {
            position: 'absolute',
            top: 10,
            right: 10,
            zIndex: 2,
          },
          ...(Array.isArray(closeButtonSx) ? closeButtonSx : [closeButtonSx ?? {}]),
        ]}
      />
    );

    if (closeElementId) {
      return (
        <TutorialWrapper elementId={closeElementId!} enabled={tutorialEnabled}>
          {button}
        </TutorialWrapper>
      );
    }

    return button;
  };

  // Preserve Escape blocking for the existing house tutorial.
  useKeybinding(
    keybindingPriority ?? depth + 1,
    allowKeybinding || shouldBlockEscKey
      ? undefined
      : {
          Escape: doClose,
        },
  );

  useEffect(() => {
    setDepth(dialogDepth++);
    incrementOpenDialogs();

    return () => {
      dialogDepth--;
      decrementOpenDialogs();
    };
  }, []);

  const contextValue: GameDialogDepthContextProps = useMemo(
    () => ({
      id,
      depth: depth + 1,
      priority: keybindingPriority ?? depth + 1,
    }),
    [id, depth, keybindingPriority],
  );

  let topPad = removePad ? 0 : 1;
  let bottomPad = removePad ? 0 : 1;
  if (title && !removePad) {
    topPad += 1;
  }

  return (
    <Dialog
      data-controller-back-blocked={
        shouldBlockEscKey || (!onClose && !allowKeybinding) ? 'true' : undefined
      }
      data-controller-back-action={allowKeybinding ? 'semantic' : undefined}
      role="dialog"
      aria-labelledby={title ? `${id}-title` : undefined}
      aria-modal="true"
      container={portalContainer}
      open={true}
      slots={animateEntrance ? { transition: Grow } : undefined}
      transitionDuration={animateEntrance ? 250 : undefined}
      onKeyDown={(event) => {
        // MUI swallows Escape after this handler. Forward it only after
        // child controls have had a chance to consume the key themselves.
        if (event.key === 'Escape') {
          keybindings.handleDialogKeyDown?.(event.nativeEvent);
        }
      }}
      onClose={(_event, reason) => {
        if (reason !== 'escapeKeyDown') {
          doClose();
        }
      }}
      maxWidth={width ?? 'lg'}
      fullWidth={true}
      fullScreen={fullScreen}
      style={{ zIndex: dialogZIndex, opacity: visuallyHidden ? 0 : undefined }}
      sx={
        showBackdrop
          ? undefined
          : {
              pointerEvents: 'none',
              position: 'absolute',
              '& .MuiBackdrop-root': {
                position: 'inherit',
                background: 'transparent',
              },
              userSelect: 'none',
              mx: mx,
            }
      }
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) {
          e.stopPropagation();
        }
      }}
      slotProps={{
        paper: {
          sx: {
            background: 'transparent',
            boxShadow: 'none',
            overflowY: 'inherit',
            overflow: 'visible', // Allow border to extend outside
            minWidth: minWidth,
            ...(expandToViewport && {
              maxWidth: (theme) => {
                const baseWidth = theme.breakpoints.values[width ?? 'lg'];
                return `max(${baseWidth}px, min(${(baseWidth / 1920) * 100}vw, ${(baseWidth / 1080) * 100}vh))`;
              },
            }),
          },
        },
      }}
    >
      <DialogContent
        ref={dialogContentRef}
        style={{
          height: autoHeight ? 'auto' : dialogHeight,
          ...(autoHeight && { display: 'flex', minHeight: 0 }),
          padding: '0px',
          position: 'relative',
          overflowY: 'inherit',
          overflow: 'visible', // Allow border to extend outside
          pointerEvents: 'all',
          userSelect: 'none',
          minWidth: minWidth,
        }}
        onMouseDown={(e) => {
          if (e.target === e.currentTarget) {
            e.stopPropagation();
          }
        }}
      >
        {backgroundPaper ?? (
          <OldPaper
            sx={(theme) => ({
              position: 'absolute',
              width: '100%',
              height: '100%',
              opacity: 1,
              filter: theme.palette.mode === 'dark' ? 'brightness(0.5)' : 'none',
              boxShadow:
                '0px 11px 15px -7px rgba(0,0,0,0.2), 0px 24px 38px 3px rgba(0,0,0,0.14), 0px 9px 46px 8px rgba(0,0,0,0.12)',
            })}
          />
        )}

        {!removeBorder && (
          <FancyBorder id={id} borderType={borderType} title={title} width={width} />
        )}

        <Box
          sx={{
            position: autoHeight ? 'relative' : 'absolute',
            width: '100%',
            height: autoHeight ? 'auto' : '100%',
            display: 'flex',
            pt: topPad,
            pb: bottomPad,
            px: removePad ? 0 : 5,
          }}
        >
          <Box
            id={id}
            sx={{
              flexGrow: 1,
              display: 'flex',
              flexDirection: 'column',
              overflow: autoHeight ? 'auto' : 'hidden',
              minHeight: 0,
            }}
          >
            <GameDialogDepthContext.Provider value={contextValue}>
              {children}
            </GameDialogDepthContext.Provider>
          </Box>
        </Box>
        {onClose && (
          <GameDialogDepthContext.Provider value={contextValue}>
            {createCloseButton()}
          </GameDialogDepthContext.Provider>
        )}
        {hasRedux && (
          <Box
            sx={{
              position: 'absolute',
              width: '100%',
              height: '100%',
              top: 0,
              left: 0,
              pointerEvents: 'none',
              zIndex: 999,
            }}
          >
            <ModUISlot name={id} element={dialogElement} />
          </Box>
        )}
      </DialogContent>
      {hasRedux && (
        <GameDialogReduxBehavior
          closeElementId={closeElementId}
          onDispatchReady={(dispatch) => {
            dispatchRef.current = dispatch;
          }}
          onShouldBlockEscKey={setShouldBlockEscKey}
        />
      )}
    </Dialog>
  );
};

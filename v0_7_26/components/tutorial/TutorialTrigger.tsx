import { Box, Paper, Typography } from '@mui/material';
import React, { PropsWithChildren, useRef } from 'react';
import * as ReactDOM from 'react-dom';
import { useDispatch, useSelector } from 'react-redux';
import { ControllerContext } from '../controller/ControllerContext';
import { useControllerActions } from '../controller/useControllerActions';
import { tutorials } from '../../data/tutorial/tutorials';
import type { AppDispatch, RootState } from '../../store';
import {
  advanceTutorial,
  clearTutorial,
  skipTutorial,
  startTutorial,
  resetTutorial,
} from '../../store/slices/tutorialSlice';
import { useAnalytics } from '../hooks/analytics/AnalyticsContext';
import { useErrorHandlingEffect } from '../hooks/useErrorHandlingEffect';
import { GameButton } from '../mui/GameButton';
import { t } from '../../util/translation';
import { TUTORIAL_OVERLAY_Z_INDEX } from '../../util/topLayerZIndex';
import { determineCurrentScreen } from '../../util/determineCurrentScreen';
import { canShowTutorial } from '../../util/tutorial';
import { useTutorialContext } from './tutorialContext';

export const TutorialTrigger: React.FC<PropsWithChildren> = (props) => {
  const dispatch = useDispatch<AppDispatch>();
  const analytics = useAnalytics();
  const gameData = useSelector((state: RootState) => state.gameData);
  const tutorial = useSelector((state: RootState) => state.tutorial);
  const { active: controllerActive } = React.useContext(ControllerContext);
  const screen = useSelector(determineCurrentScreen);
  const surface = useTutorialContext();
  const context = surface?.name ?? screen;
  const age = useSelector(
    (state: RootState) => state.player.player.socialStats.age + state.calendar.month / 12,
  );
  const playtime = useSelector((state: RootState) => state.newGame.playtime);

  const ageRef = useRef(age);
  ageRef.current = age;

  const playtimeRef = useRef(playtime);
  playtimeRef.current = playtime;

  const tutorialRef = useRef<HTMLDivElement>(null);
  useControllerActions(tutorialRef, () => ({
    confirm: { label: t('Next'), run: () => dispatch(advanceTutorial(undefined)) },
    back: tutorial.currentTutorial?.skippable
      ? { label: t('Skip Tutorial'), run: () => dispatch(skipTutorial()) }
      : undefined,
  }));

  useErrorHandlingEffect(() => {
    const current = tutorial.currentTutorial;
    if (current) {
      const definition = tutorials.find((entry) => entry.name === current.name) ?? current;
      // Refresh older walkthroughs when action gates are removed or an opening explanation is added.
      if (
        current.contexts &&
        ((current.steps.some((step) => step.kind === 'wait' || step.kind === 'click') &&
          !definition.steps.some((step) => step.kind === 'wait' || step.kind === 'click')) ||
          (definition.steps[0]?.kind === 'general' && current.steps[0]?.kind !== 'general'))
      ) {
        dispatch(resetTutorial(current.name));
        return;
      }
      if (!canShowTutorial(definition, context)) dispatch(clearTutorial());
      return;
    }
    if (screen === 'newgame') return;
    const next = tutorials.find((entry) =>
      entry.contexts
        ? (entry.autoStart || gameData.flags?.[entry.name]) &&
          !gameData.flags?.[entry.name + 'Completed'] &&
          canShowTutorial(entry, context)
        : gameData.flags?.[entry.name] && !gameData.flags?.[entry.name + 'Started'],
    );
    if (next) {
      dispatch(startTutorial(next));
      if (!gameData.flags?.[next.name + 'Started']) {
        analytics.addProgressionEvent([next.name], ageRef.current, playtimeRef.current);
      }
    }
  }, [gameData.flags, tutorial.currentTutorial, context, screen]);

  const createStepComponent = () => {
    if (!tutorial.currentTutorial) {
      return null;
    }

    const step = tutorial.currentTutorial.steps[tutorial.currentStep];
    if (step.kind !== 'general') {
      return null;
    }

    return ReactDOM.createPortal(
      <Box
        ref={tutorialRef}
        id="tutorialBox"
        data-controller-modal="tutorial"
        data-controller-back-blocked="true"
        role="button"
        tabIndex={0}
        aria-label={t('Continue tutorial')}
        onClick={() => {
          dispatch(advanceTutorial(undefined));
        }}
        style={{
          zIndex: TUTORIAL_OVERLAY_Z_INDEX,
        }}
        sx={{
          width: '100vw',
          height: '100vh',
          position: 'fixed',
          top: 0,
          left: 0,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          background: 'rgba(0,0,0,0.4)',
          pointerEvents: 'all',
          cursor: 'pointer',
        }}
      >
        <Box
          sx={{
            alignSelf: 'center',
          }}
        >
          <Paper
            sx={(theme) => ({
              p: 3,
              background:
                theme.palette.mode === 'dark' ? 'rgba(58, 52, 46, 0.9)' : 'rgba(230,230,230,0.9)',
              border: '1px outset gold',
              maxWidth: '70vw',
            })}
          >
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <Typography
                sx={{
                  fontSize: '150%',
                }}
              >
                {t(step.description)}
              </Typography>
              <Typography
                sx={{
                  mt: 1,
                  textAlign: 'right',
                }}
              >
                {t('Click anywhere to continue')}
              </Typography>
            </Box>
          </Paper>
        </Box>
        {tutorial.currentTutorial.skippable && !controllerActive && (
          <GameButton
            onClick={(event) => {
              event.stopPropagation();
              dispatch(skipTutorial());
            }}
            sx={{ position: 'fixed', bottom: '10px', right: '10px', zIndex: 9999999 }}
          >
            {t('Skip Tutorial')}
          </GameButton>
        )}
      </Box>,
      document.body,
    );
  };

  return (
    <>
      {props.children}
      {createStepComponent()}
    </>
  );
};

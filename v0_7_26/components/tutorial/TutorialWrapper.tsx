import { inlineDimension } from '../../util/inlineStyles';
import { Box, Paper, Popper, Typography, styled } from '@mui/material';
import React, { ReactElement, useContext, useEffect, useId, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import * as ReactDOM from 'react-dom';
import type { AppDispatch, RootState } from '../../store';
import { advanceTutorial, skipTutorial } from '../../store/slices/tutorialSlice';
import { useForwardedRef } from '../hooks/useForwardedRef';
import { GameButton } from '../mui/GameButton';
import { t } from '../../util/translation';
import { TUTORIAL_HIGHLIGHT_Z_INDEX, TUTORIAL_OVERLAY_Z_INDEX } from '../../util/topLayerZIndex';
import type { TutorialState } from '../../types/reduxState';
import type { TutorialStep } from '../../types/tutorial';
import { ControllerContext } from '../controller/ControllerContext';
import { useControllerActions } from '../controller/useControllerActions';

interface TutorialWrapperProps {
  elementId: string;
  enabled?: boolean;
  children: ReactElement;
  onMouseEnter?: (e: React.MouseEvent) => void;
  topPadding?: number;
}

const PulsingDot = styled(Box)(() => ({
  position: 'fixed',
  border: '4px solid gold',
  borderRadius: '50%',
  content: '""',
  pointerEvents: 'none',
  animation: 'tutorialexpand 1.2s infinite ease-in-out',
  '@keyframes tutorialexpand': {
    '0%': {
      transform: 'scale3d(3.5,3.5,1)',
      opacity: 1,
    },
    '100%': {
      transform: 'scale3d(0.8,0.8,1)',
      opacity: 0,
    },
  },
}));

const DescribeBox = styled(Box)(() => ({
  position: 'fixed',
  pointerEvents: 'none',
  '&::before': {
    content: '""',
    position: 'absolute',
    inset: '-8px',
    background: [
      'linear-gradient(#FFD700, #FFD700) top left / 18px 5px',
      'linear-gradient(#FFD700, #FFD700) top left / 5px 18px',
      'linear-gradient(#FFD700, #FFD700) top right / 18px 5px',
      'linear-gradient(#FFD700, #FFD700) top right / 5px 18px',
      'linear-gradient(#FFD700, #FFD700) bottom left / 18px 5px',
      'linear-gradient(#FFD700, #FFD700) bottom left / 5px 18px',
      'linear-gradient(#FFD700, #FFD700) bottom right / 18px 5px',
      'linear-gradient(#FFD700, #FFD700) bottom right / 5px 18px',
    ].join(','),
    backgroundRepeat: 'no-repeat',
    filter:
      'drop-shadow(0 1px 2px #000) drop-shadow(0 0 4px rgba(255,215,0,0.95)) drop-shadow(0 0 10px rgba(255,190,40,0.65))',
    animation: 'tutorialBracketPulse 1.8s ease-in-out infinite',
  },
  '@keyframes tutorialBracketPulse': {
    '0%, 100%': { opacity: 0.9, transform: 'scale(1)' },
    '50%': { opacity: 1, transform: 'scale(1.025)' },
  },
  '@media (prefers-reduced-motion: reduce)': {
    '&::before': { animation: 'none', opacity: 1 },
  },
}));

// Component to render overlay sections via portal
const TutorialOverlay = ({
  bounds,
  step,
  dispatch,
  tutorial,
  target,
}: {
  target: HTMLDivElement | null;
  bounds: DOMRect;
  step: TutorialStep;
  dispatch: AppDispatch;
  tutorial: TutorialState;
}) => {
  const { active: controllerActive } = useContext(ControllerContext);
  const continueRef = useRef<HTMLDivElement>(null);
  useControllerActions(continueRef, () => ({
    confirm:
      step.kind === 'describe'
        ? { label: t('Next'), run: () => dispatch(advanceTutorial(undefined)) }
        : undefined,
    back: tutorial.currentTutorial?.skippable
      ? { label: t('Skip Tutorial'), run: () => dispatch(skipTutorial()) }
      : undefined,
  }));
  const continueDescription = (event: React.MouseEvent) => {
    event.stopPropagation();
    dispatch(advanceTutorial(undefined));
  };
  const portalContainer = document.body;
  const maskId = useId();
  const iconBounds = target?.querySelector('.location-building-icon')?.getBoundingClientRect();
  const label = target?.querySelector('.location-building-name');
  const labelBounds = label?.getBoundingClientRect();
  const labelStyle = label ? getComputedStyle(label) : undefined;
  const portraitBounds = Array.from(
    target?.querySelectorAll('[data-tutorial-spotlight="ellipse"]') ?? [],
  ).map((element) => element.getBoundingClientRect());

  return ReactDOM.createPortal(
    <>
      {/* Overlay sections - hidden during 'wait' steps so UI stays usable */}
      {step.kind !== 'wait' && (
        <>
          <Box
            component="svg"
            aria-hidden="true"
            sx={{
              position: 'fixed',
              top: 0,
              left: 0,
              width: '100vw',
              height: '100vh',
              pointerEvents: 'none',
            }}
            style={{ zIndex: TUTORIAL_OVERLAY_Z_INDEX }}
          >
            <defs>
              <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%">
                <rect width="100%" height="100%" fill="white" />
                {iconBounds && labelBounds ? (
                  <>
                    <ellipse
                      cx={iconBounds.x + iconBounds.width / 2}
                      cy={iconBounds.y + iconBounds.height / 2}
                      rx={iconBounds.width / 2 + 2}
                      ry={iconBounds.height / 2 + 2}
                      fill="black"
                    />
                  </>
                ) : portraitBounds.length > 0 ? (
                  portraitBounds.map((portrait, index) => (
                    <ellipse
                      key={index}
                      cx={portrait.x + portrait.width / 2}
                      cy={portrait.y + portrait.height / 2}
                      rx={portrait.width / 2 + 2}
                      ry={portrait.height / 2 + 2}
                      fill="black"
                    />
                  ))
                ) : (
                  <rect
                    x={bounds.x}
                    y={bounds.y}
                    width={bounds.width}
                    height={bounds.height}
                    fill="black"
                  />
                )}
              </mask>
            </defs>
            <rect width="100%" height="100%" fill="rgba(0,0,0,0.3)" mask={`url(#${maskId})`} />
          </Box>
          {label && labelBounds && labelStyle && (
            <Box
              aria-hidden="true"
              style={{
                position: 'fixed',
                left: labelBounds.x,
                top: labelBounds.y,
                width: labelBounds.width,
                height: labelBounds.height,
                pointerEvents: 'none',
                zIndex: TUTORIAL_HIGHLIGHT_Z_INDEX,
                color: labelStyle.color,
                fontFamily: labelStyle.fontFamily,
                fontSize: labelStyle.fontSize,
                fontWeight: labelStyle.fontWeight,
                fontStyle: labelStyle.fontStyle,
                lineHeight: labelStyle.lineHeight,
                letterSpacing: labelStyle.letterSpacing,
                textShadow: labelStyle.textShadow,
                textAlign: 'center',
                whiteSpace: 'nowrap',
              }}
            >
              {label.textContent}
            </Box>
          )}
          {/* Top overlay section */}
          <Box
            onClick={step.kind === 'describe' ? continueDescription : undefined}
            style={{
              height: inlineDimension(Math.max(0, bounds.top)),
              background: 'transparent',
              zIndex: TUTORIAL_OVERLAY_Z_INDEX,
              // For 'wait' steps allow interactions through the overlay (don't block pointer events).
              pointerEvents: step.kind === 'describe' || step.kind === 'click' ? 'all' : 'none',
              cursor: step.kind === 'describe' ? 'pointer' : undefined,
            }}
            sx={{
              position: 'fixed',
              top: 0,
              left: 0,
              width: '100vw',
            }}
          />
          {/* Left overlay section */}
          <Box
            onClick={step.kind === 'describe' ? continueDescription : undefined}
            style={{
              top: bounds.top,
              width: inlineDimension(bounds.left),
              height: inlineDimension(bounds.height),
              background: 'transparent',
              zIndex: TUTORIAL_OVERLAY_Z_INDEX,
              pointerEvents: step.kind === 'describe' || step.kind === 'click' ? 'all' : 'none',
              cursor: step.kind === 'describe' ? 'pointer' : undefined,
            }}
            sx={{
              position: 'fixed',
              left: 0,
            }}
          />
          {/* Right overlay section */}
          <Box
            onClick={step.kind === 'describe' ? continueDescription : undefined}

            style={{
              top: bounds.top,
              left: bounds.left + bounds.width,
              width: `calc(100vw - ${bounds.left + bounds.width}px)`,
              height: inlineDimension(bounds.height),
              background: 'transparent',
              zIndex: TUTORIAL_OVERLAY_Z_INDEX,
              pointerEvents: step.kind === 'describe' || step.kind === 'click' ? 'all' : 'none',
              cursor: step.kind === 'describe' ? 'pointer' : undefined,
            }}
            sx={{
              position: 'fixed',
            }}
          />
          {/* Bottom overlay section */}
          <Box
            onClick={step.kind === 'describe' ? continueDescription : undefined}
            style={{
              top: bounds.top + bounds.height,
              height: `calc(100vh - ${bounds.top + bounds.height}px)`,
              background: 'transparent',
              zIndex: TUTORIAL_OVERLAY_Z_INDEX,
              pointerEvents:
                step.kind === 'describe' || step.kind === 'click' || step.kind === 'general'
                  ? 'all'
                  : 'none',
              cursor: step.kind === 'describe' ? 'pointer' : undefined,
            }}
            sx={{
              position: 'fixed',
              left: 0,
              width: '100vw',
            }}
          />
          {/* Center overlay covering the bounds so 'click anywhere to continue' works
              inside the highlighted element too. Only active for 'describe' steps so
              'click' and 'wait' steps can still receive clicks on the bounds itself. */}
          {step.kind === 'describe' && (
            <Box
              onClick={continueDescription}
              ref={continueRef}
              data-controller-modal="tutorial-description"
              data-controller-back-blocked="true"
              role="button"
              tabIndex={0}
              aria-label={t('Continue tutorial')}

              style={{
                top: bounds.top,
                left: bounds.left,
                width: inlineDimension(bounds.width),
                height: inlineDimension(bounds.height),
                zIndex: TUTORIAL_OVERLAY_Z_INDEX,
                pointerEvents: 'all',
                cursor: 'pointer',
              }}
              sx={{
                position: 'fixed',
              }}
            />
          )}
        </>
      )}

      {tutorial.currentTutorial?.skippable &&
        !controllerActive &&
        ReactDOM.createPortal(
          <GameButton
            onClick={() => dispatch(skipTutorial())}
            sx={{
              position: 'fixed',
              bottom: '10px',
              right: '10px',
            }}
            style={{
              zIndex: TUTORIAL_OVERLAY_Z_INDEX,
            }}
          >
            {t('Skip Tutorial')}
          </GameButton>,
          portalContainer,
        )}

      {step.kind === 'click' && (
        <PulsingDot
          sx={{
            left: bounds?.left,
            top: bounds?.top,
            width: bounds?.width,
            height: bounds?.height,
          }}
          style={{
            zIndex: TUTORIAL_OVERLAY_Z_INDEX,
          }}
        />
      )}
      {(step.kind === 'describe' || step.kind === 'wait') && (
        <DescribeBox
          role="alert"
          aria-live="assertive"
          aria-atomic="true"
          sx={{
            left: bounds?.left,
            top: bounds?.top,
            width: bounds?.width,
            height: bounds?.height,
          }}
          style={{
            zIndex: TUTORIAL_OVERLAY_Z_INDEX,
          }}
        />
      )}
    </>,
    portalContainer,
  );
};

const TutorialWrapper: React.ForwardRefRenderFunction<HTMLDivElement, TutorialWrapperProps> = (
  { elementId, enabled, children, topPadding, ...childProps },
  ref,
) => {
  const tutorial = useSelector((state: RootState) => state.tutorial);
  const dispatch = useDispatch<AppDispatch>();

  const [bounds, setBounds] = useState<DOMRect | undefined>(undefined);
  const boundsRef = useRef(bounds);

  const divRef = useForwardedRef<HTMLDivElement>(ref);

  const step = tutorial.currentTutorial?.steps[tutorial.currentStep];

  const showTutorial = enabled !== false && step?.elementId === elementId;
  useControllerActions(divRef, () => ({
    back:
      showTutorial && tutorial.currentTutorial?.skippable
        ? { label: t('Skip Tutorial'), run: () => dispatch(skipTutorial()) }
        : undefined,
  }));
  const childStyle = React.isValidElement<{ style?: React.CSSProperties }>(children)
    ? children.props.style
    : undefined;

  const updateBounds = () => {
    if (!divRef.current || typeof divRef.current.getBoundingClientRect !== 'function') {
      return;
    }

    const boundsTarget = divRef.current.querySelector('[data-tutorial-bounds]') ?? divRef.current;
    const divBounds = boundsTarget.getBoundingClientRect();
    if (divBounds) {
      const adjustedTop = divBounds.top - (topPadding ?? 0);
      const adjustedHeight = divBounds.height + (topPadding ?? 0);

      if (boundsRef.current) {
        if (
          divBounds.left === boundsRef.current.left &&
          adjustedTop === boundsRef.current.top &&
          divBounds.width === boundsRef.current.width &&
          adjustedHeight === boundsRef.current.height
        ) {
          return;
        }
      }

      const adjustedRect = new DOMRect(divBounds.x, adjustedTop, divBounds.width, adjustedHeight);
      setBounds(adjustedRect);
      boundsRef.current = adjustedRect;
    }
  };

  useEffect(() => {
    if (showTutorial) {
      const interval = setInterval(() => {
        updateBounds();
        if (step?.kind !== 'wait' && divRef.current && typeof divRef.current.focus === 'function') {
          divRef.current.focus();
        }
      }, 50);

      updateBounds();

      return () => {
        clearInterval(interval);
      };
    }
  }, [showTutorial, step?.kind]);

  // Merge refs to preserve both the tooltip ref and tutorial ref
  const mergeRefs = (
    ...refs: Array<
      React.RefCallback<HTMLDivElement> | React.RefObject<HTMLDivElement | null> | null
    >
  ) => {
    return (value: HTMLDivElement | null) => {
      refs.forEach((ref) => {
        if (typeof ref === 'function') {
          ref(value);
        } else if (ref != null) {
          ref.current = value;
        }
      });
    };
  };

  return (
    <>
      {showTutorial && bounds && (
        <TutorialOverlay
          bounds={bounds}
          step={step}
          dispatch={dispatch}
          tutorial={tutorial}
          target={divRef.current}
        />
      )}
      {React.cloneElement(children as React.ReactElement<Record<string, unknown>>, {
        ...childProps,
        onMouseEnter: (e: React.MouseEvent) => {
          const typedChildren = children as React.ReactElement<{
            onMouseEnter?: (e: React.MouseEvent) => void;
            style?: React.CSSProperties;
          }>;
          typedChildren.props.onMouseEnter?.(e);
          childProps.onMouseEnter?.(e);
        },
        ref: mergeRefs(
          divRef,
          'ref' in children
            ? (
                children as React.ReactElement & {
                  ref: React.RefObject<HTMLDivElement | null> | null;
                }
              ).ref
            : null,
        ),
        style: showTutorial
          ? {
              ...childStyle,
              outline: 'none',
              zIndex: TUTORIAL_HIGHLIGHT_Z_INDEX,
              pointerEvents: step.kind === 'describe' ? 'none' : undefined,
            }
          : childStyle,
        tabIndex: showTutorial ? 0 : undefined,
        'data-controller-tutorial-target':
          showTutorial && step.kind === 'click' ? 'true' : undefined,
        ['aria-describedby']:
          showTutorial && Boolean(step?.description) ? 'tutorialDescription' : undefined,
      })}
      {showTutorial && Boolean(step?.description) && (
        <Popper
          open={true}
          anchorEl={divRef.current}
          placement="bottom"
          modifiers={[
            {
              // When there isn't room below (or above) the highlighted element,
              // fall back to the sides so the box never runs off screen.
              name: 'flip',
              enabled: true,
              options: {
                fallbackPlacements: ['top', 'right', 'left'],
                boundary: 'viewport',
              },
            },
            {
              // Shift the box along the cross axis to keep it inside the viewport.
              name: 'preventOverflow',
              enabled: true,
              options: {
                boundary: 'viewport',
                altAxis: true,
                padding: 8,
              },
            },
          ]}
          sx={{
            pointerEvents: 'none',
            userSelect: 'none',
          }}
          style={{
            zIndex: TUTORIAL_HIGHLIGHT_Z_INDEX,
          }}
        >
          <Paper
            sx={(theme) => ({
              p: 1,
              m: 3,
              background:
                theme.palette.mode === 'dark' ? 'rgba(58, 52, 46, 0.9)' : 'rgba(230,230,230,0.9)',
              border: '1px outset gold',
              maxWidth: '70vw',
            })}
          >
            <Box
              id="tutorialDescription"
              aria-live="assertive"
              role="alert"
              aria-atomic="true"
              tabIndex={step?.kind === 'describe' ? 0 : undefined}
              onKeyDownCapture={(e: React.KeyboardEvent) => {
                if (step.kind === 'describe') {
                  e.preventDefault();
                  e.stopPropagation();
                  dispatch(advanceTutorial(undefined));
                }
              }}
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
                {step?.description ? t(step.description) : ''}
              </Typography>
              {step.kind === 'click' ? (
                <Typography
                  sx={{
                    textAlign: 'right',
                    mt: 1,
                  }}
                >
                  {t('Click indicated element to continue')}
                </Typography>
              ) : step.kind === 'describe' ? (
                <Typography
                  sx={{
                    textAlign: 'right',
                    mt: 1,
                  }}
                >
                  {t('Click anywhere to continue')}
                </Typography>
              ) : (
                ''
              )}
            </Box>
          </Paper>
        </Popper>
      )}
    </>
  );
};

const ForwardRefTutorialWrapper = React.forwardRef(TutorialWrapper);
export default ForwardRefTutorialWrapper;

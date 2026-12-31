import { ReactReduxContext } from 'react-redux';
import { PlayerEntitiesContext } from '../contexts/playerEntities/createPlayerEntitiesContext';
import { GameSettings } from '../contexts/gameSettings/gameSettingsContext';
import { extractTooltipText } from './tooltipSearchText';
import { registerScreenTooltip } from '../../mcp/gameTooltips';
import { Box } from '@mui/material';
import React, {
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  GameTooltipContext,
  GameTooltipContextProps,
  INLINE_TOOLTIP_CONTEXT,
} from './tooltipContext';
import { GameTooltipProps } from '../../types/components';
import uuid from 'v4-uuid';
import { KeyStateContext } from '../hooks/keybinding/KeybindingContext';
import { VfxContext } from '../contexts/vfx/vfxContext';
import { TooltipSystemContext } from './TooltipSystemContext';
import { TooltipDepthContext } from './TooltipDepthContext';
import {
  ControllerContext,
  ControllerInspectionOwnerContext,
} from '../controller/ControllerContext';
import {
  controllerElementLabel,
  controllerTooltipText,
  findControllerTooltipTarget,
} from '../controller/controllerDom';
import { t } from '../../util/translation';

interface GameTooltipChildProps {
  ref?: React.RefObject<HTMLElement | undefined>;
  onMouseEnter?: React.MouseEventHandler<HTMLElement>;
  onMouseLeave?: React.MouseEventHandler<HTMLElement>;
  onFocus?: React.FocusEventHandler<HTMLElement>;
  onBlur?: React.FocusEventHandler<HTMLElement>;
  onClickCapture?: React.MouseEventHandler<HTMLElement>;
  'aria-describedby'?: string;
}

interface ControllerTooltipHint {
  text: string;
  comparison: boolean;
}

export const GameTooltip: React.FC<GameTooltipProps> = (props) => {
  const redux = useContext(ReactReduxContext);
  const entities = useContext(PlayerEntitiesContext);
  const settings = useContext(GameSettings);
  const inspectionContext = useRef({ redux, entities, settings });
  inspectionContext.current = { redux, entities, settings };
  const accessibilityMode = useContext(VfxContext).accessibilityMode;
  const keyState = useContext(KeyStateContext);
  const tooltipSystem = useContext(TooltipSystemContext);
  const depth = useContext(TooltipDepthContext);
  const controller = useContext(ControllerContext);
  const ownerId = useContext(ControllerInspectionOwnerContext);

  const [mouseOver, setMouseOver] = useState(false);
  const ref = useRef<HTMLElement | undefined>(undefined);
  const iconWrapper = useRef<HTMLSpanElement>(null);
  const [wrapIcon, setWrapIcon] = useState(false);
  const tooltipId = useMemo(() => uuid(), []);
  const latest = useRef<{
    provider: GameTooltipProps['provider'];
    label?: string;
    comparison?: boolean;
    hint?: ControllerTooltipHint;
  }>({ provider: props.provider });
  // Content-derived metadata is lazy and only resolved for inspection. Navigation
  // uses DOM labels and explicit flags without constructing tooltip entities.
  latest.current = {
    provider: props.provider,
    label: props.controllerLabel,
    comparison: props.controllerComparison,
  };
  const getControllerHint = useCallback((): ControllerTooltipHint => {
    if (latest.current.hint) return latest.current.hint;
    const content = latest.current.provider();
    const hint = {
      text: controllerTooltipText(content).trim(),
      comparison:
        React.isValidElement(content) &&
        typeof content.props === 'object' &&
        content.props !== null &&
        'equipped' in content.props &&
        content.props.equipped !== undefined,
    };
    latest.current.hint = hint;
    return hint;
  }, []);
  // Screen-reader descriptions must exist before focus arrives. Reuse this
  // content for accessible names instead of evaluating the provider again.
  const srData = accessibilityMode ? props.provider() : undefined;
  const registerTooltip = controller.registerTooltip;
  useEffect(() => {
    if (props.disabled) return;
    const target =
      props.controllerTarget?.current ??
      iconWrapper.current ??
      findControllerTooltipTarget(ref.current);
    if (!target && ref.current instanceof SVGElement) {
      setWrapIcon(true);
      return;
    }
    if (!target) return;
    const original = target.getAttribute('data-controller-inspect');
    const originalLabel = target.getAttribute('aria-label');
    const inferredLabel =
      !originalLabel && !target.textContent?.trim()
        ? (props.controllerLabel ??
          target.querySelector('[aria-label]')?.getAttribute('aria-label') ??
          controllerTooltipText(srData).trim())
        : '';
    if (inferredLabel) target.setAttribute('aria-label', inferredLabel);
    target.dataset.controllerInspect = tooltipId;
    const unregister = registerTooltip({
      id: tooltipId,
      ownerId,
      element: target,
      content: () => latest.current.provider(),
      label: (resolve = false) =>
        (
          latest.current.label ||
          controllerElementLabel(target) ||
          (resolve ? getControllerHint().text : latest.current.hint?.text) ||
          t('Details')
        ).replace(/^[\d,.]+ stacks? of /, ''),
      comparison: (resolve = false) =>
        latest.current.comparison ??
        (resolve ? getControllerHint().comparison : (latest.current.hint?.comparison ?? false)),
    });
    const unregisterMcp = registerScreenTooltip(tooltipId, {
      element: target,
      label: () => latest.current.label || controllerElementLabel(target) || t('Details'),
      text: () => {
        const context = inspectionContext.current;
        return extractTooltipText(
          <ReactReduxContext.Provider value={context.redux}>
            <PlayerEntitiesContext.Provider value={context.entities}>
              <GameSettings.Provider value={context.settings}>
                <>{latest.current.provider()}</>
              </GameSettings.Provider>
            </PlayerEntitiesContext.Provider>
          </ReactReduxContext.Provider>,
        );
      },
    });
    return () => {
      unregisterMcp();
      unregister();
      if (inferredLabel && originalLabel === null) target.removeAttribute('aria-label');
      if (original === null) delete target.dataset.controllerInspect;
      else target.setAttribute('data-controller-inspect', original);
    };
  }, [
    registerTooltip,
    tooltipId,
    ownerId,
    props.disabled,
    props.children,
    props.controllerTarget,
    props.controllerLabel,
    wrapIcon,
    getControllerHint,
    srData,
  ]);

  const { getSlotRefs, isLocked, activeTooltipIds, onTooltipActive, onTooltipInactive } =
    tooltipSystem;

  const slots = getSlotRefs(depth);
  const showAux = !props.minimal || keyState.keyDown.Control;

  // Derived active state
  const isMouseActive =
    mouseOver && !props.disabled && !controller.active && !controller.inspecting;
  const isSystemActive = activeTooltipIds.has(tooltipId);
  // Show while hovered, or while locked and this tooltip is still registered
  const shouldShowContent =
    !props.disabled &&
    !controller.active &&
    !controller.inspecting &&
    (isMouseActive || (isLocked && isSystemActive));

  useEffect(() => {
    if (props.disabled) setMouseOver(false);
  }, [props.disabled]);

  // Resolve the tooltip's render output directly from the provider so that
  // any change inside the parent's closure (e.g. the current combat stance
  // flipping between rounds in issue #8158) is reflected immediately while
  // the tooltip stays mounted under the cursor. The previous implementation
  // cached the first provider result in a useState updated only on
  // visibility / disabled transitions, so tooltips went stale until the
  // user hovered out and back in.
  const data = shouldShowContent ? props.provider() : undefined;

  // Context value pointing at this depth's slot divs
  const [contextValue, setContextValue] = useState<GameTooltipContextProps>({
    mainContainer: undefined,
    secondaryContainer: undefined,
    auxContainer: undefined,
  });

  // Update context value whenever slot refs become populated
  useLayoutEffect(() => {
    if (!slots) return;
    const main = slots.main.current ?? undefined;
    const aux = showAux ? (slots.aux.current ?? undefined) : undefined;

    if (main !== contextValue.mainContainer || aux !== contextValue.auxContainer) {
      setContextValue({
        mainContainer: main,
        secondaryContainer: aux,
        auxContainer: aux,
      });
    }
  });

  // Register / unregister with the global system based on mouse state
  useEffect(() => {
    if (!isMouseActive) return;
    onTooltipActive(
      tooltipId,
      depth,
      props.placementAnchor?.current ?? ref.current,
      props.placement,
    );
    return () => {
      onTooltipInactive(tooltipId);
    };
  }, [
    isMouseActive,
    tooltipId,
    depth,
    onTooltipActive,
    onTooltipInactive,
    props.placement,
    props.placementAnchor,
  ]);

  // Stable ID for this tooltip's slot - used by aria-describedby on the trigger
  const slotId = useMemo(() => `game-tooltip-${tooltipId}`, [tooltipId]);

  // Detect when the hovered element is no longer under the cursor
  const handleMouseOverCheck = useCallback(() => {
    if (!ref.current?.matches(':hover')) {
      setMouseOver(false);
    }
  }, []);

  useEffect(() => {
    if (!mouseOver) return;
    window.addEventListener('mousemove', handleMouseOverCheck);
    return () => window.removeEventListener('mousemove', handleMouseOverCheck);
  }, [mouseOver, handleMouseOverCheck]);

  const inspection = controller.inspections.find((entry) => entry.id === tooltipId);
  if (!React.isValidElement<GameTooltipChildProps>(props.children)) return null;
  const child = props.children;
  const trigger = React.cloneElement(child, {
    ref,
    'aria-describedby': accessibilityMode ? slotId : undefined,
    onMouseEnter: (e: React.MouseEvent<HTMLElement>) => {
      child.props.onMouseEnter?.(e);
      if (!props.disabled) setMouseOver(true);
    },
    onMouseLeave: (e: React.MouseEvent<HTMLElement>) => {
      child.props.onMouseLeave?.(e);
      setMouseOver(false);
    },
    onFocus: (event: React.FocusEvent<HTMLElement>) => {
      child.props.onFocus?.(event);
      controller.focusTooltip(tooltipId);
      if (accessibilityMode && !props.disabled) setMouseOver(true);
    },
    onClickCapture: (event: React.MouseEvent<HTMLElement>) => {
      if (controller.inspecting && ownerId) {
        event.preventDefault();
        event.stopPropagation();
        controller.inspectTooltip(tooltipId);
      } else child.props.onClickCapture?.(event);
    },
    onBlur: () => setMouseOver(false),
  });

  return (
    <>
      {inspection && (
        <KeyStateContext.Provider value={{ keyDown: { Control: inspection.compare, Alt: true } }}>
          <GameTooltipContext.Provider value={inspection}>
            <ControllerInspectionOwnerContext.Provider value={tooltipId}>
              <div hidden>{props.provider()}</div>
            </ControllerInspectionOwnerContext.Provider>
          </GameTooltipContext.Provider>
        </KeyStateContext.Provider>
      )}
      {wrapIcon ? (
        <span ref={iconWrapper} style={{ display: 'inline-flex', verticalAlign: 'middle' }}>
          {trigger}
        </span>
      ) : (
        trigger
      )}

      {/* Visual render driver: GameTooltipBox children portal from here into the
          global slot divs. Only mounted on hover/focus so sighted users incur no
          cost when the tooltip is dormant. */}
      {data !== undefined && shouldShowContent && (
        <Box
          sx={{
            position: 'fixed',
            visibility: 'hidden',
            zIndex: -1,
            pointerEvents: 'none',
          }}
        >
          <TooltipDepthContext.Provider value={depth + 1}>
            <GameTooltipContext.Provider value={contextValue}>{data}</GameTooltipContext.Provider>
          </TooltipDepthContext.Provider>
        </Box>
      )}
      {/* Screen-reader copy: always mounted in accessibility mode, renders the
          same content inline (no Portal, no Paper) so the trigger's
          aria-describedby={slotId} resolves immediately at focus time. Clipped
          sr-only pattern keeps it off-screen but readable by AT. */}
      {srData !== undefined && (
        <Box
          id={slotId}
          role="tooltip"
          sx={{
            position: 'absolute',
            width: '1px',
            height: '1px',
            padding: 0,
            margin: '-1px',
            overflow: 'hidden',
            clip: 'rect(0, 0, 0, 0)',
            whiteSpace: 'nowrap',
            border: 0,
          }}
        >
          <TooltipDepthContext.Provider value={depth + 1}>
            <GameTooltipContext.Provider value={INLINE_TOOLTIP_CONTEXT}>
              {srData}
            </GameTooltipContext.Provider>
          </TooltipDepthContext.Provider>
        </Box>
      )}
    </>
  );
};

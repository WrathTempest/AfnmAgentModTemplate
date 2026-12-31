import {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PropsWithChildren,
  type ReactElement,
} from 'react';
import {
  AccountCircle,
  AutoStories,
  CalendarMonth,
  ChevronRight,
  DataSaverOffOutlined,
  KeyboardReturn,
  LocalLibrary,
  MapOutlined,
  Public,
  SettingsOutlined,
  SportsEsportsOutlined,
} from '@mui/icons-material';
import { GlobalStyles } from '@mui/material';
import { ControllerContext, ControllerSettingsContext } from './ControllerContext';
import { ControllerInspection } from './ControllerInspection';
import { ControllerTextEntry } from './ControllerTextEntry';
import { ControllerHint } from './ControllerGlyph';
import { createControllerFocusMutationFilter } from './controllerFocusMutation';
import {
  controllerActivate,
  controllerCanActivate,
  controllerCanRetainFocus,
  controllerChangeTab,
  controllerCloseTarget,
  controllerElementKey,
  controllerElementLabel,
  controllerFavouriteTarget,
  controllerInViewport,
  controllerNextFocus,
  controllerPositionTarget,
  controllerPrimaryTarget,
  controllerRendered,
  controllerScope,
  controllerScrollParent,
  controllerFallbackScroller,
  controllerTabGroup,
  controllerTargets,
  setControllerInputValue,
} from './controllerDom';
import {
  createControllerInputState,
  isDuplicateControllerKey,
  recordControllerAction,
  sampleControllerInput,
} from './controllerInput';
import type {
  ControllerAction,
  ControllerAnalogInput,
  ControllerDirection,
  ControllerElementActions,
  ControllerFamily,
  ControllerTooltipSource,
  ControllerInspectionTarget,
} from './controllerTypes';
import { KeybindingContext } from '../hooks/keybinding/KeybindingContext';
import { GameDialog } from '../game/GameDialog';
import { GameButton } from '../mui/GameButton';
import { t, tr } from '../../util/translation';
import { createPortal } from 'react-dom';
import { ControlsComponent } from '../game/ControlsComponent';
import { controllerButtonFocusStyles } from './controllerButtonFocusStyles';
import '../../types/controller';
import './controller.css';

interface FocusState {
  label: string;
  move: string;
  scroll: string;
  activate: boolean;
  confirmLabel: string;
  submit: string;
  inspect: boolean;
  inspectLabel: string;
  compare: boolean;
  alternate: string;
  favourite: string;
  earlier: string;
  later: string;
  back: boolean;
  backLabel: string;
  menu: boolean;
}
interface TextEditor {
  target: HTMLInputElement | HTMLTextAreaElement;
  fallback: boolean;
}
interface ControllerShortcut {
  key: string;
  label: string;
  icon: ReactElement;
  run: () => void;
}
const SHORTCUTS = [
  { key: 'i', label: 'Spatial Ring', icon: <DataSaverOffOutlined /> },
  { key: 'c', label: 'Character', icon: <AccountCircle /> },
  { key: 's', label: tr('Techniques', undefined, 'techniques'), icon: <LocalLibrary /> },
  { key: 'q', label: 'Journal', icon: <AutoStories /> },
  { key: 'm', label: 'Calendar', icon: <CalendarMonth /> },
  { key: 't', label: 'World Map', icon: <MapOutlined /> },
  { key: 'w', label: 'Soul World', icon: <Public /> },
];
const EMPTY_FOCUS: FocusState = {
  label: '',
  move: '',
  scroll: '',
  activate: false,
  confirmLabel: '',
  submit: '',
  inspect: false,
  inspectLabel: '',
  compare: false,
  alternate: '',
  favourite: '',
  earlier: '',
  later: '',
  back: false,
  backLabel: '',
  menu: false,
};

export function ControllerProvider({ children }: PropsWithChildren) {
  const keybindings = useContext(KeybindingContext);
  const keybindingsRef = useRef(keybindings);
  keybindingsRef.current = keybindings;
  const [active, setActive] = useState(false);
  const activeRef = useRef(active);
  activeRef.current = active;
  const [family, setFamily] = useState<ControllerFamily>('xbox');
  const [focusState, setFocusState] = useState(EMPTY_FOCUS);
  const focused = useRef<HTMLElement | null>(null);
  const focusDirty = useRef(true);
  const pendingTrigger = useRef<HTMLElement | null>(null);
  const focusedKey = useRef<string | null>(null);
  const focusedRegion = useRef<HTMLElement | null>(null);
  const sources = useRef(new Map<string, ControllerTooltipSource>());
  const actions = useRef(new Map<HTMLElement, () => ControllerElementActions>());
  const [stack, setStack] = useState<ControllerTooltipSource[]>([]);
  const [inspectionTargets, setInspectionTargets] = useState<ControllerInspectionTarget[]>([]);
  const setInspectionTarget = useCallback((target: ControllerInspectionTarget) => {
    setInspectionTargets((previous) => [
      ...previous.filter((entry) => entry.id !== target.id),
      target,
    ]);
  }, []);
  const stackRef = useRef(stack);
  stackRef.current = stack;
  useEffect(() => {
    setInspectionTargets((previous) => {
      const retained = previous.filter((target) => stack.some((source) => source.id === target.id));
      return retained.length === previous.length ? previous : retained;
    });
  }, [stack]);
  const [compare, setCompare] = useState(false);
  const [column, setColumn] = useState<'primary' | 'related'>('primary');
  const columnRef = useRef(column);
  columnRef.current = column;
  const lastScope = useRef<HTMLElement | null>(null);
  const movedBeforeScopeReconcile = useRef<HTMLElement | null>(null);
  const lastScreen = useRef('');
  const awaitingDefault = useRef(true);
  const scrollCache = useRef<{
    scope: HTMLElement;
    focus: HTMLElement | null;
    target: HTMLElement | undefined;
  } | null>(null);
  const returns = useRef(new WeakMap<HTMLElement, HTMLElement>());
  const returnRegions = useRef(new WeakMap<HTMLElement, HTMLElement | null>());
  const [editor, setEditor] = useState<TextEditor | null>(null);
  const externalEditor = useRef(false);
  const [menu, setMenu] = useState(false);
  const [shortcuts, setShortcuts] = useState<ControllerShortcut[]>([]);
  const [controls, setControls] = useState(false);
  const [options, setOptions] = useState(false);
  const closeOptions = useCallback(() => setOptions(false), []);
  const settingsContext = useMemo(
    () => ({ open: options, close: closeOptions }),
    [options, closeOptions],
  );
  const lastCommand = useRef(new Map<string, { source: string; time: number }>());
  const ignoreControllerUntilNeutral = useRef(false);

  const sourceFor = useCallback((element: HTMLElement | null) => {
    if (!element) return;
    const owner = stackRef.current.at(-1)?.id;
    const own = sources.current.get(element.dataset.controllerInspect ?? '');
    if (own && own.ownerId === owner) return own;
    const direct = [...sources.current.values()].find(
      (source) =>
        source.ownerId === owner &&
        !source.element.closest('[data-controller-ignore]') &&
        (!element.matches('[data-controller-item]') ||
          source.element
            .closest('[data-controller-item-tooltip]')
            ?.closest('[data-controller-item]') === element) &&
        (source.element === element ||
          element.contains(source.element) ||
          source.element.contains(element)),
    );
    if (direct || !element.hasAttribute('data-controller-beam-cell')) return direct;
    const bounds = element.getBoundingClientRect();
    return [...sources.current.values()].find((source) => {
      if (source.ownerId !== owner || !controllerRendered(source.element)) return false;
      const other = source.element.getBoundingClientRect();
      return (
        Math.abs(bounds.x + bounds.width / 2 - other.x - other.width / 2) < 4 &&
        Math.abs(bounds.y + bounds.height / 2 - other.y - other.height / 2) < 4
      );
    });
  }, []);
  const actionsFor = useCallback((element: HTMLElement | null) => {
    let local: ControllerElementActions | undefined;
    for (
      let target: HTMLElement | null = element ?? controllerScope();
      target;
      target = target.parentElement
    ) {
      const getActions = actions.current.get(target);
      if (!local && getActions) local = getActions();
      if (target.hasAttribute('data-controller-screen-actions')) {
        const screenActions = getActions?.();
        // Nested controls keep their own placement/inspection actions while
        // inheriting the screen shortcuts. Modal controls stay independent.
        return {
          ...local,
          alternate: local?.alternate ?? screenActions?.alternate,
          leftTrigger: local?.leftTrigger ?? screenActions?.leftTrigger,
          rightTrigger: local?.rightTrigger ?? screenActions?.rightTrigger,
        };
      }
      if (target.matches('.MuiModal-root,[data-controller-modal],dialog[open]')) break;
    }
    return local;
  }, []);
  const markFocus = useCallback(
    (element: HTMLElement, scope = controllerScope()) => {
      if (focused.current !== element) focused.current?.removeAttribute('data-controller-focus');
      focused.current = element;
      focusedKey.current = controllerElementKey(element);
      focusedRegion.current = element.closest<HTMLElement>('[data-controller-region]');
      if (
        activeRef.current &&
        !element.matches(
          '[data-controller-scope],#controller-inspection,.controller-inspection-column',
        )
      ) {
        if (!element.hasAttribute('data-controller-focus')) {
          const style = getComputedStyle(element);
          const radius = Number.parseFloat(style.borderTopLeftRadius) || 0;
          const size = Math.min(element.offsetWidth, element.offsetHeight);
          element.dataset.controllerFocusShape =
            size > 0 &&
            (style.borderTopLeftRadius.endsWith('%') ? radius >= 50 : radius >= size / 2)
              ? 'round'
              : 'rect';
          element.dataset.controllerFocusStatic = String(style.position === 'static');
        }
        // Reassigning the same attribute can invalidate focus selectors again
        // across the combat UI. Hint updates do not change which control is focused.
        if (element.dataset.controllerFocus !== 'true') element.dataset.controllerFocus = 'true';
      } else element.removeAttribute('data-controller-focus');
      const source = sourceFor(element),
        custom = actionsFor(element),
        primary = controllerPrimaryTarget(element);
      const next: FocusState = {
        label: source?.label() || controllerElementLabel(element),
        move: custom?.moveLabel ?? '',
        scroll: custom?.scrollLabel ?? (controllerScrollParent(element, scope) ? t('Scroll') : ''),
        favourite:
          element.closest<HTMLElement>('[data-controller-favourite-label]')?.dataset
            .controllerFavouriteLabel ?? '',
        activate: Boolean(custom?.confirm || controllerCanActivate(element)),
        confirmLabel: custom?.confirm?.label ?? element.dataset.controllerConfirmLabel ?? '',
        submit: custom?.submit?.label ?? '',
        inspect: Boolean(custom?.inspect || (custom?.inspect !== false && source)),
        inspectLabel: custom?.inspect ? custom.inspect.label : '',
        compare: Boolean(source?.comparison()),
        alternate:
          custom?.alternate?.label ??
          (primary?.matches(':disabled,[aria-disabled="true"]')
            ? undefined
            : primary?.closest<HTMLElement>('[data-controller-context-label]')?.dataset
                .controllerContextLabel) ??
          '',
        earlier: custom?.leftTrigger?.label ?? '',
        later: custom?.rightTrigger?.label ?? '',
        back: Boolean(
          custom?.back ||
          (scope.dataset.controllerBackBlocked !== 'true' &&
            (stackRef.current.length ||
              controllerCloseTarget(scope) ||
              scope !== document.body ||
              keybindingsRef.current.hasControllerAction?.('Escape'))),
        ),
        backLabel: custom?.back?.label ?? '',
        menu: true,
      };
      setFocusState((previous) =>
        previous.label === next.label &&
        previous.move === next.move &&
        previous.scroll === next.scroll &&
        previous.activate === next.activate &&
        previous.confirmLabel === next.confirmLabel &&
        previous.submit === next.submit &&
        previous.inspect === next.inspect &&
        previous.inspectLabel === next.inspectLabel &&
        previous.compare === next.compare &&
        previous.alternate === next.alternate &&
        previous.favourite === next.favourite &&
        previous.earlier === next.earlier &&
        previous.later === next.later &&
        previous.back === next.back &&
        previous.backLabel === next.backLabel &&
        previous.menu === next.menu
          ? previous
          : next,
      );
    },
    [sourceFor, actionsFor],
  );
  const focusElement = useCallback(
    (element: HTMLElement, scope = controllerScope()) => {
      if (element.tabIndex < 0 && !element.hasAttribute('tabindex')) element.tabIndex = -1;
      element.focus({ preventScroll: true });
      markFocus(element, scope);
      // Only scroll intentional scroll containers. Native scrollIntoView also
      // scrolls overflow-hidden ancestors when combat controls animate in.
      const scroller = controllerScrollParent(element, scope);
      if (scroller) {
        const bounds = element.getBoundingClientRect(),
          viewport = scroller.getBoundingClientRect();
        const padding = Number.parseFloat(getComputedStyle(scroller).scrollPaddingTop) || 0;
        if (bounds.top < viewport.top + padding)
          scroller.scrollTop -= viewport.top + padding - bounds.top;
        else if (bounds.bottom > viewport.bottom)
          scroller.scrollTop += bounds.bottom - viewport.bottom;
        if (bounds.left < viewport.left) scroller.scrollLeft -= viewport.left - bounds.left;
        else if (bounds.right > viewport.right)
          scroller.scrollLeft += bounds.right - viewport.right;
      }
    },
    [markFocus],
  );
  const ensureFocus = useCallback(
    (scope = controllerScope()) => {
      const current = focused.current;
      // Combat numbers, buff updates and map motion mutate the DOM frequently.
      // Validate the current control before measuring every unrelated target.
      if (
        current &&
        !awaitingDefault.current &&
        scope === lastScope.current &&
        scope.contains(current) &&
        controllerElementKey(current) === focusedKey.current &&
        controllerCanRetainFocus(current, scope) &&
        controllerInViewport(current, scope)
      ) {
        markFocus(current, scope);
        return current;
      }
      if (scope.dataset.controllerFocusInitial === 'none') {
        if (current?.matches('[data-controller-event-choice][data-controller-focus="true"]')) {
          markFocus(current, scope);
          return current;
        }
        if (current === scope) markFocus(scope, scope);
        else focusElement(scope, scope);
        return scope;
      }
      const targets = controllerTargets(scope);
      const defaultTarget = targets.find(
        (element) =>
          element.dataset.controllerDefault === 'true' &&
          !element.matches(':disabled,[aria-disabled="true"]') &&
          controllerInViewport(element, scope),
      );
      if (awaitingDefault.current && defaultTarget) {
        awaitingDefault.current = false;
        focusElement(defaultTarget, scope);
        return defaultTarget;
      }
      if (
        current &&
        targets.includes(current) &&
        controllerElementKey(current) === focusedKey.current &&
        controllerInViewport(current, scope)
      ) {
        markFocus(current, scope);
        return current;
      }
      const visible = targets.filter((element) => controllerInViewport(element, scope));
      const identityChanged =
        !current?.isConnected || controllerElementKey(current) !== focusedKey.current;
      const slot = current?.dataset.controllerSlot;
      const target =
        (focusedKey.current
          ? targets.find(
              (element) =>
                controllerElementKey(element) === focusedKey.current &&
                element.closest('[data-controller-region]') === focusedRegion.current &&
                (identityChanged || controllerInViewport(element, scope)),
            )
          : undefined) ??
        (slot
          ? targets.find(
              (element) =>
                element.dataset.controllerSlot === slot &&
                element.closest('[data-controller-region]') === focusedRegion.current &&
                (identityChanged || controllerInViewport(element, scope)),
            )
          : undefined) ??
        (identityChanged
          ? controllerPositionTarget(current, focusedRegion.current, targets)
          : undefined) ??
        visible.find(
          (element) =>
            element.dataset.controllerDefault === 'true' &&
            !element.matches(':disabled,[aria-disabled="true"]'),
        ) ??
        visible.find((element) => element.closest('[data-controller-grid]')) ??
        visible.find(
          (element) =>
            element.closest('[data-controller-screen]') &&
            controllerCanActivate(element) &&
            !element.hasAttribute('data-controller-close'),
        ) ??
        visible.find((element) => element.closest('[data-controller-screen]')) ??
        visible.find(controllerCanActivate) ??
        visible[0] ??
        targets[0];
      if (target) focusElement(target, scope);
      else if (scope.hasAttribute('data-controller-scope')) {
        markFocus(scope, scope);
        return scope;
      } else {
        current?.removeAttribute('data-controller-focus');
        focused.current = null;
        focusedKey.current = null;
        focusedRegion.current = null;
        setFocusState(EMPTY_FOCUS);
      }
      return target;
    },
    [focusElement, markFocus],
  );
  const registerTooltip = useCallback((source: ControllerTooltipSource) => {
    sources.current.set(source.id, source);
    return () => {
      if (sources.current.get(source.id) === source) sources.current.delete(source.id);
    };
  }, []);
  const registerActions = useCallback(
    (element: HTMLElement, getActions: () => ControllerElementActions) => {
      actions.current.set(element, getActions);
      return () => {
        if (actions.current.get(element) === getActions) actions.current.delete(element);
      };
    },
    [],
  );
  const focusTooltip = useCallback(
    (id: string) => {
      const source = sources.current.get(id);
      if (
        activeRef.current &&
        source &&
        !source.element.closest('[data-controller-ignore]') &&
        controllerScope().contains(source.element)
      )
        markFocus(source.element);
    },
    [markFocus],
  );
  const inspectTooltip = useCallback((id: string) => {
    const source = sources.current.get(id);
    if (!source || stackRef.current.some((entry) => entry.id === id)) return;
    pendingTrigger.current = activeRef.current
      ? (focused.current ?? source.element)
      : source.element;
    setCompare(false);
    setColumn('primary');
    setStack((previous) => [...previous, source]);
  }, []);
  const closeEditor = useCallback(() => {
    const target = editor?.target;
    setEditor(null);
    externalEditor.current = false;
    if (target)
      requestAnimationFrame(() => {
        if (controllerRendered(target)) focusElement(target);
      });
  }, [editor, focusElement]);
  const openTextEditor = useCallback(
    async (target: HTMLInputElement | HTMLTextAreaElement, showFallback = true) => {
      if (
        externalEditor.current ||
        target.readOnly ||
        target.disabled ||
        target.closest('[data-controller-text-entry]')
      )
        return;
      setEditor({ target, fallback: false });
      externalEditor.current = true;
      let handled = false;
      try {
        // The floating Steam keyboard sends normal typing events to this field.
        // Keep it focused and give Steam its window-relative pixel bounds.
        target.focus({ preventScroll: true });
        const bounds = target.getBoundingClientRect();
        const scale = window.devicePixelRatio;
        const result = await window.controllerAPI?.editText({
          multiline: target instanceof HTMLTextAreaElement,
          numeric: target instanceof HTMLInputElement && target.type === 'number',
          x: Math.round(bounds.x * scale),
          y: Math.round(bounds.y * scale),
          width: Math.max(1, Math.round(bounds.width * scale)),
          height: Math.max(1, Math.round(bounds.height * scale)),
        });
        if (result?.available) {
          handled = true;
        }
      } catch {
        /* Non-Steam builds use the same in-game keyboard. */
      }
      if (handled) {
        setEditor(null);
        // Steam can blur the field while its keyboard is open. Restoring focus
        // must stay guarded or focusin immediately opens a second keyboard.
        if (target.isConnected) focusElement(target);
      } else if (showFallback) setEditor({ target, fallback: true });
      else setEditor(null);
      externalEditor.current = false;
    },
    [focusElement, markFocus],
  );
  useEffect(() => {
    const onTextFocus = (event: FocusEvent) => {
      const element = event.target;
      if (
        window.controllerAPI &&
        (element instanceof HTMLTextAreaElement ||
          (element instanceof HTMLInputElement &&
            !['checkbox', 'radio', 'range', 'button', 'submit', 'file', 'color'].includes(
              element.type,
            )))
      )
        void openTextEditor(element, false);
    };
    document.addEventListener('focusin', onTextFocus);
    return () => document.removeEventListener('focusin', onTextFocus);
  }, [openTextEditor]);
  const back = useCallback(() => {
    const closing = stackRef.current.at(-1);
    if (closing) {
      setStack((previous) => previous.slice(0, -1));
      setCompare(false);
      if (stackRef.current.length === 1)
        requestAnimationFrame(() => {
          const restore =
            returns.current.get(lastScope.current ?? closing.element) ?? closing.element;
          if (controllerRendered(restore)) focusElement(restore);
        });
      return;
    }
    const scope = controllerScope();
    const custom = actionsFor(focused.current);
    if (custom?.back) {
      custom.back.run();
      return;
    }
    if (scope.dataset.controllerBackBlocked === 'true') return;
    const close = controllerCloseTarget(scope);
    if (close) {
      close.click();
      return;
    }
    if (scope.dataset.controllerBackAction === 'semantic') {
      keybindingsRef.current.invokeControllerAction?.('Escape');
      return;
    }
    if (scope.matches('.MuiPopover-root,.MuiMenu-root')) {
      scope.querySelector<HTMLElement>('.MuiBackdrop-root')?.click();
      return;
    }
    if (scope.matches('.MuiDialog-root')) {
      const container = scope.querySelector<HTMLElement>('.MuiDialog-container');
      if (container) {
        container.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
        container.click();
        return;
      }
    }
    if (scope.matches('.MuiAutocomplete-popper')) {
      const trigger = returns.current.get(scope);
      trigger?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      return;
    }
    keybindingsRef.current.invokeControllerAction?.('Escape');
  }, [actionsFor, focusElement]);
  const move = useCallback(
    (direction: ControllerDirection) => {
      const scope = controllerScope();
      const current = ensureFocus(scope);
      awaitingDefault.current = false;
      if (!current) {
        if (stackRef.current.length) {
          if (direction === 'left' || direction === 'right')
            setColumn(direction === 'right' ? 'related' : 'primary');
          else
            scope
              .querySelector<HTMLElement>(`[data-controller-column="${columnRef.current}"]`)
              ?.scrollBy({ top: direction === 'up' ? -80 : 80 });
        }
        return;
      }
      const destination = actionsFor(current)?.move?.(direction);
      if (destination instanceof HTMLElement) {
        focusElement(destination);
        return;
      }
      if (destination) return;
      if (
        (direction === 'left' || direction === 'right') &&
        current instanceof HTMLInputElement &&
        (current.type === 'range' || current.type === 'number')
      ) {
        const value = Number(current.value) || 0,
          step = Number(current.step) || 1;
        const min = current.min === '' ? -Infinity : Number(current.min),
          max = current.max === '' ? Infinity : Number(current.max);
        setControllerInputValue(
          current,
          String(Math.max(min, Math.min(max, value + (direction === 'right' ? step : -step)))),
        );
        return;
      }
      const targets = controllerTargets(scope);
      const nextTarget = controllerNextFocus(current, targets, direction);
      if (nextTarget !== current && lastScope.current !== scope)
        movedBeforeScopeReconcile.current = scope;
      focusElement(nextTarget);
    },
    [ensureFocus, actionsFor, focusElement],
  );
  const perform = useCallback(
    (action: ControllerAction) => {
      if (action === 'performanceCapture') {
        keybindingsRef.current.invokeControllerAction?.('performanceCapture', false);
        return;
      }
      if (action === 'back') {
        back();
        return;
      }
      const current = ensureFocus(),
        scope = controllerScope();
      awaitingDefault.current = false;
      if (action === 'previous' || action === 'next') {
        if (stackRef.current.length) {
          setColumn(action === 'next' ? 'related' : 'primary');
          return;
        }
        const group = controllerTabGroup(scope, current ?? null);
        if (group) controllerChangeTab(group, action === 'next' ? 1 : -1);
        return;
      }
      if (action === 'menu' || action === 'shortcuts') {
        if (scope.querySelector('#controller-shortcuts')) {
          setMenu(false);
          return;
        }
        const availableShortcuts = window.hasRedux
          ? SHORTCUTS.flatMap(({ key, label, icon }) => {
              const action = keybindingsRef.current.getControllerAction?.(key, false);
              return action
                ? [{ key, label: action.label ?? t(label), icon, run: action.run }]
                : [];
            })
          : [];
        setShortcuts(
          window.hasRedux
            ? [
                ...availableShortcuts,
                {
                  key: 'settings',
                  label: t('Settings'),
                  icon: <SettingsOutlined />,
                  run: () => setOptions(true),
                },
              ]
            : [],
        );
        if (scope.id !== 'controller-shortcuts') pendingTrigger.current = current ?? null;
        setMenu((previous) => !previous);
        return;
      }
      const source = sourceFor(current ?? null),
        custom = actionsFor(current ?? null);
      if (action === 'submit') {
        if (!stackRef.current.length && custom?.submit) {
          pendingTrigger.current = current ?? null;
          custom.submit.run();
        }
        return;
      }
      if (action === 'inspect') {
        if (custom?.inspect === false) return;
        if (custom?.inspect) {
          custom.inspect.run();
          return;
        }
        if (source) inspectTooltip(source.id);
        return;
      }
      if (action === 'favourite') {
        const target = controllerFavouriteTarget(current ?? null);
        if (!stackRef.current.length && target) controllerActivate(target);
        return;
      }
      if (action === 'alternate') {
        if (custom?.alternate) {
          pendingTrigger.current = current ?? null;
          custom.alternate.run();
          return;
        }
        const contextTarget =
          current &&
          controllerPrimaryTarget(current)?.closest<HTMLElement>('[data-controller-context-label]');
        if (contextTarget && !contextTarget.matches(':disabled,[aria-disabled="true"]')) {
          const bounds = contextTarget.getBoundingClientRect();
          contextTarget.dispatchEvent(
            new MouseEvent('contextmenu', {
              bubbles: true,
              cancelable: true,
              clientX: bounds.x + bounds.width / 2,
              clientY: bounds.y + bounds.height / 2,
            }),
          );
          return;
        }
        const target = stackRef.current.at(-1) ?? source;
        if (target?.comparison(true)) {
          if (!stackRef.current.length) inspectTooltip(target.id);
          setCompare((previous) => !previous);
        }
        return;
      }
      if (action === 'leftTrigger' || action === 'rightTrigger') {
        if (stackRef.current.length) return;
        if (custom?.[action]) custom[action].run();
        else {
          const group = controllerTabGroup(scope, current ?? null, 'triggers');
          if (group) controllerChangeTab(group, action === 'rightTrigger' ? 1 : -1);
        }
        return;
      }
      if (action !== 'confirm') return;
      pendingTrigger.current = current ?? null;
      if (stackRef.current.length) {
        if (source?.ownerId) inspectTooltip(source.id);
        return;
      }
      if (custom?.confirm) {
        custom.confirm.run();
        return;
      }
      if (
        current instanceof HTMLTextAreaElement ||
        (current instanceof HTMLInputElement &&
          !['checkbox', 'radio', 'range', 'button', 'submit', 'file', 'color'].includes(
            current.type,
          ))
      ) {
        void openTextEditor(current);
        return;
      }
      if (current?.getAttribute('role') === 'combobox') {
        current.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
        return;
      }
      if (current) controllerActivate(current);
      else keybindingsRef.current.invokeControllerAction?.('Enter');
    },
    [back, ensureFocus, sourceFor, actionsFor, inspectTooltip, openTextEditor],
  );
  const scroll = useCallback((x: number, y: number, elapsed: number) => {
    const scope = controllerScope();
    const column = stackRef.current.length
      ? scope.querySelector<HTMLElement>(`[data-controller-column="${columnRef.current}"]`)
      : undefined;
    if (
      scrollCache.current?.scope !== scope ||
      scrollCache.current?.focus !== focused.current ||
      !scrollCache.current.target?.isConnected
    ) {
      scrollCache.current = {
        scope,
        focus: focused.current,
        target: controllerFallbackScroller(scope),
      };
    }
    const target =
      column ??
      (focused.current ? controllerScrollParent(focused.current, scope) : undefined) ??
      scope.querySelector<HTMLElement>('[data-controller-grid]') ??
      scrollCache.current.target;
    target?.scrollBy({ left: x * elapsed * 0.5, top: y * elapsed * 0.5 });
  }, []);
  const analog = useCallback(
    (input: ControllerAnalogInput) => {
      if (stackRef.current.length) return false;
      const current = focused.current;
      // Reconciliation validates scope and visibility after DOM changes, scroll
      // and resize. Between those events a held stick can reuse that validation
      // without forcing layout on every frame (including on non-map screens).
      const target =
        !focusDirty.current &&
        current?.isConnected &&
        current.hasAttribute('data-controller-focus') &&
        controllerElementKey(current) === focusedKey.current
          ? current
          : ensureFocus();
      return actionsFor(target ?? null)?.analog?.(input) ?? false;
    },
    [actionsFor, ensureFocus],
  );
  const handlers = useRef({ move, perform, scroll, analog });
  handlers.current = { move, perform, scroll, analog };

  useEffect(() => {
    let frame = 0,
      previousTime = 0,
      suspended = !document.hasFocus();
    const state = createControllerInputState();
    const pressedKeys = new Set<string>();
    const dispatch = (key: string, source: string, run: () => void) => {
      const time = performance.now(),
        previous = lastCommand.current.get(key);
      if (previous && previous.source !== source && time - previous.time < 180) return;
      lastCommand.current.set(key, { source, time });
      recordControllerAction(key);
      run();
    };
    const activate = () => {
      if (!activeRef.current) {
        activeRef.current = true;
        setActive(true);
      }
    };
    const poll = (time: number) => {
      frame = requestAnimationFrame(poll);
      const elapsed = previousTime ? Math.min(time - previousTime, 40) : 16;
      previousTime = time;
      if (suspended) return;
      let pads: (Gamepad | null)[];
      try {
        pads = Array.from(navigator.getGamepads());
      } catch {
        return;
      }
      const buttonPressed = pads.some(
        (pad) =>
          pad?.connected &&
          pad.buttons.some(
            (button, index) => button.pressed && !state.buttons.get(pad.index)?.[index],
          ),
      );
      const input = sampleControllerInput(
        state,
        pads,
        time,
        undefined,
        // Resolving an unfocused action scans and measures every DOM scope.
        // Only the rising edge of the submit button needs that information.
        !stackRef.current.length &&
          pads.some(
            (pad) =>
              pad?.connected && pad.buttons[11]?.pressed && !state.buttons.get(pad.index)?.[11],
          ) &&
          Boolean(actionsFor(focused.current)?.submit),
      );
      if (!input.active) ignoreControllerUntilNeutral.current = false;
      if (ignoreControllerUntilNeutral.current) return;
      if (
        input.active &&
        !window.dispatchEvent(
          new CustomEvent('controllerinput', { cancelable: true, detail: { buttonPressed } }),
        )
      ) {
        if (buttonPressed) ignoreControllerUntilNeutral.current = true;
        return;
      }
      if (!input.active || externalEditor.current) return;
      activate();
      setFamily((previous) => (previous === input.family ? previous : input.family));
      const analogHandled =
        input.moveX || input.moveY || input.scrollX || input.scrollY
          ? handlers.current.analog({ ...input, elapsed })
          : false;
      if (analogHandled) {
        // Steam Input may mirror held stick movement as arrow keys. Mark it
        // every frame so those keys cannot start a competing keyboard pan.
        if (input.moveX) recordControllerAction(input.moveX > 0 ? 'ArrowRight' : 'ArrowLeft');
        if (input.moveY) recordControllerAction(input.moveY > 0 ? 'ArrowDown' : 'ArrowUp');
      }
      if (input.action) {
        const action = input.action;
        const key = action === 'confirm' ? 'Enter' : action === 'back' ? 'Escape' : action;
        dispatch(key, 'gamepad', () => handlers.current.perform(action));
      }
      if (input.direction && !analogHandled) {
        const direction = input.direction;
        dispatch(`Arrow${direction[0].toUpperCase()}${direction.slice(1)}`, 'gamepad', () =>
          handlers.current.move(direction),
        );
      }
      if (!analogHandled && (input.scrollX || input.scrollY))
        handlers.current.scroll(input.scrollX, input.scrollY, elapsed);
    };
    const deactivateController = (ignoreHeldInput: boolean) => {
      if (ignoreHeldInput) {
        // Steam Deck touchpad motion can arrive alongside an active gamepad axis.
        // Keep the mouse visible until that held controller input is released.
        ignoreControllerUntilNeutral.current = true;
      }
      activeRef.current = false;
      setActive(false);
      focused.current?.removeAttribute('data-controller-focus');
    };
    const onPointer = () => deactivateController(true);
    const onBlur = () => {
      suspended = true;
      state.buttons.clear();
      state.held = false;
      state.repeatAt = 0;
      pressedKeys.clear();
    };
    const onFocus = () => {
      suspended = false;
    };
    const onKey = (event: KeyboardEvent) => {
      const typing =
        event.target instanceof HTMLInputElement ||
        event.target instanceof HTMLTextAreaElement ||
        (event.target instanceof HTMLElement && event.target.isContentEditable);
      // Steam Input can mirror a gamepad press as a keyboard event. Consume that
      // duplicate without switching modes. Actual keyboard use hides controller focus.
      if (
        activeRef.current &&
        !typing &&
        !externalEditor.current &&
        isDuplicateControllerKey(event.key)
      ) {
        event.preventDefault();
        event.stopImmediatePropagation();
        pressedKeys.add(event.code || event.key);
        return;
      }
      const directions: Record<string, ControllerDirection> = {
        ArrowUp: 'up',
        ArrowDown: 'down',
        ArrowLeft: 'left',
        ArrowRight: 'right',
      };
      // Inspection has its own modal scope, even after switching input modes.
      if (
        stackRef.current.length &&
        (event.key === 'Escape' || event.key === 'Enter' || directions[event.key])
      ) {
        deactivateController(false);
        event.preventDefault();
        event.stopImmediatePropagation();
        pressedKeys.add(event.code || event.key);
        if (!event.repeat) {
          if (directions[event.key]) handlers.current.move(directions[event.key]);
          else handlers.current.perform(event.key === 'Escape' ? 'back' : 'confirm');
        }
        return;
      }
      if (activeRef.current) deactivateController(false);
    };
    const onKeyUp = (event: KeyboardEvent) => {
      if (pressedKeys.delete(event.code || event.key)) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    };
    window.addEventListener('pointermove', onPointer);
    window.addEventListener('pointerdown', onPointer);
    window.addEventListener('blur', onBlur);
    window.addEventListener('focus', onFocus);
    window.addEventListener('keydown', onKey, true);
    window.addEventListener('keyup', onKeyUp, true);
    frame = requestAnimationFrame(poll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('pointerdown', onPointer);
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('focus', onFocus);
      window.removeEventListener('keydown', onKey, true);
      window.removeEventListener('keyup', onKeyUp, true);
    };
  }, []);

  useEffect(() => {
    document.documentElement.dataset.controllerActive = String(active);
    return () => {
      delete document.documentElement.dataset.controllerActive;
    };
  }, [active]);
  useEffect(() => {
    // Reorderable entries own the triggers while focused. Only show the category
    // glyphs when those buttons will actually switch categories.
    document.documentElement.dataset.controllerTriggerActions = String(
      Boolean(focusState.earlier || focusState.later),
    );
    return () => {
      delete document.documentElement.dataset.controllerTriggerActions;
    };
  }, [focusState.earlier, focusState.later]);
  useEffect(() => {
    if (!active) return;
    let frame = 0;
    const reconcile = () => {
      frame = 0;
      focusDirty.current = false;
      const orphan = stackRef.current.findIndex((source) => !source.element.isConnected);
      if (orphan >= 0) {
        setStack((previous) => previous.slice(0, orphan));
        return;
      }
      // Scope discovery measures every modal and scope boundary. Reuse this
      // result throughout the reconciliation instead of forcing layout again
      // after focus attributes and hint content have been updated.
      const scope = controllerScope();
      const screen =
        document.querySelector<HTMLElement>('[data-controller-screen]')?.dataset.controllerScreen ??
        '';
      if (screen !== lastScreen.current) {
        lastScreen.current = screen;
        awaitingDefault.current = true;
        movedBeforeScopeReconcile.current = null;
        focused.current?.removeAttribute('data-controller-focus');
        focused.current = null;
        focusedKey.current = null;
      }
      if (scope !== lastScope.current) {
        awaitingDefault.current = true;
        const previous = lastScope.current;
        const trigger = pendingTrigger.current ?? focused.current;
        if (trigger && previous?.contains(trigger)) {
          returns.current.set(scope, trigger);
          returnRegions.current.set(scope, trigger.closest('[data-controller-region]'));
        }
        pendingTrigger.current = null;
        const preserveMovedFocus = movedBeforeScopeReconcile.current === scope;
        movedBeforeScopeReconcile.current = null;
        const focusedTarget = focused.current;
        if (
          preserveMovedFocus &&
          focusedTarget &&
          scope.contains(focusedTarget) &&
          controllerRendered(focusedTarget) &&
          controllerTargets(scope).includes(focusedTarget)
        ) {
          lastScope.current = scope;
          awaitingDefault.current = false;
          focusElement(focusedTarget, scope);
          return;
        }
        const saved = previous ? returns.current.get(previous) : undefined;
        const restore =
          saved &&
          (scope.contains(saved) && controllerRendered(saved)
            ? saved
            : controllerPositionTarget(
                saved,
                (previous && returnRegions.current.get(previous)) ?? null,
                controllerTargets(scope),
              ));
        lastScope.current = scope;
        if (restore && scope.contains(restore) && controllerRendered(restore)) {
          awaitingDefault.current = false;
          focusElement(restore, scope);
          return;
        }
        if (scope.dataset.controllerFocusInitial === 'none') {
          awaitingDefault.current = false;
          focusElement(scope, scope);
          return;
        }
        const targets = controllerTargets(scope);
        const target =
          targets.find(
            (element) =>
              element.dataset.controllerDefault === 'true' &&
              !element.matches(':disabled,[aria-disabled="true"]'),
          ) ??
          targets.find(
            (element) =>
              element.closest('[data-controller-grid]') && controllerInViewport(element, scope),
          ) ??
          targets.find(
            (element) => element.matches('.virtuoso-item') && controllerInViewport(element, scope),
          ) ??
          targets.find(
            (element) =>
              controllerCanActivate(element) && !element.hasAttribute('data-controller-close'),
          ) ??
          targets.find((element) => !element.hasAttribute('data-controller-close'));
        if (target && scope !== document.body) {
          if (target.dataset.controllerDefault === 'true') awaitingDefault.current = false;
          focusElement(target, scope);
          return;
        }
      }
      ensureFocus(scope);
    };
    const schedule = () => {
      focusDirty.current = true;
      if (!frame) frame = requestAnimationFrame(reconcile);
    };
    const focusMutation = createControllerFocusMutationFilter();
    const observer = new MutationObserver((mutations) => {
      const changed = focusMutation(mutations, focused.current, awaitingDefault.current);
      if (stackRef.current.length || changed) schedule();
    });
    observer.observe(document.body, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: [
        'style',
        'class',
        'open',
        'data-controller-scope',
        'data-controller-focus-selector',
        'data-controller-focus-initial',
        'data-controller-ignore',
        'data-controller-modal',
        'data-controller-tutorial-target',
        'hidden',
        'inert',
        'aria-hidden',
        'aria-label',
        'disabled',
        'aria-disabled',
        'data-controller-key',
        'data-controller-favourite-label',
        'data-controller-screen',
      ],
    });
    const onFocus = (event: FocusEvent) => {
      const element = event.target;
      if (element instanceof HTMLElement && controllerTargets(controllerScope()).includes(element))
        markFocus(element);
    };
    document.addEventListener('focusin', onFocus);
    document.addEventListener('controlleractionschange', schedule);
    document.addEventListener('scroll', schedule, true);
    window.addEventListener('resize', schedule);
    schedule();
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      document.removeEventListener('focusin', onFocus);
      document.removeEventListener('controlleractionschange', schedule);
      document.removeEventListener('scroll', schedule, true);
      window.removeEventListener('resize', schedule);
    };
  }, [active, ensureFocus, focusElement, markFocus]);

  const value = useMemo(
    () => ({
      active,
      inspecting: Boolean(stack.length),
      family,
      inspections: inspectionTargets.filter((target) =>
        stack.some((source) => source.id === target.id),
      ),
      setInspectionTarget,
      registerTooltip,
      focusTooltip,
      inspectTooltip,
      registerActions,
    }),
    [
      active,
      stack,
      family,
      registerTooltip,
      focusTooltip,
      inspectTooltip,
      registerActions,
      inspectionTargets,
      setInspectionTarget,
    ],
  );
  const inspected = stack.at(-1);
  return (
    <ControllerContext.Provider value={value}>
      <GlobalStyles styles={controllerButtonFocusStyles} />
      <ControllerSettingsContext.Provider value={settingsContext}>
        {children}
      </ControllerSettingsContext.Provider>
      {active &&
        !inspected &&
        createPortal(
          <div className="controller-global-chrome">
            <div
              className="controller-hints controller-global-hints"
              aria-label={t('Controller actions')}
            >
              {focusState.move && <ControllerHint button="move">{focusState.move}</ControllerHint>}
              {focusState.scroll && (
                <ControllerHint button="scroll">{focusState.scroll}</ControllerHint>
              )}
              {focusState.activate && (
                <ControllerHint button="confirm">
                  {focusState.confirmLabel ||
                    (focused.current instanceof HTMLInputElement &&
                    !['checkbox', 'radio', 'range'].includes(focused.current.type)
                      ? t('Edit')
                      : t('Select'))}
                </ControllerHint>
              )}
              {focusState.inspect && (
                <ControllerHint button="inspect">
                  {focusState.inspectLabel || t('Inspect')}
                </ControllerHint>
              )}
              {focusState.favourite && (
                <ControllerHint button="favourite">{focusState.favourite}</ControllerHint>
              )}
              {(focusState.alternate || focusState.compare) && (
                <ControllerHint button="alternate">
                  {focusState.alternate || t('Compare')}
                </ControllerHint>
              )}
              {focusState.submit && (
                <ControllerHint button="submit">{focusState.submit}</ControllerHint>
              )}
              {focusState.earlier && (
                <ControllerHint button="leftTrigger">{focusState.earlier}</ControllerHint>
              )}
              {focusState.later && (
                <ControllerHint button="rightTrigger">{focusState.later}</ControllerHint>
              )}
              {focusState.back && (
                <ControllerHint button="back">{focusState.backLabel || t('Back')}</ControllerHint>
              )}
              {focusState.menu && <ControllerHint button="menu">{t('Menu')}</ControllerHint>}
            </div>
          </div>,
          document.querySelector<HTMLDialogElement>('dialog[open]') ?? document.body,
        )}
      {stack.map((source, index) => (
        <ControllerInspection
          key={source.id}
          source={source}
          visible={index === stack.length - 1}
          compare={index === stack.length - 1 && compare}
          nested={index > 0}
          canInspect={focusState.inspect && sourceFor(focused.current)?.ownerId === source.id}
          column={column}
          onColumn={setColumn}
          onBack={back}
        />
      ))}
      {editor?.fallback && (
        <ControllerTextEntry
          label={
            editor.target.getAttribute('aria-label') ||
            editor.target.labels?.[0]?.textContent ||
            t('Enter text')
          }
          value={editor.target.value}
          multiline={editor.target instanceof HTMLTextAreaElement}
          password={editor.target instanceof HTMLInputElement && editor.target.type === 'password'}
          numeric={editor.target instanceof HTMLInputElement && editor.target.type === 'number'}
          maxLength={editor.target.maxLength > 0 ? editor.target.maxLength : 256}
          onClose={closeEditor}
          onSubmit={(text) => {
            if (editor.target.isConnected) setControllerInputValue(editor.target, text);
            closeEditor();
          }}
        />
      )}
      {menu && (
        <GameDialog
          id="controller-shortcuts"
          title={t('Menu')}
          width="sm"
          height={`min(78vh, ${Math.max(224, Math.ceil(shortcuts.length / 2) * 86 + 132)}px)`}
          showBackdrop
          onClose={() => setMenu(false)}
        >
          <div className="controller-shortcuts-layout">
            <div className="controller-shortcuts-grid">
              {shortcuts.map(({ key, label, icon, run }) => (
                <GameButton
                  key={key}
                  className="controller-shortcut"
                  sx={{ fontSize: '100%' }}
                  onClick={() => {
                    setMenu(false);
                    requestAnimationFrame(run);
                  }}
                >
                  <span className="controller-shortcut-icon" aria-hidden="true">
                    {icon}
                  </span>
                  <span className="controller-shortcut-label">{label}</span>
                  <ChevronRight className="controller-shortcut-arrow" />
                </GameButton>
              ))}
            </div>
            <div className="controller-shortcuts-footer">
              <GameButton
                className="controller-shortcut-secondary"
                sx={{ fontSize: '90%' }}
                onClick={() => {
                  setMenu(false);
                  setControls(true);
                }}
              >
                <SportsEsportsOutlined />
                {t('Controls')}
              </GameButton>
              <GameButton
                className="controller-shortcut-secondary"
                sx={{ fontSize: '90%' }}
                onClick={() => setMenu(false)}
              >
                <KeyboardReturn />
                {t('Return')}
              </GameButton>
            </div>
          </div>
        </GameDialog>
      )}
      {controls && (
        <GameDialog
          id="controller-controls"
          title={t('Controls')}
          width="lg"
          onClose={() => setControls(false)}
        >
          <ControlsComponent />
        </GameDialog>
      )}
    </ControllerContext.Provider>
  );
}

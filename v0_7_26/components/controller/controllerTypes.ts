import type { ReactNode } from 'react';

export type ControllerDirection = 'up' | 'down' | 'left' | 'right';
export type ControllerFamily = 'xbox' | 'playstation' | 'nintendo';
export type ControllerAction =
  | 'confirm'
  | 'submit'
  | 'back'
  | 'alternate'
  | 'inspect'
  | 'favourite'
  | 'performanceCapture'
  | 'previous'
  | 'next'
  | 'menu'
  | 'shortcuts'
  | 'leftTrigger'
  | 'rightTrigger';

export interface ControllerTooltipSource {
  id: string;
  element: HTMLElement;
  ownerId: string | undefined;
  content: () => ReactNode;
  /** Resolve content-derived metadata only for an explicit inspection action. */
  label: (resolve?: boolean) => string;
  comparison: (resolve?: boolean) => boolean;
}

export interface ControllerAnalogInput {
  moveX: number;
  moveY: number;
  scrollX: number;
  scrollY: number;
  elapsed: number;
}

export interface ControllerElementActions {
  moveLabel?: string;
  scrollLabel?: string;
  confirm?: { label: string; run: () => void };
  submit?: { label: string; run: () => void };
  alternate?: { label: string; run: () => void };
  inspect?: { label: string; run: () => void } | false;
  back?: { label: string; run: () => void };
  leftTrigger?: { label: string; run: () => void };
  rightTrigger?: { label: string; run: () => void };
  /** Return a destination, true when handled, or false to use spatial navigation. */
  move?: (direction: ControllerDirection) => boolean | HTMLElement;
  analog?: (input: ControllerAnalogInput) => boolean;
}

export interface ControllerContextValue {
  active: boolean;
  inspecting: boolean;
  family: ControllerFamily;
  inspections: readonly ControllerInspectionTarget[];
  setInspectionTarget: (target: ControllerInspectionTarget) => void;
  registerTooltip: (source: ControllerTooltipSource) => () => void;
  focusTooltip: (id: string) => void;
  inspectTooltip: (id: string) => void;
  registerActions: (element: HTMLElement, actions: () => ControllerElementActions) => () => void;
}

export interface ControllerInspectionTarget {
  id: string;
  mainContainer: HTMLElement | undefined;
  secondaryContainer: HTMLElement | undefined;
  auxContainer: HTMLElement | undefined;
  compare: boolean;
}

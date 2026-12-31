import React from 'react';

export interface TooltipSlotRefs {
  main: React.RefObject<HTMLDivElement | null>;
  aux: React.RefObject<HTMLDivElement | null>;
}

export interface TooltipSystemContextProps {
  getSlotRefs: (depth: number) => TooltipSlotRefs | null;
  isLocked: boolean;
  activeTooltipIds: ReadonlySet<string>;
  onTooltipActive: (
    id: string,
    depth: number,
    anchorEl?: HTMLElement,
    placement?: 'avoid',
  ) => void;
  onTooltipInactive: (id: string) => void;
}

export const TooltipSystemContext = React.createContext<TooltipSystemContextProps>({
  getSlotRefs: () => null,
  isLocked: false,
  activeTooltipIds: new Set<string>(),
  onTooltipActive: () => {},
  onTooltipInactive: () => {},
});

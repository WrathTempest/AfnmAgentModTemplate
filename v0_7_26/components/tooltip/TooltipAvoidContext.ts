import React from 'react';

export interface TooltipAvoidContextProps {
  registered: Set<React.MutableRefObject<HTMLElement | undefined>>;
}

export const TooltipAvoidContext = React.createContext<TooltipAvoidContextProps>(
  {} as TooltipAvoidContextProps,
);

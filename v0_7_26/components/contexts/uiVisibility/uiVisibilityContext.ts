import React from 'react';

export interface UIVisibilityContextProps {
  hideUI: boolean;
  setHideUI: (hide: boolean) => void;
  toggleHideUI: () => void;
}

export const UIVisibilityContext = React.createContext<UIVisibilityContextProps>({
  hideUI: false,
  setHideUI: () => {},
  toggleHideUI: () => {},
});

import React from 'react';

export type VfxQuality = 'off' | 'low' | 'medium' | 'high';

export interface VfxContextProps {
  quality: VfxQuality;
  setQuality: (quality: VfxQuality) => void;

  accessibilityMode: boolean;
  setAccessibilityMode: (enable: boolean) => void;
}

export const VfxContext = React.createContext<VfxContextProps>({
  quality: 'high',
  setQuality: () => {},
  accessibilityMode: false,
  setAccessibilityMode: () => {},
});

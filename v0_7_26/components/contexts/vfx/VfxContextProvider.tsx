import { PropsWithChildren, useEffect, useMemo } from 'react';
import { useStickyState } from '../../hooks/useStickyState';
import { VfxContext, VfxContextProps, VfxQuality } from './vfxContext';
import { setWebGLEnabled } from './webglGate';
import { warmSharedGLPrograms } from './warmSharedGLPrograms';

export const VfxContextProvider: React.FC<PropsWithChildren> = (props) => {
  const [quality, setQuality] = useStickyState<VfxQuality>('high', 'vfxQuality');
  const [accessibilityMode, setAccessibilityMode] = useStickyState<boolean>(
    false,
    'accessibilityMode',
  );

  // Keep the global WebGL gate in sync so minimal mode disables WebGL app-wide.
  // Set during render (before children mount) so the very first canvas effect
  // already sees the correct flag.
  setWebGLEnabled(quality !== 'off');

  useEffect(() => {
    if (
      quality === 'off' ||
      accessibilityMode ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      return;
    const controller = new AbortController();
    void warmSharedGLPrograms(controller.signal).catch((error: unknown) => {
      console.warn('Could not prepare common shader effects', error);
    });
    return () => controller.abort();
  }, [quality, accessibilityMode]);

  const contextValue: VfxContextProps = useMemo(
    () => ({
      quality,
      setQuality,
      accessibilityMode,
      setAccessibilityMode,
    }),
    [quality, setQuality, accessibilityMode, setAccessibilityMode],
  );

  return <VfxContext.Provider value={contextValue}>{props.children}</VfxContext.Provider>;
};

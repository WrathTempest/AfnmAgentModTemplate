import { PropsWithChildren, useState, useEffect } from 'react';
import { modUIRefreshRegistry } from '../../mod/modUIRefreshRegistry';
import { useTranslation } from '../contexts/translation/useTranslation';

/**
 * Wrapper component that forces a full re-render of its children when UI refresh is triggered.
 * Place this in the component tree at the point where you want re-renders to occur.
 * Components above this wrapper will NOT re-render on refresh.
 *
 * Triggers on TWO conditions:
 * 1. When modUIRefreshRegistry version changes (mod calls to triggerUIReset)
 * 2. When useTranslation().translationVersion changes (translations finish loading)
 */
export const UIRefreshWrapper: React.FC<PropsWithChildren> = ({ children }) => {
  const { translationVersion } = useTranslation();
  const [modVersion, setModVersion] = useState(modUIRefreshRegistry.getVersion());

  // Subscribe to modUIRefreshRegistry to detect mod-triggered refreshes
  useEffect(() => {
    const unsubscribe = modUIRefreshRegistry.subscribe(() => {
      setModVersion(modUIRefreshRegistry.getVersion());
    });
    return unsubscribe;
  }, []);

  // Combine both versions - either one changing triggers a refresh
  const version = translationVersion + modVersion;

  // The key forces React to unmount/remount children when version changes,
  // ensuring all components pick up the new content.
  // Using display:contents so this wrapper doesn't affect layout.
  return (
    <div key={version} style={{ display: 'contents' }}>
      {children}
    </div>
  );
};
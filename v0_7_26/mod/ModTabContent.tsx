import React from 'react';
import { RegisteredModTab } from './modTabRegistry';
import { useModReduxAPI } from './useModReduxAPI';

interface ModTabContentProps {
  tab: RegisteredModTab;
}

/**
 * Renders the body of a single mod-registered tab, wiring it up to a fresh
 * `useModReduxAPI` instance so the mod component receives the same API surface
 * as a mod screen registered with `addScreen`.
 */
export const ModTabContent: React.FC<ModTabContentProps> = ({ tab }) => {
  const Component = tab.component;
  const api = useModReduxAPI(`tab:${tab.source}`);
  return <Component screenAPI={api} />;
};

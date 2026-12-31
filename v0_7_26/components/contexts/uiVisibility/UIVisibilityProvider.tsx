import { PropsWithChildren, useCallback, useContext, useMemo, useState } from 'react';
import { UIVisibilityContext, UIVisibilityContextProps } from './uiVisibilityContext';
import { useKeybinding } from '../../hooks/keybinding/useKeybinding';
import { usePlaySfx } from '../../audio/usePlaySfx';
import { IsDebugContext } from '../isDebug/IsDebugContext';

export const UIVisibilityProvider: React.FC<PropsWithChildren> = (props) => {
  const { isDebug } = useContext(IsDebugContext);

  const [hideUI, setHideUI] = useState<boolean>(false);
  const playSfx = usePlaySfx();

  const toggleHideUI = useCallback(() => {
    setHideUI((prev) => !prev);
    playSfx('ChangeTab');
  }, [playSfx]);

  const contextValue: UIVisibilityContextProps = useMemo(
    () => ({
      hideUI: hideUI && isDebug,
      setHideUI,
      toggleHideUI,
    }),
    [hideUI, toggleHideUI, isDebug],
  );

  useKeybinding(-1, {
    h: toggleHideUI,
  });

  return (
    <UIVisibilityContext.Provider value={contextValue}>
      {props.children}
    </UIVisibilityContext.Provider>
  );
};

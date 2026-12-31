import { useContext, useEffect } from 'react';
import { ControllerSettingsContext } from './ControllerContext';
import { GameDialog } from '../game/GameDialog';
import { SettingsComponent } from '../game/SettingsComponent';
import PlayerComponent from '../game/PlayerComponent';
import { t } from '../../util/translation';

// Render inside the active save's providers so saving and exiting use that save.
export function ControllerSettingsDialog() {
  const { open, close } = useContext(ControllerSettingsContext);

  useEffect(() => close, [close]);

  if (!open) return null;

  return (
    <GameDialog
      id="controller-settings"
      title={t('Settings')}
      width="lg"
      height="80vh"
      removePad
      onClose={close}
    >
      <SettingsComponent playerComponent={PlayerComponent} />
    </GameDialog>
  );
}

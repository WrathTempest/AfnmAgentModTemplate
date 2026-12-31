import type { RootState } from '../../../store';

export const getBackupFolderName = (state: RootState): string => {
  const forename = state.player.player.forename;
  const surname = state.player.player.surname;
  let saveName = forename + '_' + (surname ? surname + '_' : '') + state.newGame.createdAt;
  saveName = saveName.replace(/[/\\?%*:|"<>]/g, '-');

  return saveName;
};

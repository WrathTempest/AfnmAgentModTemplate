import { createContext } from 'react';

export interface SaveErrorContextProps {
  reportSaveError: (error: Error) => void;
  clearSaveError: () => void;
}

export const SaveErrorContext = createContext<SaveErrorContextProps>({
  reportSaveError: () => {},
  clearSaveError: () => {},
});

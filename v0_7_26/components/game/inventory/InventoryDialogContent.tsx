import { Box } from '@mui/material';
import { useSyncExternalStore } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { equipmentRow } from '../../../data/tutorial/tutorialIds';
import {
  modInventoryOverrideRegistry,
  type RegisteredInventoryOverride,
} from '../../../mod/modInventoryOverrideRegistry';
import { useModReduxAPI } from '../../../mod/useModReduxAPI';
import type { ModInventoryContext } from '../../../types/mod';
import TutorialWrapper from '../../tutorial/TutorialWrapper';
import { InventoryActionHost } from './InventoryActionHost';
import { InventoryComponent } from './InventoryComponent';

function ModInventoryContent({
  override,
  context,
}: {
  override: RegisteredInventoryOverride;
  context: ModInventoryContext;
}) {
  const screenAPI = useModReduxAPI(override.source);
  const Component = override.component;
  return (
    <TutorialWrapper elementId={equipmentRow}>
      <Box sx={{ display: 'flex', flexDirection: 'column', flexGrow: 1, minHeight: 0 }}>
        <Component context={context} screenAPI={screenAPI} />
      </Box>
    </TutorialWrapper>
  );
}

export function InventoryDialogContent({ context }: { context: ModInventoryContext }) {
  const getOverride = () => modInventoryOverrideRegistry.getOverride(context);
  const override = useSyncExternalStore(
    modInventoryOverrideRegistry.subscribe,
    getOverride,
    getOverride,
  );
  return (
    <InventoryActionHost>
      {override ? (
        <ErrorBoundary
          key={override.key}
          fallback={<InventoryComponent />}
          onError={(error) =>
            console.error(`Inventory override from ${override.source} failed in ${context}`, error)
          }
        >
          <ModInventoryContent override={override} context={context} />
        </ErrorBoundary>
      ) : (
        <InventoryComponent />
      )}
    </InventoryActionHost>
  );
}

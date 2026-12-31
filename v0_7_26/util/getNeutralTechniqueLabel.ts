import { t } from './translation';

export const getNeutralTechniqueLabel = (name?: string): string =>
  name === 'Qi' ? t('Qi', undefined, 'qi') : t(name ?? 'None');

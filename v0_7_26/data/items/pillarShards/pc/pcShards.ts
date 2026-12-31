import { pcAbsorbers } from './absorbers/pcAbsorbers';
import { pcChannelling } from './channelling/pcChannelling';
import { pcSources } from './sources/pcSources';

export const pcShards = [...pcAbsorbers, ...pcChannelling, ...pcSources];

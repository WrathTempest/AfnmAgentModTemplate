import { lfAbsorbers } from './absorbers/absorbers';
import { lfChannelling } from './channelling/channelling';
import { lfSources } from './sources/sources';

export const lfShards = [...lfAbsorbers, ...lfChannelling, ...lfSources];

import type { PhysicalStatistic } from '../../types/stat';
import {
  EyesStatIcon,
  MeridiansStatIcon,
  DantianStatIcon,
  MusclesStatIcon,
  InsightStatIcon,
  FleshStatIcon,
} from './PhysicalStatGlyphs';

export const physicalStatToIcon = {
  eyes: EyesStatIcon,
  meridians: MeridiansStatIcon,
  dantian: DantianStatIcon,
  muscles: MusclesStatIcon,
  digestion: InsightStatIcon,
  flesh: FleshStatIcon,
} satisfies Record<PhysicalStatistic, typeof EyesStatIcon>;

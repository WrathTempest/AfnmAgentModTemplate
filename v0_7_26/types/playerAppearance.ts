import type { Sex } from './entity';
import type { EntityImage, ImagePack } from './entityImage';

/** Images and generator context for one selectable player appearance. */
export interface PlayerAppearanceImages extends EntityImage {
  title: string;
  idle: string;
  hit: string;
  support: string;
  defensive: string;
  utility: string;
  offensive: string;
  aggressive: string;
  craftingSupport: string;
  craftingStabilize: string;
  craftingRefine: string;
  craftingFusion: string;
  variants: ImagePack[];
}

/** A stable, ID-addressed base-game player appearance. */
export interface PlayerAppearanceDefinition {
  id: string;
  name: string;
  gender: Sex | 'both';
  images: PlayerAppearanceImages;
}

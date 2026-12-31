export interface SpriteRectangle {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface ActionSpriteSample {
  image: HTMLImageElement | HTMLCanvasElement;
  rect: SpriteRectangle;
}

/** The action choreography uses only this subset of the canvas drawing API. */
export type ActionDrawContext = Pick<
  CanvasRenderingContext2D,
  | 'save'
  | 'restore'
  | 'translate'
  | 'rotate'
  | 'scale'
  | 'drawImage'
  | 'globalAlpha'
  | 'globalCompositeOperation'
  | 'shadowBlur'
  | 'shadowColor'
  | 'beginPath'
  | 'moveTo'
  | 'lineTo'
  | 'stroke'
  | 'strokeStyle'
  | 'lineWidth'
  | 'lineCap'
  | 'lineJoin'
> & {
  filter?: string;
  rect?: CanvasRenderingContext2D['rect'];
  clip?: CanvasRenderingContext2D['clip'];
  getTransform?: () => Pick<DOMMatrix, 'a' | 'b' | 'c' | 'd' | 'e' | 'f'>;
  setTransform?: (a: number, b: number, c: number, d: number, e: number, f: number) => void;
  drawSprite?: (
    first: ActionSpriteSample,
    next: ActionSpriteSample,
    mix: number,
    x: number,
    y: number,
    width: number,
    height: number,
  ) => void;
};

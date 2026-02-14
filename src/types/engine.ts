export interface CachedFrame {
  time: number;
  imageData: ImageBitmap;
  lastAccess: number;
  size: number;
}

export interface RenderOptions {
  width: number;
  height: number;
  backgroundColor?: string;
}

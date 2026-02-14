export interface Asset {
  id: string;
  type: 'video' | 'audio' | 'image';
  name: string;
  url: string;
  duration: number;
  metadata: VideoMetadata;
  file: File;
}

export interface VideoMetadata {
  width?: number;
  height?: number;
  fps?: number;
  codec?: string;
}

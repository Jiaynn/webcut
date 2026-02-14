export interface TimelineState {
  tracks: Track[];
  currentTime: number;
  duration: number;
  zoom: number;
  playbackRate: number;
}

export interface Track {
  id: string;
  type: 'video' | 'audio' | 'text';
  name: string;
  clips: Clip[];
  locked: boolean;
  visible: boolean;
  height: number;
}

export interface Clip {
  id: string;
  trackId: string;
  assetId: string;
  startTime: number;
  duration: number;
  trimStart: number;
  trimEnd: number;
  opacity: number;
  zIndex: number;
}

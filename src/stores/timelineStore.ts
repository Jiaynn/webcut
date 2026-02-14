import { create } from 'zustand';
import { Track, Clip } from '@/types/timeline';
import { generateId } from '@/utils/idGenerator';

interface TimelineStore {
  tracks: Track[];
  currentTime: number;
  duration: number;
  zoom: number;
  playbackRate: number;

  // Actions
  addTrack: (type: Track['type']) => void;
  removeTrack: (trackId: string) => void;
  addClip: (trackId: string, clip: Omit<Clip, 'id' | 'trackId'>) => void;
  updateClip: (clipId: string, updates: Partial<Clip>) => void;
  removeClip: (clipId: string) => void;
  setCurrentTime: (time: number) => void;
  setZoom: (zoom: number) => void;
  setDuration: (duration: number) => void;
}

export const useTimelineStore = create<TimelineStore>((set, get) => ({
  tracks: [],
  currentTime: 0,
  duration: 0,
  zoom: 1,
  playbackRate: 1,

  addTrack: (type) => {
    const newTrack: Track = {
      id: generateId(),
      type,
      name: `${type} Track ${get().tracks.length + 1}`,
      clips: [],
      locked: false,
      visible: true,
      height: 80,
    };
    set((state) => ({ tracks: [...state.tracks, newTrack] }));
  },

  removeTrack: (trackId) => {
    set((state) => ({
      tracks: state.tracks.filter((t) => t.id !== trackId),
    }));
  },

  addClip: (trackId, clipData) => {
    const newClip: Clip = {
      ...clipData,
      id: generateId(),
      trackId,
    };

    set((state) => ({
      tracks: state.tracks.map((track) =>
        track.id === trackId
          ? { ...track, clips: [...track.clips, newClip] }
          : track
      ),
    }));

    // 更新总时长
    const clipEndTime = newClip.startTime + newClip.duration;
    if (clipEndTime > get().duration) {
      set({ duration: clipEndTime });
    }
  },

  updateClip: (clipId, updates) => {
    set((state) => ({
      tracks: state.tracks.map((track) => ({
        ...track,
        clips: track.clips.map((clip) =>
          clip.id === clipId ? { ...clip, ...updates } : clip
        ),
      })),
    }));
  },

  removeClip: (clipId) => {
    set((state) => ({
      tracks: state.tracks.map((track) => ({
        ...track,
        clips: track.clips.filter((c) => c.id !== clipId),
      })),
    }));
  },

  setCurrentTime: (time) => {
    set({ currentTime: Math.max(0, Math.min(time, get().duration)) });
  },

  setZoom: (zoom) => {
    set({ zoom: Math.max(0.1, Math.min(10, zoom)) });
  },

  setDuration: (duration) => {
    set({ duration });
  },
}));

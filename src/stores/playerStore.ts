import { create } from 'zustand';
import { CachedFrame } from '@/types/engine';

interface PlayerStore {
  isPlaying: boolean;
  frameCache: Map<string, CachedFrame>;

  // Actions
  play: () => void;
  pause: () => void;
  togglePlay: () => void;
  seek: (time: number) => void;
  cacheFrame: (key: string, frame: CachedFrame) => void;
  getFrame: (key: string) => CachedFrame | undefined;
  clearCache: () => void;
}

export const usePlayerStore = create<PlayerStore>((set, get) => ({
  isPlaying: false,
  frameCache: new Map(),

  play: () => set({ isPlaying: true }),

  pause: () => set({ isPlaying: false }),

  togglePlay: () => set((state) => ({ isPlaying: !state.isPlaying })),

  seek: (time) => {
    // 这里会触发 timelineStore 的 setCurrentTime
    // 实际实现在组件中协调
  },

  cacheFrame: (key, frame) => {
    set((state) => {
      const newCache = new Map(state.frameCache);
      newCache.set(key, frame);
      return { frameCache: newCache };
    });
  },

  getFrame: (key) => {
    return get().frameCache.get(key);
  },

  clearCache: () => {
    // 清理 ImageBitmap 资源
    get().frameCache.forEach((frame) => {
      frame.imageData.close();
    });
    set({ frameCache: new Map() });
  },
}));

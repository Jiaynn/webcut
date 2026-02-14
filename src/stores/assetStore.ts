import { create } from 'zustand';
import { Asset } from '@/types/asset';
import { AssetLoader } from '@/utils/assetLoader';

interface AssetStore {
  assets: Map<string, Asset>;
  loading: boolean;
  error: string | null;

  // Actions
  addAsset: (file: File) => Promise<Asset>;
  removeAsset: (assetId: string) => void;
  getAsset: (assetId: string) => Asset | undefined;
  clearError: () => void;
}

const assetLoader = new AssetLoader();

export const useAssetStore = create<AssetStore>((set, get) => ({
  assets: new Map(),
  loading: false,
  error: null,

  addAsset: async (file) => {
    set({ loading: true, error: null });

    try {
      const asset = await assetLoader.loadVideo(file);

      set((state) => {
        const newAssets = new Map(state.assets);
        newAssets.set(asset.id, asset);
        return { assets: newAssets, loading: false };
      });

      return asset;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '加载失败';
      set({ loading: false, error: errorMessage });
      throw error;
    }
  },

  removeAsset: (assetId) => {
    const asset = get().assets.get(assetId);
    if (asset) {
      URL.revokeObjectURL(asset.url);
    }

    set((state) => {
      const newAssets = new Map(state.assets);
      newAssets.delete(assetId);
      return { assets: newAssets };
    });
  },

  getAsset: (assetId) => {
    return get().assets.get(assetId);
  },

  clearError: () => {
    set({ error: null });
  },
}));

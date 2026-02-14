import { AssetUploader } from './AssetUploader';
import { AssetItem } from './AssetItem';
import { useAssetStore } from '@/stores/assetStore';

export function AssetPanel() {
  const { assets } = useAssetStore();

  return (
    <div>
      <h3 style={{ padding: '20px', margin: 0 }}>素材库</h3>
      <AssetUploader />

      <div>
        {Array.from(assets.values()).map((asset) => (
          <AssetItem key={asset.id} asset={asset} />
        ))}
      </div>
    </div>
  );
}

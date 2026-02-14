import { Clip } from '@/types/timeline';
import { useTimelineStore } from '@/stores/timelineStore';
import { useAssetStore } from '@/stores/assetStore';
import { timeToPixels } from '@/utils/timeConversion';

interface ClipItemProps {
  clip: Clip;
}

export function ClipItem({ clip }: ClipItemProps) {
  const { zoom } = useTimelineStore();
  const { getAsset } = useAssetStore();

  const asset = getAsset(clip.assetId);
  const left = timeToPixels(clip.startTime, zoom);
  const width = timeToPixels(clip.duration, zoom);

  return (
    <div
      style={{
        position: 'absolute',
        left,
        width,
        height: '60px',
        top: '10px',
        background: '#4a90e2',
        borderRadius: '4px',
        padding: '5px',
        cursor: 'move',
        overflow: 'hidden',
        fontSize: '12px',
      }}
    >
      <div style={{ fontWeight: 'bold' }}>{asset?.name || 'Unknown'}</div>
    </div>
  );
}

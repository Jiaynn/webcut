import { Card, Button } from 'antd';
import { DeleteOutlined } from '@ant-design/icons';
import { Asset } from '@/types/asset';
import { useAssetStore } from '@/stores/assetStore';
import { useTimelineStore } from '@/stores/timelineStore';
import { formatTime } from '@/utils/timeConversion';

interface AssetItemProps {
  asset: Asset;
}

export function AssetItem({ asset }: AssetItemProps) {
  const { removeAsset } = useAssetStore();
  const { tracks, addClip, addTrack } = useTimelineStore();

  const handleDoubleClick = () => {
    // 找到第一个视频轨道,如果没有则创建
    let videoTrack = tracks.find((t) => t.type === 'video');

    if (!videoTrack) {
      addTrack('video');
      // 重新获取轨道列表
      const updatedTracks = useTimelineStore.getState().tracks;
      videoTrack = updatedTracks.find((t) => t.type === 'video');
    }

    if (!videoTrack) {
      return;
    }

    // 添加片段到轨道
    addClip(videoTrack.id, {
      assetId: asset.id,
      startTime: 0,
      duration: asset.duration,
      trimStart: 0,
      trimEnd: asset.duration,
      opacity: 1,
      zIndex: 0,
    });
  };

  return (
    <Card
      size="small"
      style={{ margin: '10px 20px', cursor: 'pointer' }}
      onDoubleClick={handleDoubleClick}
      extra={
        <Button
          type="text"
          size="small"
          icon={<DeleteOutlined />}
          onClick={(e) => {
            e.stopPropagation();
            removeAsset(asset.id);
          }}
        />
      }
    >
      <div>
        <div style={{ fontWeight: 'bold', marginBottom: '5px' }}>
          {asset.name}
        </div>
        <div style={{ fontSize: '12px', color: '#888' }}>
          {formatTime(asset.duration)}
        </div>
        <div style={{ fontSize: '12px', color: '#888' }}>
          {asset.metadata.width} x {asset.metadata.height}
        </div>
      </div>
    </Card>
  );
}

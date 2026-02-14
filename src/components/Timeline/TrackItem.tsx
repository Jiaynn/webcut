import { Track } from '@/types/timeline';
import { ClipItem } from './ClipItem';

interface TrackItemProps {
  track: Track;
}

export function TrackItem({ track }: TrackItemProps) {
  return (
    <div
      style={{
        height: track.height,
        background: '#252525',
        borderBottom: '1px solid #3a3a3a',
        position: 'relative',
        display: 'flex',
      }}
    >
      {/* 轨道标签 */}
      <div
        style={{
          width: '100px',
          padding: '10px',
          borderRight: '1px solid #3a3a3a',
          display: 'flex',
          alignItems: 'center',
          fontSize: '14px',
        }}
      >
        {track.name}
      </div>

      {/* 片段区域 */}
      <div style={{ flex: 1, position: 'relative' }}>
        {track.clips.map((clip) => (
          <ClipItem key={clip.id} clip={clip} />
        ))}
      </div>
    </div>
  );
}

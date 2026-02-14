import { TimelineHeader } from './TimelineHeader';
import { TrackItem } from './TrackItem';
import { Playhead } from './Playhead';
import { useTimelineStore } from '@/stores/timelineStore';

export function Timeline() {
  const { tracks } = useTimelineStore();

  return (
    <div style={{ width: '100%', height: '100%', overflow: 'auto' }}>
      <TimelineHeader />

      <div style={{ position: 'relative' }}>
        <Playhead />

        {tracks.map((track) => (
          <TrackItem key={track.id} track={track} />
        ))}

        {tracks.length === 0 && (
          <div
            style={{
              padding: '40px',
              textAlign: 'center',
              color: '#666',
            }}
          >
            双击素材添加到时间轴
          </div>
        )}
      </div>
    </div>
  );
}

import { useTimelineStore } from '@/stores/timelineStore';
import { formatTime, timeToPixels } from '@/utils/timeConversion';

export function TimelineHeader() {
  const { duration, zoom } = useTimelineStore();

  const markers = [];
  const interval = 1000; // 每秒一个标记

  for (let time = 0; time <= duration; time += interval) {
    markers.push(
      <div
        key={time}
        style={{
          position: 'absolute',
          left: timeToPixels(time, zoom),
          height: '100%',
          borderLeft: '1px solid #444',
          paddingLeft: '5px',
          fontSize: '12px',
          color: '#888',
        }}
      >
        {formatTime(time)}
      </div>
    );
  }

  return (
    <div
      style={{
        height: '40px',
        background: '#2a2a2a',
        position: 'relative',
        borderBottom: '1px solid #3a3a3a',
      }}
    >
      {markers}
    </div>
  );
}

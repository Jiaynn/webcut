import { useTimelineStore } from '@/stores/timelineStore';
import { timeToPixels } from '@/utils/timeConversion';

export function Playhead() {
  const { currentTime, zoom, setCurrentTime, duration } = useTimelineStore();

  const left = timeToPixels(currentTime, zoom);

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();

    const handleMouseMove = (moveEvent: MouseEvent) => {
      const container = (e.target as HTMLElement).parentElement;
      if (!container) return;

      const rect = container.getBoundingClientRect();
      const x = moveEvent.clientX - rect.left;
      const newTime = Math.max(0, Math.min(x / zoom * 10, duration));
      setCurrentTime(newTime);
    };

    const handleMouseUp = () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };

  return (
    <div
      style={{
        position: 'absolute',
        left,
        top: 0,
        width: '2px',
        height: '100%',
        background: '#ff0000',
        zIndex: 100,
        cursor: 'ew-resize',
      }}
      onMouseDown={handleMouseDown}
    >
      <div
        style={{
          width: '12px',
          height: '12px',
          background: '#ff0000',
          borderRadius: '50%',
          position: 'absolute',
          top: '-6px',
          left: '-5px',
        }}
      />
    </div>
  );
}

// 像素转时间(毫秒)
export function pixelsToTime(pixels: number, zoom: number = 1): number {
  return pixels / zoom * 10; // 1px = 10ms at 1x zoom
}

// 时间转像素
export function timeToPixels(time: number, zoom: number = 1): number {
  return (time / 10) * zoom;
}

// 格式化时间显示 (ms -> MM:SS.mmm)
export function formatTime(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  const milliseconds = Math.floor(ms % 1000);

  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}.${String(milliseconds).padStart(3, '0')}`;
}

// 秒转毫秒
export function secondsToMs(seconds: number): number {
  return seconds * 1000;
}

// 毫秒转秒
export function msToSeconds(ms: number): number {
  return ms / 1000;
}

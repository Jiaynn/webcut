import { useRef, useEffect } from 'react';
import { useTimelineStore } from '@/stores/timelineStore';
import { useAssetStore } from '@/stores/assetStore';
import { VideoEngine } from '@/engine/VideoEngine';

export function Canvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<VideoEngine | null>(null);

  const { tracks, currentTime } = useTimelineStore();
  const { assets } = useAssetStore();

  // 初始化引擎
  useEffect(() => {
    if (canvasRef.current && !engineRef.current) {
      engineRef.current = new VideoEngine(canvasRef.current);
    }

    return () => {
      engineRef.current?.dispose();
    };
  }, []);

  // 加载素材
  useEffect(() => {
    if (!engineRef.current) return;

    assets.forEach(async (asset) => {
      try {
        await engineRef.current!.loadAsset(asset);
      } catch (error) {
        console.error('素材加载失败', error);
      }
    });
  }, [assets]);

  // 渲染当前帧
  useEffect(() => {
    if (!engineRef.current) return;

    const allClips = tracks.flatMap((track) => track.clips);
    engineRef.current.renderFrame(currentTime, allClips);
  }, [currentTime, tracks]);

  return (
    <canvas
      ref={canvasRef}
      width={1920}
      height={1080}
      style={{
        maxWidth: '100%',
        maxHeight: '100%',
        objectFit: 'contain',
      }}
    />
  );
}

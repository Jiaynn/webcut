import { Asset } from '@/types/asset';
import { Clip } from '@/types/timeline';
import { LRUCache } from './LRUCache';

export class VideoEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private videoElements: Map<string, HTMLVideoElement>;
  private frameCache: LRUCache<string, ImageBitmap>;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('无法获取 Canvas 2D 上下文');
    }
    this.ctx = ctx;
    this.videoElements = new Map();
    this.frameCache = new LRUCache(50, 500); // 缓存 50 帧,最大 500MB
  }

  async loadAsset(asset: Asset): Promise<void> {
    if (asset.type !== 'video') {
      return;
    }

    // 如果已经加载过,跳过
    if (this.videoElements.has(asset.id)) {
      return;
    }

    // 创建 video 元素
    const video = document.createElement('video');
    video.src = asset.url;
    video.preload = 'auto';
    video.muted = true;

    // 等待视频加载
    await new Promise<void>((resolve, reject) => {
      video.onloadeddata = () => resolve();
      video.onerror = () => reject(new Error(`视频加载失败: ${asset.name}`));
    });

    this.videoElements.set(asset.id, video);
  }

  async renderFrame(time: number, clips: Clip[]): Promise<void> {
    // 清空画布
    this.ctx.fillStyle = '#000000';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // 过滤出当前时间可见的片段
    const visibleClips = clips.filter((clip) => this.isClipVisible(clip, time));

    // 按 zIndex 排序
    visibleClips.sort((a, b) => a.zIndex - b.zIndex);

    // 渲染每个片段
    for (const clip of visibleClips) {
      await this.renderClip(clip, time);
    }
  }

  private async renderClip(clip: Clip, currentTime: number): Promise<void> {
    const video = this.videoElements.get(clip.assetId);
    if (!video) {
      return;
    }

    // 计算片段内的相对时间
    const relativeTime = currentTime - clip.startTime + clip.trimStart;

    // 检查缓存
    const cacheKey = `${clip.assetId}-${relativeTime}`;
    let imageBitmap = this.frameCache.get(cacheKey);

    if (!imageBitmap) {
      // 定位到指定帧
      await this.seekToFrame(video, relativeTime);

      // 创建 ImageBitmap
      try {
        imageBitmap = await createImageBitmap(video);
        this.frameCache.set(cacheKey, imageBitmap);
      } catch (error) {
        console.error('创建 ImageBitmap 失败', error);
        return;
      }
    }

    // 绘制到画布
    this.ctx.globalAlpha = clip.opacity;
    this.ctx.drawImage(
      imageBitmap,
      0,
      0,
      this.canvas.width,
      this.canvas.height
    );
    this.ctx.globalAlpha = 1;
  }

  private seekToFrame(video: HTMLVideoElement, time: number): Promise<void> {
    return new Promise((resolve) => {
      const targetTime = time / 1000; // 转换为秒

      // 如果已经在目标时间,直接返回
      if (Math.abs(video.currentTime - targetTime) < 0.01) {
        resolve();
        return;
      }

      video.currentTime = targetTime;

      // 使用 requestVideoFrameCallback 获得帧级精度
      if ('requestVideoFrameCallback' in video) {
        (video as any).requestVideoFrameCallback(() => resolve());
      } else {
        // 降级方案
        video.onseeked = () => resolve();
      }
    });
  }

  private isClipVisible(clip: Clip, time: number): boolean {
    const clipStart = clip.startTime;
    const clipEnd = clip.startTime + clip.duration;
    return time >= clipStart && time < clipEnd;
  }

  dispose(): void {
    // 清理视频元素
    this.videoElements.forEach((video) => {
      video.src = '';
      video.load();
    });
    this.videoElements.clear();

    // 清理缓存
    this.frameCache.clear();
  }
}

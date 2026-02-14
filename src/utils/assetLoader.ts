import { Asset, VideoMetadata } from '@/types/asset';
import { generateId } from './idGenerator';
import { secondsToMs } from './timeConversion';

export class AssetLoader {
  async loadVideo(file: File): Promise<Asset> {
    // 文件大小检查
    if (file.size > 1024 * 1024 * 1024) {
      throw new Error('文件过大,请选择小于 1GB 的视频');
    }

    // 文件类型检查
    if (!file.type.startsWith('video/')) {
      throw new Error('不支持的文件格式,请上传视频文件');
    }

    // 创建 Blob URL
    const url = URL.createObjectURL(file);

    try {
      // 加载视频元数据
      const metadata = await this.extractMetadata(url);

      return {
        id: generateId(),
        type: 'video',
        name: file.name,
        url,
        duration: metadata.duration,
        metadata,
        file,
      };
    } catch (error) {
      URL.revokeObjectURL(url);
      throw error;
    }
  }

  private extractMetadata(url: string): Promise<VideoMetadata & { duration: number }> {
    return new Promise((resolve, reject) => {
      const video = document.createElement('video');
      video.preload = 'metadata';

      video.onloadedmetadata = () => {
        resolve({
          width: video.videoWidth,
          height: video.videoHeight,
          duration: secondsToMs(video.duration),
          fps: 30, // 默认值
        });
      };

      video.onerror = () => {
        reject(new Error('无法读取视频元数据,文件可能已损坏'));
      };

      video.src = url;
    });
  }
}

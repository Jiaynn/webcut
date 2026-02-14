# WebCut Pro 设计文档

**项目名称**：WebCut Pro - Web 端专业级视频剪辑工具
**设计日期**：2026-02-14
**架构方案**：渐进式架构（方案 1）

---

## 一、项目概述

### 1.1 目标

构建一个具备以下核心能力的视频编辑器原型：

1. **响应式多轨时间轴**：支持多视频轨、音频轨、文字轨的编辑
2. **帧准确预览**：游标滑动时画面延迟 < 200ms
3. **大文件稳定性**：处理 500MB+ 视频不出现 OOM

### 1.2 技术选型

- **前端框架**：React 18 + TypeScript
- **构建工具**：Vite
- **状态管理**：Zustand
- **拖拽交互**：@dnd-kit/core
- **UI 组件**：Ant Design（基础组件）+ 自定义时间轴
- **视频处理**：Video Element + requestVideoFrameCallback
- **部署平台**：Vercel

---

## 二、系统架构

### 2.1 分层架构

```
┌─────────────────────────────────────────┐
│         UI Layer (React 组件)            │
│  Timeline | Preview | Controls | Assets  │
└─────────────────┬───────────────────────┘
                  │
┌─────────────────┴───────────────────────┐
│      State Layer (Zustand Store)        │
│  - timelineStore (轨道/片段/游标)        │
│  - playerStore (播放状态/帧缓存)         │
│  - assetStore (素材管理)                 │
└─────────────────┬───────────────────────┘
                  │
┌─────────────────┴───────────────────────┐
│       Engine Layer (核心引擎)            │
│  - VideoEngine: 视频解码与渲染           │
│  - FrameCache: LRU 帧缓存管理            │
│  - CompositeRenderer: 多层合成           │
└─────────────────┬───────────────────────┘
                  │
┌─────────────────┴───────────────────────┐
│      Browser APIs                        │
│  Video Element | Canvas | RAF            │
└─────────────────────────────────────────┘
```

### 2.2 核心模块

1. **Timeline Module**：多轨时间轴编辑器
2. **Player Module**：帧精确预览播放器
3. **Asset Module**：大文件素材管理
4. **Composite Module**：多层视频合成

---

## 三、数据模型

### 3.1 核心数据结构

```typescript
// 时间轴状态
interface TimelineState {
  tracks: Track[];
  currentTime: number;       // 游标位置（毫秒）
  duration: number;
  zoom: number;
  playbackRate: number;
}

// 轨道定义
interface Track {
  id: string;
  type: 'video' | 'audio' | 'text';
  name: string;
  clips: Clip[];
  locked: boolean;
  visible: boolean;
  height: number;
}

// 片段定义
interface Clip {
  id: string;
  trackId: string;
  assetId: string;
  startTime: number;         // 在时间轴上的起始位置（ms）
  duration: number;
  trimStart: number;         // 素材裁剪起点（ms）
  trimEnd: number;
  opacity: number;           // 0-1
  zIndex: number;
}

// 素材定义
interface Asset {
  id: string;
  type: 'video' | 'audio' | 'image';
  name: string;
  url: string;               // Blob URL
  duration: number;
  metadata: {
    width?: number;
    height?: number;
    fps?: number;
    codec?: string;
  };
  file: File;
}

// 帧缓存项
interface CachedFrame {
  time: number;
  imageData: ImageBitmap;
  lastAccess: number;
  size: number;              // bytes
}
```

### 3.2 Zustand Store

```typescript
// timelineStore
interface TimelineStore {
  tracks: Track[];
  currentTime: number;
  duration: number;
  zoom: number;

  addTrack: (type: Track['type']) => void;
  removeTrack: (trackId: string) => void;
  addClip: (trackId: string, clip: Clip) => void;
  updateClip: (clipId: string, updates: Partial<Clip>) => void;
  removeClip: (clipId: string) => void;
  setCurrentTime: (time: number) => void;
  setZoom: (zoom: number) => void;
}

// playerStore
interface PlayerStore {
  isPlaying: boolean;
  frameCache: Map<string, CachedFrame>;

  play: () => void;
  pause: () => void;
  seek: (time: number) => void;
  clearCache: () => void;
}

// assetStore
interface AssetStore {
  assets: Map<string, Asset>;

  addAsset: (file: File) => Promise<Asset>;
  removeAsset: (assetId: string) => void;
  getAsset: (assetId: string) => Asset | undefined;
}
```

### 3.3 单一事实来源

- **游标位置**：`timelineStore.currentTime` 是唯一真实来源
- **状态同步**：所有组件通过 Zustand 订阅变化
- **渲染触发**：`currentTime` 变化 → Canvas 重新渲染

---

## 四、核心组件设计

### 4.1 Timeline 组件

```typescript
<Timeline>
  <TimelineHeader />           {/* 时间刻度尺 */}
  <TimelinePlayhead />         {/* 游标指示器 */}
  <TrackList>
    {tracks.map(track => (
      <Track key={track.id}>
        <TrackHeader />        {/* 轨道控制 */}
        <TrackContent>
          {track.clips.map(clip => (
            <ClipItem />       {/* 可拖拽片段 */}
          ))}
        </TrackContent>
      </Track>
    ))}
  </TrackList>
</Timeline>
```

**关键功能**：
- 虚拟滚动：只渲染可见区域
- 拖拽交互：@dnd-kit 实现片段拖拽、跨轨移动
- 时间缩放：滚轮缩放时间轴
- 吸附对齐：自动吸附到其他片段边缘

### 4.2 Preview 组件

```typescript
<Preview>
  <canvas ref={canvasRef} />
  <PreviewControls>
    <PlayButton />
    <TimeDisplay />
    <VolumeControl />
  </PreviewControls>
</Preview>
```

**关键功能**：
- Canvas 渲染：根据 `currentTime` 实时渲染
- 响应式尺寸：自动适配容器
- 播放控制：播放/暂停/快进/快退

### 4.3 AssetPanel 组件

```typescript
<AssetPanel>
  <AssetUploader />
  <AssetList>
    {assets.map(asset => (
      <AssetItem draggable onDoubleClick={addToTimeline} />
    ))}
  </AssetList>
</AssetPanel>
```

**关键功能**：
- 文件上传：拖拽上传、点击选择
- 缩略图生成：视频预览缩略图
- 拖拽到时间轴：创建片段

### 4.4 布局结构

```
┌─────────────────────────────────────────┐
│           Header (工具栏)                │
├──────────┬──────────────────────────────┤
│          │                              │
│  Asset   │        Preview               │
│  Panel   │        (Canvas)              │
│          │                              │
│  (素材)  ├──────────────────────────────┤
│          │                              │
│          │        Timeline              │
│          │      (多轨时间轴)             │
│          │                              │
└──────────┴──────────────────────────────┘
```

---

## 五、视频渲染引擎

### 5.1 VideoEngine 类

**核心职责**：
- 加载视频素材
- 渲染指定时间的帧
- 管理帧缓存
- 多层合成

**关键方法**：

```typescript
class VideoEngine {
  // 加载视频素材
  async loadAsset(asset: Asset): Promise<void>

  // 渲染指定时间的帧
  async renderFrame(time: number, clips: Clip[]): Promise<void>

  // 渲染单个片段
  private async renderClip(clip: Clip, currentTime: number): Promise<void>

  // 精确定位到指定帧
  private seekToFrame(video: HTMLVideoElement, time: number): Promise<void>

  // 判断片段是否可见
  private isClipVisible(clip: Clip, time: number): boolean

  // 资源清理
  dispose(): void
}
```

### 5.2 帧精度优化

使用 `requestVideoFrameCallback` API：

```typescript
private seekToFrame(video: HTMLVideoElement, time: number): Promise<void> {
  return new Promise((resolve) => {
    video.currentTime = time / 1000;

    if ('requestVideoFrameCallback' in video) {
      video.requestVideoFrameCallback(() => resolve());
    } else {
      video.onseeked = () => resolve();
    }
  });
}
```

**优势**：
- 帧级精度：误差 < 10ms
- 浏览器原生支持：Chrome 94+
- 降级方案：使用 `onseeked` 事件

### 5.3 LRU 缓存策略

```typescript
class LRUCache<K, V> {
  private capacity: number = 50;           // 缓存 50 帧
  private maxMemory: number = 500 * 1024 * 1024;  // 500MB 限制
  private currentMemory: number = 0;

  get(key: K): V | undefined
  set(key: K, value: V): void
  clear(): void
}
```

**策略**：
- 容量限制：最多缓存 50 帧
- 内存限制：总内存 < 500MB
- 淘汰算法：LRU（最近最少使用）
- 预加载：当前帧渲染后预加载前后 5 帧

---

## 六、拖拽交互实现

### 6.1 dnd-kit 配置

```typescript
<DndContext
  collisionDetection={closestCenter}
  modifiers={[restrictToHorizontalAxis]}
  onDragStart={handleDragStart}
  onDragEnd={handleDragEnd}
>
  <TrackList />
  <DragOverlay>
    {activeClip && <ClipPreview clip={activeClip} />}
  </DragOverlay>
</DndContext>
```

### 6.2 吸附对齐

```typescript
function useSnapToClips(clips: Clip[], snapThreshold = 10) {
  const snapToNearestEdge = (draggedClip: Clip, newTime: number): number => {
    // 检查与其他片段的起点和终点距离
    // 返回吸附后的时间位置
  };

  return { snapToNearestEdge };
}
```

### 6.3 时间轴缩放

```typescript
function useTimelineZoom() {
  const handleWheel = (e: WheelEvent) => {
    if (e.ctrlKey || e.metaKey) {
      // 计算缩放中心点
      // 更新缩放级别
      // 调整滚动位置保持鼠标下的时间不变
    }
  };

  return { zoom, handleWheel };
}
```

---

## 七、错误处理与稳定性

### 7.1 视频加载错误

```typescript
class AssetLoader {
  async loadVideo(file: File): Promise<Asset> {
    // 文件大小检查（< 1GB）
    // 文件类型检查
    // 元数据提取
    // 错误捕获与提示
  }
}
```

### 7.2 内存溢出保护

```typescript
class MemoryMonitor {
  private maxMemoryUsage = 800 * 1024 * 1024;  // 800MB 警戒线

  startMonitoring(onWarning: () => void) {
    // 每 5 秒检查内存使用
    // 超过警戒线时触发回调
  }
}
```

**保护措施**：
- 定期检查内存使用
- 超过警戒线自动清理缓存
- 用户友好的警告提示

### 7.3 渲染失败降级

```typescript
class VideoEngine {
  private renderAttempts = 0;
  private maxAttempts = 3;

  async renderFrame(time: number, clips: Clip[]): Promise<void> {
    try {
      await this.doRenderFrame(time, clips);
    } catch (error) {
      // 重试机制
      // 降级显示错误占位符
    }
  }
}
```

### 7.4 资源清理

```typescript
// 组件卸载时清理
useEffect(() => {
  return () => {
    engineRef.current?.dispose();
    assets.forEach(asset => URL.revokeObjectURL(asset.url));
  };
}, []);
```

### 7.5 全局错误边界

```typescript
class ErrorBoundary extends React.Component {
  // 捕获组件树错误
  // 显示友好的错误页面
  // 提供刷新按钮
}
```

---

## 八、项目结构

```
webcut-pro/
├── src/
│   ├── components/           # React 组件
│   │   ├── Timeline/
│   │   ├── Preview/
│   │   ├── AssetPanel/
│   │   └── Layout/
│   ├── engine/               # 核心引擎
│   │   ├── VideoEngine.ts
│   │   ├── CompositeRenderer.ts
│   │   ├── FrameCache.ts
│   │   └── LRUCache.ts
│   ├── stores/               # Zustand 状态管理
│   │   ├── timelineStore.ts
│   │   ├── playerStore.ts
│   │   └── assetStore.ts
│   ├── hooks/                # 自定义 Hooks
│   ├── utils/                # 工具函数
│   ├── types/                # TypeScript 类型
│   └── App.tsx
├── docs/
│   └── plans/
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## 九、性能指标

### 9.1 目标指标

- **首屏加载**：< 3 秒
- **时间轴拖拽响应**：< 16ms（60fps）
- **预览帧切换延迟**：< 200ms
- **500MB 视频加载**：不出现 OOM
- **内存占用峰值**：< 1GB

### 9.2 优化策略

1. **虚拟滚动**：只渲染可见轨道和片段
2. **LRU 缓存**：智能缓存常用帧
3. **预加载**：预加载相邻帧
4. **内存监控**：实时监控并自动清理
5. **降级策略**：渲染失败时显示占位符

---

## 十、浏览器兼容性

- **Chrome 94+**（推荐，支持 requestVideoFrameCallback）
- **Edge 94+**
- **Safari 15.4+**（部分功能可能受限）
- **Firefox**：不推荐（缺少关键 API）

---

## 十一、部署方案

### 11.1 Vercel 配置

```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "framework": "vite",
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        {
          "key": "Cross-Origin-Embedder-Policy",
          "value": "require-corp"
        },
        {
          "key": "Cross-Origin-Opener-Policy",
          "value": "same-origin"
        }
      ]
    }
  ]
}
```

### 11.2 开发流程

1. **本地开发**：`npm run dev`
2. **构建**：`npm run build`
3. **预览**：`npm run preview`
4. **部署**：推送到 GitHub，Vercel 自动部署

---

## 十二、未来扩展

### 12.1 WebCodecs 升级路径

当需要更高帧精度时，可升级到 WebCodecs：

```typescript
class WebCodecsEngine extends VideoEngine {
  private decoder: VideoDecoder;

  async renderFrame(time: number, clips: Clip[]): Promise<void> {
    // 使用 WebCodecs 解码
    // 帧级精确控制
  }
}
```

### 12.2 其他扩展方向

- **音频波形显示**：可视化音频轨道
- **关键帧动画**：支持位置、缩放、旋转动画
- **滤镜效果**：WebGL 实现实时滤镜
- **导出功能**：使用 MediaRecorder API 导出视频
- **协作编辑**：WebSocket 实现多人协作

---

## 十三、总结

本设计采用渐进式架构，优先使用成熟技术（Video Element）快速验证核心功能，同时预留 WebCodecs 升级接口。架构分层清晰，状态管理统一，错误处理完善，能够满足原型阶段的所有核心需求。

**核心优势**：
- ✅ 技术栈务实，开发效率高
- ✅ 架构可扩展，支持平滑升级
- ✅ 性能目标明确，优化策略清晰
- ✅ 错误处理完善，用户体验友好

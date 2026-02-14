# WebCut Pro

一个基于 Web 的专业级视频编辑器原型,支持多轨时间轴、帧精确预览和大文件处理。

## 功能特性

- ✅ 多轨时间轴编辑
- ✅ 帧精确预览(< 200ms 延迟)
- ✅ 大文件支持(500MB+)
- ✅ LRU 缓存优化
- ✅ 拖拽式素材管理
- ✅ 实时视频渲染

## 技术栈

- **前端框架**: React 18 + TypeScript
- **构建工具**: Vite
- **状态管理**: Zustand
- **UI 组件**: Ant Design
- **视频处理**: Video Element + Canvas API

## 快速开始

### 安装依赖

```bash
npm install
```

### 开发模式

```bash
npm run dev
```

访问 http://localhost:3000

### 构建生产版本

```bash
npm run build
```

### 预览生产版本

```bash
npm run preview
```

## 使用说明

1. **上传视频**: 在左侧素材面板点击或拖拽上传视频文件
2. **添加到时间轴**: 双击素材将其添加到时间轴
3. **预览**: 拖动时间轴上的红色播放头查看不同时刻的画面
4. **播放**: 点击顶部工具栏的播放按钮

## 架构设计

```
src/
├── types/          # TypeScript 类型定义
├── utils/          # 工具函数
├── stores/         # Zustand 状态管理
├── engine/         # 视频渲染引擎
├── components/     # React 组件
│   ├── Layout/     # 布局组件
│   ├── Preview/    # 预览组件
│   ├── AssetPanel/ # 素材面板
│   └── Timeline/   # 时间轴组件
└── styles/         # 全局样式
```

## 性能优化

- **LRU 缓存**: 缓存最近使用的视频帧,减少重复解码
- **内存管理**: 自动清理超出限制的缓存,防止 OOM
- **帧精确渲染**: 使用 requestVideoFrameCallback API 实现帧级精度

## 浏览器兼容性

- Chrome 94+
- Edge 94+
- Safari 15.4+
- Firefox 98+

## 后续优化方向

- [ ] 实现拖拽功能(使用 @dnd-kit)
- [ ] 添加时间轴缩放
- [ ] 实现片段裁剪
- [ ] 升级到 WebCodecs API
- [ ] 添加音频支持
- [ ] 实现导出功能

## License

MIT

import { ReactNode } from 'react';
import { Header } from './Header';

interface MainLayoutProps {
  assetPanel: ReactNode;
  preview: ReactNode;
  timeline: ReactNode;
}

export function MainLayout({ assetPanel, preview, timeline }: MainLayoutProps) {
  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Header />

      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        {/* 左侧素材面板 */}
        <div style={{
          width: '300px',
          background: '#252525',
          borderRight: '1px solid #3a3a3a',
          overflow: 'auto',
        }}>
          {assetPanel}
        </div>

        {/* 右侧主区域 */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          {/* 预览区域 */}
          <div style={{
            height: '50%',
            background: '#1a1a1a',
            borderBottom: '1px solid #3a3a3a',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            {preview}
          </div>

          {/* 时间轴区域 */}
          <div style={{
            height: '50%',
            background: '#202020',
            overflow: 'auto',
          }}>
            {timeline}
          </div>
        </div>
      </div>
    </div>
  );
}

import { Button, Space } from 'antd';
import { PlayCircleOutlined, PauseCircleOutlined } from '@ant-design/icons';
import { usePlayerStore } from '@/stores/playerStore';

export function Header() {
  const { isPlaying, togglePlay } = usePlayerStore();

  return (
    <header style={{
      height: '60px',
      background: '#2a2a2a',
      borderBottom: '1px solid #3a3a3a',
      display: 'flex',
      alignItems: 'center',
      padding: '0 20px',
    }}>
      <h1 style={{ margin: 0, fontSize: '20px', marginRight: '40px' }}>
        WebCut Pro
      </h1>

      <Space>
        <Button
          type="primary"
          icon={isPlaying ? <PauseCircleOutlined /> : <PlayCircleOutlined />}
          onClick={togglePlay}
        >
          {isPlaying ? '暂停' : '播放'}
        </Button>
      </Space>
    </header>
  );
}

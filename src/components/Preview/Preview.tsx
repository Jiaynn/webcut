import { Canvas } from './Canvas';

export function Preview() {
  return (
    <div style={{
      width: '100%',
      height: '100%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px',
    }}>
      <Canvas />
    </div>
  );
}

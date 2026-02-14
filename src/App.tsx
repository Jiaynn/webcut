import { MainLayout } from './components/Layout/MainLayout';
import { AssetPanel } from './components/AssetPanel/AssetPanel';
import { Preview } from './components/Preview/Preview';
import { Timeline } from './components/Timeline/Timeline';

function App() {
  return (
    <MainLayout
      assetPanel={<AssetPanel />}
      preview={<Preview />}
      timeline={<Timeline />}
    />
  );
}

export default App;

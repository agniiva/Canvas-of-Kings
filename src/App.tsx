import { TopBar } from './components/TopBar/TopBar';
import { Toolbar } from './components/Toolbar/Toolbar';
import { StatusBar } from './components/StatusBar/StatusBar';
import { CanvasView } from './components/Canvas/CanvasView';
import { ObjectLibraryPanel } from './components/Panels/ObjectLibraryPanel';

function App() {
  return (
    <div className="flex flex-col w-full h-screen overflow-hidden bg-bg-primary">
      {/* Top Bar */}
      <TopBar />

      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Toolbar */}
        <Toolbar />

        {/* Canvas Area */}
        <div className="flex-1 relative">
          <CanvasView />

          {/* Floating Panels */}
          <ObjectLibraryPanel />
        </div>
      </div>

      {/* Status Bar */}
      <StatusBar />
    </div>
  );
}

export default App;

import React from 'react';
import { useMapStore } from '../../store/mapStore';

export const StatusBar: React.FC = () => {
  const activeTool = useMapStore((state) => state.ui.activeTool);
  const fps = useMapStore((state) => state.performance.fps);
  const objectCount = useMapStore((state) => state.performance.objectCount);
  const zoom = useMapStore((state) => state.camera.zoom);
  const updateGrid = useMapStore((state) => state.updateGrid);
  const grid = useMapStore((state) => state.map.grid);

  const [mousePos, setMousePos] = React.useState({ x: 0, y: 0 });

  React.useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({ x: Math.floor(e.clientX), y: Math.floor(e.clientY) });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const toggleGrid = () => {
    updateGrid({ enabled: !grid.enabled });
  };

  const getFpsColor = () => {
    if (fps >= 55) return 'bg-success';
    if (fps >= 30) return 'bg-secondary';
    return 'bg-error';
  };

  return (
    <div className="h-[40px] bg-bg-secondary border-t border-border flex items-center justify-between px-5 text-xs text-text-dim z-30">
      <div className="flex items-center gap-5">
        <div className="flex items-center gap-2">
          <strong className="text-text">Tool:</strong>
          <span className="capitalize">{activeTool}</span>
        </div>
        <div className="flex items-center gap-2">
          <strong className="text-text">Position:</strong>
          <span>{mousePos.x}, {mousePos.y}</span>
        </div>
        <div className="flex items-center gap-2">
          <strong className="text-text">Zoom:</strong>
          <span>{Math.round(zoom * 100)}%</span>
        </div>
        <div className="flex items-center gap-2">
          <strong className="text-text">Objects:</strong>
          <span>{objectCount}</span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className={`px-2 py-1 rounded text-white font-semibold ${getFpsColor()}`}>
          {fps} FPS
        </div>
        <button
          onClick={toggleGrid}
          className={`
            w-8 h-8 rounded-md flex items-center justify-center transition-all
            ${grid.enabled ? 'bg-primary text-white' : 'bg-surface text-text-dim hover:bg-surface-hover hover:text-text'}
          `}
          title="Toggle Grid"
        >
          ⊞
        </button>
      </div>
    </div>
  );
};

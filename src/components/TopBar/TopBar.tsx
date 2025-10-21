import React from 'react';
import { useMapStore } from '../../store/mapStore';

export const TopBar: React.FC = () => {
  const canUndo = useMapStore((state) => state.history.currentIndex >= 0);
  const canRedo = useMapStore(
    (state) => state.history.currentIndex < state.history.actions.length - 1
  );
  const undo = useMapStore((state) => state.undo);
  const redo = useMapStore((state) => state.redo);

  const handleSave = () => {
    // TODO: Implement save functionality
    console.log('Save clicked');
  };

  const handleExport = () => {
    // TODO: Implement export functionality
    console.log('Export clicked');
  };

  return (
    <div className="h-[60px] bg-bg-secondary border-b border-border flex items-center justify-between px-5 shadow-lg z-50">
      {/* Logo */}
      <a href="#" className="flex items-center gap-3 text-text no-underline">
        <div className="w-8 h-8 bg-gradient-to-br from-primary to-accent rounded-lg flex items-center justify-center text-lg">
          👑
        </div>
        <span className="text-lg font-bold">Canvas of Kings</span>
      </a>

      {/* Menu */}
      <div className="flex gap-1">
        {['File', 'Edit', 'View', 'Insert', 'Tools', 'Help'].map((item) => (
          <div
            key={item}
            className="px-4 py-2 rounded-md text-text-dim text-sm font-medium cursor-pointer hover:bg-surface hover:text-text transition-all"
          >
            {item}
          </div>
        ))}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-3">
        <button
          onClick={undo}
          disabled={!canUndo}
          className="w-9 h-9 flex items-center justify-center rounded-lg bg-surface text-text-dim hover:bg-surface-hover hover:text-text transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          title="Undo (Ctrl+Z)"
        >
          ↶
        </button>
        <button
          onClick={redo}
          disabled={!canRedo}
          className="w-9 h-9 flex items-center justify-center rounded-lg bg-surface text-text-dim hover:bg-surface-hover hover:text-text transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          title="Redo (Ctrl+Y)"
        >
          ↷
        </button>
        <button
          onClick={handleSave}
          className="px-4 py-2 rounded-lg bg-transparent text-text-dim hover:bg-surface hover:text-text transition-all flex items-center gap-2"
        >
          <span>💾</span>
          <span className="text-sm font-semibold">Save</span>
        </button>
        <button
          onClick={handleExport}
          className="px-4 py-2 rounded-lg bg-primary text-white hover:bg-primary-light hover:shadow-glow transition-all transform hover:-translate-y-0.5 flex items-center gap-2"
        >
          <span>⬆️</span>
          <span className="text-sm font-semibold">Export</span>
        </button>
        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center font-semibold text-sm cursor-pointer hover:shadow-glow transition-all transform hover:scale-105">
          JD
        </div>
      </div>
    </div>
  );
};

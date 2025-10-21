import React from 'react';
import { useMapStore } from '../../store/mapStore';
import type { ToolType } from '../../types';

interface Tool {
  type: ToolType;
  icon: string;
  tooltip: string;
  shortcut: string;
}

const tools: Tool[] = [
  { type: 'select', icon: '↖', tooltip: 'Select', shortcut: 'V' },
  { type: 'path', icon: '✏️', tooltip: 'Draw Path', shortcut: 'P' },
  { type: 'brush', icon: '🖌️', tooltip: 'Brush', shortcut: 'B' },
  { type: 'eraser', icon: '🧹', tooltip: 'Eraser', shortcut: 'E' },
  { type: 'text', icon: 'T', tooltip: 'Text', shortcut: 'T' },
  { type: 'measure', icon: '📏', tooltip: 'Measure', shortcut: 'R' },
  { type: 'pan', icon: '✋', tooltip: 'Pan', shortcut: 'H' },
  { type: 'zoom', icon: '🔍', tooltip: 'Zoom', shortcut: 'Z' },
];

export const Toolbar: React.FC = () => {
  const activeTool = useMapStore((state) => state.ui.activeTool);
  const setActiveTool = useMapStore((state) => state.setActiveTool);

  return (
    <div className="w-[72px] bg-bg-secondary border-r border-border flex flex-col items-center py-4 gap-2 shadow-lg z-40">
      {tools.map((tool, index) => (
        <React.Fragment key={tool.type}>
          <button
            onClick={() => setActiveTool(tool.type)}
            className={`
              w-12 h-12 rounded-xl flex items-center justify-center text-xl
              border-2 transition-all transform hover:-translate-y-0.5
              relative group
              ${
                activeTool === tool.type
                  ? 'bg-primary text-white border-primary-light shadow-glow'
                  : 'bg-surface text-text-dim border-transparent hover:bg-surface-hover hover:text-text'
              }
            `}
            title={`${tool.tooltip} (${tool.shortcut})`}
          >
            {tool.icon}

            {/* Tooltip */}
            <div className="absolute left-[60px] px-3 py-2 bg-bg-tertiary border border-border rounded-md text-xs whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity shadow-xl z-50">
              {tool.tooltip} ({tool.shortcut})
            </div>
          </button>

          {/* Separator after eraser and measure */}
          {(index === 3 || index === 5) && (
            <div className="w-8 h-px bg-border my-2"></div>
          )}
        </React.Fragment>
      ))}
    </div>
  );
};

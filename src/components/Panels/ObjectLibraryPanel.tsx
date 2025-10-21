import React, { useState } from 'react';
import { useMapStore } from '../../store/mapStore';
import type { ObjectDefinition } from '../../types';

export const ObjectLibraryPanel: React.FC = () => {
  const objectDefinitions = useMapStore((state) => state.objectDefinitions);
  const togglePanel = useMapStore((state) => state.togglePanel);
  const panelState = useMapStore((state) => state.ui.panels.objectLibrary);

  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [selectedObjectId, setSelectedObjectId] = useState<string | null>(null);

  // Get all objects as array
  const allObjects = Array.from(objectDefinitions.values());

  // Get unique categories
  const categories = ['all', ...new Set(allObjects.map((obj) => obj.category))];

  // Filter objects
  const filteredObjects = allObjects.filter((obj) => {
    const matchesCategory = activeCategory === 'all' || obj.category === activeCategory;
    const matchesSearch =
      searchQuery === '' ||
      obj.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      obj.tags.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const handleObjectClick = (obj: ObjectDefinition) => {
    setSelectedObjectId(obj.id);
    // Store selected object for placement
    localStorage.setItem('selectedObjectForPlacement', obj.id);
  };

  if (!panelState.visible) return null;

  return (
    <div
      className="absolute top-20 right-5 w-80 bg-bg-secondary/95 backdrop-blur-xl border border-border rounded-xl shadow-2xl overflow-hidden"
      style={{
        maxHeight: panelState.collapsed ? '48px' : '600px',
        transition: 'max-height 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      }}
    >
      {/* Header */}
      <div className="px-4 py-3 flex items-center justify-between border-b border-border bg-bg-tertiary/50 cursor-move">
        <div className="flex items-center gap-2 text-sm font-semibold text-text">
          <span>📚</span>
          <span>Object Library</span>
        </div>
        <div className="flex gap-1">
          <button
            onClick={() => togglePanel('objectLibrary')}
            className="w-6 h-6 rounded flex items-center justify-center text-text-dim hover:bg-surface hover:text-text transition-all text-sm"
          >
            {panelState.collapsed ? '+' : '−'}
          </button>
        </div>
      </div>

      {/* Content */}
      {!panelState.collapsed && (
        <div className="p-4">
          {/* Search */}
          <input
            type="text"
            placeholder="Search objects..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-3 py-2 bg-surface border border-border rounded-lg text-sm text-text placeholder-text-muted focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/30 transition-all"
          />

          {/* Category Tabs */}
          <div className="flex gap-2 mt-4 overflow-x-auto scrollbar-thin pb-2">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setActiveCategory(category)}
                className={`
                  px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-all
                  ${
                    activeCategory === category
                      ? 'bg-primary text-white shadow-sm'
                      : 'bg-surface text-text-dim hover:bg-surface-hover hover:text-text'
                  }
                `}
              >
                {category.charAt(0).toUpperCase() + category.slice(1)}
              </button>
            ))}
          </div>

          {/* Object Grid */}
          <div className="mt-4 grid grid-cols-3 gap-3 max-h-96 overflow-y-auto scrollbar-thin">
            {filteredObjects.map((obj) => (
              <button
                key={obj.id}
                onClick={() => handleObjectClick(obj)}
                className={`
                  aspect-square bg-surface border-2 rounded-lg flex flex-col items-center justify-center
                  cursor-pointer transition-all hover:bg-surface-hover hover:border-primary
                  transform hover:-translate-y-0.5 hover:shadow-md
                  ${
                    selectedObjectId === obj.id
                      ? 'border-primary bg-primary/10 shadow-glow'
                      : 'border-transparent'
                  }
                `}
              >
                <div className="text-3xl mb-1">{obj.emoji}</div>
                <div className="text-[10px] text-text-dim text-center px-1 leading-tight">
                  {obj.name}
                </div>
                {obj.animated && (
                  <div className="text-[8px] text-secondary mt-0.5">✨</div>
                )}
              </button>
            ))}
          </div>

          {filteredObjects.length === 0 && (
            <div className="text-center text-text-muted text-sm py-8">
              No objects found
            </div>
          )}

          {/* Selected Object Info */}
          {selectedObjectId && (
            <div className="mt-4 p-3 bg-bg-tertiary rounded-lg border border-border">
              <div className="text-xs text-text-dim mb-1">Click on canvas to place</div>
              <div className="text-sm text-text font-medium">
                {objectDefinitions.get(selectedObjectId)?.name}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

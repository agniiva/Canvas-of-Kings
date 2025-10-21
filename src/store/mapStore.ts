/**
 * Global State Management with Zustand
 * Single source of truth for application state
 */

import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';
import type {
  AppState,
  Layer,
  MapObject,
  Path,
  GridSettings,
  LightingSettings,
  WeatherSettings,
  CameraState,
  UIState,
  ToolType,
  AnimationState,
  PerformanceMetrics,
  UserPreferences,
} from '../types';
import { DEFAULT_LAYERS } from '../types';
import { OBJECT_LIBRARY } from '../data/objectLibrary';

interface MapStore extends AppState {
  // Layer actions
  addLayer: (name: string) => void;
  removeLayer: (id: string) => void;
  updateLayer: (id: string, updates: Partial<Layer>) => void;
  reorderLayers: (fromIndex: number, toIndex: number) => void;

  // Object actions
  addObject: (object: Omit<MapObject, 'id'>) => string;
  removeObject: (id: string) => void;
  updateObject: (id: string, updates: Partial<MapObject>) => void;
  selectObjects: (ids: string[]) => void;
  clearSelection: () => void;

  // Path actions
  addPath: (path: Omit<Path, 'id'>) => string;
  removePath: (id: string) => void;
  updatePath: (id: string, updates: Partial<Path>) => void;

  // Camera actions
  updateCamera: (updates: Partial<CameraState>) => void;

  // Grid actions
  updateGrid: (updates: Partial<GridSettings>) => void;

  // Lighting actions
  updateLighting: (updates: Partial<LightingSettings>) => void;

  // Weather actions
  updateWeather: (updates: Partial<WeatherSettings>) => void;

  // UI actions
  setActiveTool: (tool: ToolType) => void;
  togglePanel: (panel: keyof UIState['panels']) => void;

  // Animation actions
  updateAnimation: (updates: Partial<AnimationState>) => void;

  // Performance actions
  updatePerformance: (metrics: Partial<PerformanceMetrics>) => void;

  // Preferences actions
  updatePreferences: (prefs: Partial<UserPreferences>) => void;

  // History actions
  undo: () => void;
  redo: () => void;
  pushHistory: (action: string, undo: () => void, redo: () => void) => void;

  // Project actions
  resetMap: () => void;
  loadMap: (data: AppState['map']) => void;
}

// Helper to create default state
const createInitialState = (): Omit<
  AppState,
  'objectDefinitions'
> => ({
  map: {
    version: '1.0.0',
    canvas: {
      width: 10000,
      height: 10000,
      backgroundColor: 0xe8e4d9, // Parchment color
      tileSize: 50,
    },
    layers: DEFAULT_LAYERS.map((layer) => ({
      ...layer,
      id: uuidv4(),
      objects: [],
    })),
    objects: [],
    paths: [],
    grid: {
      enabled: true,
      type: 'square',
      size: 50,
      color: 0xcc0000,
      opacity: 0.2,
      snapEnabled: false,
      offset: { x: 0, y: 0 },
      includeInExport: false,
    },
    lighting: {
      timeOfDay: 'noon',
      timeValue: 0.5,
      ambientColor: 0xffffff,
      ambientStrength: 1.0,
      sunDirection: { x: 0.5, y: -0.5 },
      shadowLength: 0.3,
      shadowIntensity: 0.5,
    },
    weather: {
      type: 'clear',
      intensity: 'medium',
      enabled: false,
    },
    camera: {
      position: { x: 100, y: 100 },
      zoom: 1.0,
    },
  },
  ui: {
    activeTool: 'select',
    selectedObjects: [],
    hoveredObject: null,
    isDragging: false,
    isDrawingPath: false,
    showGrid: true,
    showMinimap: true,
    panels: {
      objectLibrary: { visible: true, collapsed: false },
      properties: { visible: true, collapsed: false },
      layers: { visible: true, collapsed: false },
      lighting: { visible: true, collapsed: false },
    },
  },
  camera: {
    position: { x: 100, y: 100 },
    zoom: 1.0,
  },
  history: {
    actions: [],
    currentIndex: -1,
    maxHistory: 50,
  },
  animation: {
    enabled: true,
    quality: 'high',
    speed: 1.0,
    time: 0,
  },
  performance: {
    fps: 60,
    objectCount: 0,
    drawCalls: 0,
    memoryUsage: 0,
    lastFrameTime: 0,
  },
  preferences: {
    theme: 'dark',
    autoSave: true,
    autoSaveInterval: 30,
    animationsEnabled: true,
    gridDefault: 'square',
    snapToGrid: false,
    showFPS: false,
  },
  selectedLayer: null,
});

export const useMapStore = create<MapStore>((set, get) => ({
  ...createInitialState(),
  objectDefinitions: new Map(OBJECT_LIBRARY.map((obj) => [obj.id, obj])),

  // Layer actions
  addLayer: (name: string) => {
    const id = uuidv4();
    const layers = get().map.layers;
    const maxZIndex = Math.max(...layers.map((l) => l.zIndex), 0);

    set((state) => ({
      map: {
        ...state.map,
        layers: [
          ...state.map.layers,
          {
            id,
            name,
            visible: true,
            locked: false,
            opacity: 1,
            blendMode: 'normal',
            zIndex: maxZIndex + 1,
            objects: [],
          },
        ],
      },
    }));
  },

  removeLayer: (id: string) => {
    set((state) => ({
      map: {
        ...state.map,
        layers: state.map.layers.filter((l) => l.id !== id),
        objects: state.map.objects.filter((o) => o.layerId !== id),
      },
    }));
  },

  updateLayer: (id: string, updates: Partial<Layer>) => {
    set((state) => ({
      map: {
        ...state.map,
        layers: state.map.layers.map((layer) =>
          layer.id === id ? { ...layer, ...updates } : layer
        ),
      },
    }));
  },

  reorderLayers: (fromIndex: number, toIndex: number) => {
    set((state) => {
      const layers = [...state.map.layers];
      const [removed] = layers.splice(fromIndex, 1);
      layers.splice(toIndex, 0, removed);

      // Update zIndex based on new order
      layers.forEach((layer, index) => {
        layer.zIndex = index;
      });

      return {
        map: {
          ...state.map,
          layers,
        },
      };
    });
  },

  // Object actions
  addObject: (object: Omit<MapObject, 'id'>) => {
    const id = uuidv4();
    set((state) => ({
      map: {
        ...state.map,
        objects: [...state.map.objects, { ...object, id }],
      },
    }));
    return id;
  },

  removeObject: (id: string) => {
    set((state) => ({
      map: {
        ...state.map,
        objects: state.map.objects.filter((o) => o.id !== id),
      },
      ui: {
        ...state.ui,
        selectedObjects: state.ui.selectedObjects.filter((oid) => oid !== id),
      },
    }));
  },

  updateObject: (id: string, updates: Partial<MapObject>) => {
    set((state) => ({
      map: {
        ...state.map,
        objects: state.map.objects.map((obj) =>
          obj.id === id ? { ...obj, ...updates } : obj
        ),
      },
    }));
  },

  selectObjects: (ids: string[]) => {
    set((state) => ({
      ui: {
        ...state.ui,
        selectedObjects: ids,
      },
    }));
  },

  clearSelection: () => {
    set((state) => ({
      ui: {
        ...state.ui,
        selectedObjects: [],
      },
    }));
  },

  // Path actions
  addPath: (path: Omit<Path, 'id'>) => {
    const id = uuidv4();
    set((state) => ({
      map: {
        ...state.map,
        paths: [...state.map.paths, { ...path, id }],
      },
    }));
    return id;
  },

  removePath: (id: string) => {
    set((state) => ({
      map: {
        ...state.map,
        paths: state.map.paths.filter((p) => p.id !== id),
      },
    }));
  },

  updatePath: (id: string, updates: Partial<Path>) => {
    set((state) => ({
      map: {
        ...state.map,
        paths: state.map.paths.map((path) =>
          path.id === id ? { ...path, ...updates } : path
        ),
      },
    }));
  },

  // Camera actions
  updateCamera: (updates: Partial<CameraState>) => {
    set((state) => ({
      camera: {
        ...state.camera,
        ...updates,
      },
    }));
  },

  // Grid actions
  updateGrid: (updates: Partial<GridSettings>) => {
    set((state) => ({
      map: {
        ...state.map,
        grid: {
          ...state.map.grid,
          ...updates,
        },
      },
    }));
  },

  // Lighting actions
  updateLighting: (updates: Partial<LightingSettings>) => {
    set((state) => ({
      map: {
        ...state.map,
        lighting: {
          ...state.map.lighting,
          ...updates,
        },
      },
    }));
  },

  // Weather actions
  updateWeather: (updates: Partial<WeatherSettings>) => {
    set((state) => ({
      map: {
        ...state.map,
        weather: {
          ...state.map.weather,
          ...updates,
        },
      },
    }));
  },

  // UI actions
  setActiveTool: (tool: ToolType) => {
    set((state) => ({
      ui: {
        ...state.ui,
        activeTool: tool,
      },
    }));
  },

  togglePanel: (panel: keyof UIState['panels']) => {
    set((state) => ({
      ui: {
        ...state.ui,
        panels: {
          ...state.ui.panels,
          [panel]: {
            ...state.ui.panels[panel],
            collapsed: !state.ui.panels[panel].collapsed,
          },
        },
      },
    }));
  },

  // Animation actions
  updateAnimation: (updates: Partial<AnimationState>) => {
    set((state) => ({
      animation: {
        ...state.animation,
        ...updates,
      },
    }));
  },

  // Performance actions
  updatePerformance: (metrics: Partial<PerformanceMetrics>) => {
    set((state) => ({
      performance: {
        ...state.performance,
        ...metrics,
      },
    }));
  },

  // Preferences actions
  updatePreferences: (prefs: Partial<UserPreferences>) => {
    set((state) => ({
      preferences: {
        ...state.preferences,
        ...prefs,
      },
    }));
  },

  // History actions
  undo: () => {
    const { history } = get();
    if (history.currentIndex >= 0) {
      history.actions[history.currentIndex].undo();
      set((state) => ({
        history: {
          ...state.history,
          currentIndex: state.history.currentIndex - 1,
        },
      }));
    }
  },

  redo: () => {
    const { history } = get();
    if (history.currentIndex < history.actions.length - 1) {
      const nextIndex = history.currentIndex + 1;
      history.actions[nextIndex].redo();
      set((state) => ({
        history: {
          ...state.history,
          currentIndex: nextIndex,
        },
      }));
    }
  },

  pushHistory: (type: string, undo: () => void, redo: () => void) => {
    set((state) => {
      const actions = state.history.actions.slice(0, state.history.currentIndex + 1);

      actions.push({
        type: type as any,
        timestamp: Date.now(),
        data: {},
        undo,
        redo,
      });

      // Limit history size
      if (actions.length > state.history.maxHistory) {
        actions.shift();
      }

      return {
        history: {
          ...state.history,
          actions,
          currentIndex: actions.length - 1,
        },
      };
    });
  },

  // Project actions
  resetMap: () => {
    set(createInitialState());
  },

  loadMap: (data: AppState['map']) => {
    set(() => ({
      map: data,
    }));
  },
}));

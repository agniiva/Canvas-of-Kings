/**
 * Core Type Definitions for Canvas of Kings
 * These types ensure type safety throughout the application
 */

// ============================================================================
// BASIC TYPES
// ============================================================================

export interface Vector2 {
  x: number;
  y: number;
}

export interface Size {
  width: number;
  height: number;
}

export interface Bounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

export type ToolType =
  | 'select'
  | 'path'
  | 'brush'
  | 'eraser'
  | 'text'
  | 'measure'
  | 'pan'
  | 'zoom';

export type PlanType = 'free' | 'pro' | 'enterprise';

// ============================================================================
// LAYER SYSTEM
// ============================================================================

export type BlendMode =
  | 'normal'
  | 'multiply'
  | 'screen'
  | 'overlay'
  | 'add'
  | 'darken'
  | 'lighten';

export interface Layer {
  id: string;
  name: string;
  visible: boolean;
  locked: boolean;
  opacity: number; // 0-1
  blendMode: BlendMode;
  zIndex: number;
  objects: string[]; // Object IDs in this layer
}

export const DEFAULT_LAYERS: Omit<Layer, 'id' | 'objects'>[] = [
  { name: 'Background Terrain', visible: true, locked: false, opacity: 1, blendMode: 'normal', zIndex: 0 },
  { name: 'Paths & Roads', visible: true, locked: false, opacity: 1, blendMode: 'normal', zIndex: 1 },
  { name: 'Nature', visible: true, locked: false, opacity: 1, blendMode: 'normal', zIndex: 2 },
  { name: 'Buildings & Structures', visible: true, locked: false, opacity: 1, blendMode: 'normal', zIndex: 3 },
  { name: 'Props & Details', visible: true, locked: false, opacity: 1, blendMode: 'normal', zIndex: 4 },
  { name: 'Effects & Lighting', visible: true, locked: false, opacity: 1, blendMode: 'normal', zIndex: 5 },
];

// ============================================================================
// OBJECT LIBRARY
// ============================================================================

export type ObjectCategory =
  | 'buildings'
  | 'nature'
  | 'props'
  | 'creatures'
  | 'effects';

export type ObjectRarity = 'common' | 'uncommon' | 'rare';

export type AnimationType =
  | 'none'
  | 'sway'
  | 'flicker'
  | 'flow'
  | 'pulse'
  | 'float';

export interface CollisionShape {
  type: 'circle' | 'rectangle' | 'polygon';
  radius?: number; // For circle
  width?: number; // For rectangle
  height?: number; // For rectangle
  points?: Vector2[]; // For polygon
}

export interface ObjectDefinition {
  id: string;
  name: string;
  category: ObjectCategory;
  subcategory: string;
  width: number;
  height: number;
  pivot: Vector2; // Anchor point (0-1)
  rarity: ObjectRarity;
  weight: number; // Probability weight for random selection
  tags: string[];
  variants: string[]; // IDs of visual variants
  animated: boolean;
  animationType: AnimationType;
  stackable: boolean;
  collision: CollisionShape;
  textureUrl?: string; // Path to texture (for now using emoji)
  emoji?: string; // Emoji representation (placeholder)
}

// ============================================================================
// MAP OBJECTS
// ============================================================================

export interface MapObject {
  id: string;
  definitionId: string; // Reference to ObjectDefinition
  layerId: string;
  position: Vector2;
  rotation: number; // Radians
  scale: Vector2;
  variant: number; // Which variant index to use
  opacity: number; // 0-1
  tint: number; // Color tint (hex)
  locked: boolean;
  visible: boolean;
  zIndex: number;
  customProperties?: Record<string, unknown>;

  // Animation state (if animated)
  animationEnabled?: boolean;
  animationSpeed?: number;
  animationPhase?: number;
}

// ============================================================================
// PATH SYSTEM
// ============================================================================

export type PathType =
  | 'road'
  | 'wall'
  | 'forest'
  | 'river'
  | 'fence'
  | 'custom';

export interface PathPoint {
  position: Vector2;
  handleIn?: Vector2; // Bezier control point
  handleOut?: Vector2; // Bezier control point
}

export interface PathProperties {
  width: number; // 20-500px
  density: number; // 0-2 (0% to 200%)
  smoothing: number; // 0-1 (0% to 100%)
  variation: number; // Random rotation/scale variation
  spacing: number; // Auto or manual spacing
  offset: number; // Perpendicular offset range
}

export interface Path {
  id: string;
  type: PathType;
  points: PathPoint[];
  properties: PathProperties;
  objectDefinitions: string[]; // Which objects to place along path
  placedObjects: string[]; // IDs of generated objects
  closed: boolean; // Is it a closed loop?
  layerId: string;
}

// ============================================================================
// GRID SYSTEM
// ============================================================================

export type GridType = 'square' | 'hex-flat' | 'hex-pointy' | 'isometric';

export interface GridSettings {
  enabled: boolean;
  type: GridType;
  size: number; // Grid cell size in pixels
  color: number; // Hex color
  opacity: number; // 0-1
  snapEnabled: boolean;
  offset: Vector2; // Grid offset
  includeInExport: boolean;
}

// ============================================================================
// LIGHTING & ATMOSPHERE
// ============================================================================

export type TimeOfDay =
  | 'dawn'
  | 'morning'
  | 'noon'
  | 'afternoon'
  | 'dusk'
  | 'evening'
  | 'night';

export interface LightingSettings {
  timeOfDay: TimeOfDay;
  timeValue: number; // 0-1 for slider
  ambientColor: number; // Hex color
  ambientStrength: number; // 0-1
  sunDirection: Vector2; // Normalized direction
  shadowLength: number;
  shadowIntensity: number; // 0-1
}

export type WeatherType = 'clear' | 'rain' | 'snow' | 'fog' | 'storm';
export type WeatherIntensity = 'light' | 'medium' | 'heavy';

export interface WeatherSettings {
  type: WeatherType;
  intensity: WeatherIntensity;
  enabled: boolean;
  particleCount?: number;
  windDirection?: Vector2;
  windStrength?: number;
}

// ============================================================================
// CAMERA / VIEWPORT
// ============================================================================

export interface CameraState {
  position: Vector2;
  zoom: number; // 0.1 to 5.0
  target?: Vector2; // For smooth pan
  bounds?: Bounds; // Canvas bounds
}

// ============================================================================
// CANVAS / MAP PROJECT
// ============================================================================

export interface CanvasSettings {
  width: number;
  height: number;
  backgroundColor: number; // Hex color
  tileSize: number; // Default 50px
}

export interface MapData {
  version: string;
  canvas: CanvasSettings;
  layers: Layer[];
  objects: MapObject[];
  paths: Path[];
  lighting: LightingSettings;
  weather: WeatherSettings;
  grid: GridSettings;
  camera: CameraState;
}

export interface MapProject {
  id: string;
  name: string;
  description?: string;
  thumbnail?: string;
  createdAt: Date;
  updatedAt: Date;
  tags: string[];
  isPublic: boolean;
  data: MapData;
}

// ============================================================================
// HISTORY (Undo/Redo)
// ============================================================================

export type ActionType =
  | 'object.create'
  | 'object.delete'
  | 'object.move'
  | 'object.rotate'
  | 'object.scale'
  | 'object.modify'
  | 'path.create'
  | 'path.delete'
  | 'path.modify'
  | 'layer.create'
  | 'layer.delete'
  | 'layer.modify';

export interface HistoryAction {
  type: ActionType;
  timestamp: number;
  data: unknown;
  undo: () => void;
  redo: () => void;
}

export interface HistoryState {
  actions: HistoryAction[];
  currentIndex: number;
  maxHistory: number;
}

// ============================================================================
// EXPORT SETTINGS
// ============================================================================

export type ExportFormat = 'png' | 'jpeg' | 'pdf' | 'json' | 'gif' | 'mp4';

export interface ExportSettings {
  format: ExportFormat;
  resolution: number; // DPI (72, 150, 300)
  includeGrid: boolean;
  includeAnimations: boolean;
  transparentBackground: boolean;
  area: 'entire' | 'visible' | 'selected' | 'custom';
  customBounds?: Bounds;
  quality?: number; // For JPEG (0-1)
}

// ============================================================================
// UI STATE
// ============================================================================

export interface PanelState {
  visible: boolean;
  collapsed: boolean;
  position?: Vector2;
}

export interface UIState {
  activeTool: ToolType;
  selectedObjects: string[];
  hoveredObject: string | null;
  isDragging: boolean;
  isDrawingPath: boolean;
  showGrid: boolean;
  showMinimap: boolean;
  panels: {
    objectLibrary: PanelState;
    properties: PanelState;
    layers: PanelState;
    lighting: PanelState;
  };
}

// ============================================================================
// ANIMATION STATE
// ============================================================================

export interface AnimationState {
  enabled: boolean;
  quality: 'low' | 'medium' | 'high' | 'off';
  speed: number; // Multiplier (0.5x, 1x, 2x)
  time: number; // Global animation time
}

// ============================================================================
// PERFORMANCE METRICS
// ============================================================================

export interface PerformanceMetrics {
  fps: number;
  objectCount: number;
  drawCalls: number;
  memoryUsage: number;
  lastFrameTime: number;
}

// ============================================================================
// USER PREFERENCES
// ============================================================================

export interface UserPreferences {
  theme: 'light' | 'dark';
  autoSave: boolean;
  autoSaveInterval: number; // Seconds
  animationsEnabled: boolean;
  gridDefault: GridType;
  snapToGrid: boolean;
  showFPS: boolean;
}

// ============================================================================
// APPLICATION STATE (Combined)
// ============================================================================

export interface AppState {
  map: MapData;
  ui: UIState;
  camera: CameraState;
  history: HistoryState;
  animation: AnimationState;
  performance: PerformanceMetrics;
  preferences: UserPreferences;

  // Derived/computed
  objectDefinitions: Map<string, ObjectDefinition>;
  selectedLayer: string | null;
}

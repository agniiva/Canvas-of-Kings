/**
 * Main Canvas Component
 * Integrates PixiJS with React and manages the rendering
 */

import React, { useEffect, useRef, useState } from 'react';
import { PixiApp } from '../../core/PixiApp';
import { LayerSystem } from '../../systems/LayerSystem';
import { useMapStore } from '../../store/mapStore';
import { ObjectRenderer } from './ObjectRenderer';

export const CanvasView: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pixiAppRef = useRef<PixiApp | null>(null);
  const layerSystemRef = useRef<LayerSystem | null>(null);
  const objectRendererRef = useRef<ObjectRenderer | null>(null);

  const [isInitialized, setIsInitialized] = useState(false);

  // Store selectors
  const layers = useMapStore((state) => state.map.layers);
  const objects = useMapStore((state) => state.map.objects);
  const grid = useMapStore((state) => state.map.grid);
  const objectDefinitions = useMapStore((state) => state.objectDefinitions);
  const selectedObjects = useMapStore((state) => state.ui.selectedObjects);
  const activeTool = useMapStore((state) => state.ui.activeTool);

  // Store actions
  const addObject = useMapStore((state) => state.addObject);
  const updateObject = useMapStore((state) => state.updateObject);
  const removeObject = useMapStore((state) => state.removeObject);
  const selectObjects = useMapStore((state) => state.selectObjects);
  const clearSelection = useMapStore((state) => state.clearSelection);
  const updatePerformance = useMapStore((state) => state.updatePerformance);

  // Drag state
  const dragStateRef = useRef<{
    isDragging: boolean;
    startPos: { x: number; y: number };
    objectPositions: Map<string, { x: number; y: number }>;
  }>({
    isDragging: false,
    startPos: { x: 0, y: 0 },
    objectPositions: new Map(),
  });

  // Initialize PixiJS
  useEffect(() => {
    if (!canvasRef.current || pixiAppRef.current) return;

    const initPixi = async () => {
      const canvas = canvasRef.current!;
      const pixiApp = new PixiApp({
        canvas,
        width: window.innerWidth,
        height: window.innerHeight,
        backgroundColor: 0x0f1116,
      });

      pixiAppRef.current = pixiApp;

      // Wait for PixiJS to initialize
      await new Promise((resolve) => setTimeout(resolve, 100));

      // Initialize systems
      layerSystemRef.current = new LayerSystem(pixiApp.worldContainer);
      objectRendererRef.current = new ObjectRenderer(pixiApp, layerSystemRef.current);
      objectRendererRef.current.setObjectDefinitions(objectDefinitions);

      // Setup performance monitoring
      pixiApp.onUpdate((deltaTime) => {
        const fps = Math.round(1 / deltaTime);
        updatePerformance({
          fps,
          lastFrameTime: deltaTime * 1000,
          objectCount: objects.length,
        });
      });

      // Setup canvas event listeners
      setupCanvasEvents(canvas, pixiApp);

      setIsInitialized(true);
    };

    initPixi();

    // Cleanup
    return () => {
      if (pixiAppRef.current) {
        pixiAppRef.current.destroy();
        pixiAppRef.current = null;
      }
    };
  }, []);

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      if (pixiAppRef.current) {
        pixiAppRef.current.resize(window.innerWidth, window.innerHeight);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Update layers when they change
  useEffect(() => {
    if (!isInitialized || !layerSystemRef.current) return;

    layerSystemRef.current.updateAllLayers(layers);
  }, [layers, isInitialized]);

  // Update objects when they change
  useEffect(() => {
    if (!isInitialized || !objectRendererRef.current) return;

    objectRendererRef.current.updateObjects(objects);
  }, [objects, isInitialized]);

  // Update grid when it changes
  useEffect(() => {
    if (!isInitialized || !pixiAppRef.current) return;

    // Grid rendering will be added later
    // For now, just log the grid state
    console.log('Grid updated:', grid);
  }, [grid, isInitialized]);

  // Update object definitions when they change
  useEffect(() => {
    if (!isInitialized || !objectRendererRef.current) return;

    objectRendererRef.current.setObjectDefinitions(objectDefinitions);
  }, [objectDefinitions, isInitialized]);

  // Highlight selected objects
  useEffect(() => {
    if (!isInitialized || !objectRendererRef.current) return;

    objectRendererRef.current.highlightObjects(selectedObjects);
  }, [selectedObjects, isInitialized]);

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Delete selected objects
      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedObjects.length > 0) {
        selectedObjects.forEach((id) => removeObject(id));
        clearSelection();
      }

      // Escape to clear selection
      if (e.key === 'Escape') {
        clearSelection();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedObjects, removeObject, clearSelection]);

  // Setup canvas event listeners
  const setupCanvasEvents = (canvas: HTMLCanvasElement, pixiApp: PixiApp) => {
    canvas.addEventListener('click', (e) => {
      if (e.button !== 0) return; // Only left click

      const worldPos = pixiApp.getWorldMousePosition(e);

      // If select tool is active
      if (activeTool === 'select') {
        // Check if we clicked on an object
        const clickedObject = objects.find((obj) => {
          const dx = obj.position.x - worldPos.x;
          const dy = obj.position.y - worldPos.y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          return distance < 30; // Simple hit test
        });

        if (clickedObject) {
          // Select the clicked object
          if (e.shiftKey) {
            // Add to selection
            selectObjects([...selectedObjects, clickedObject.id]);
          } else {
            selectObjects([clickedObject.id]);
          }
        } else {
          // Clicked on empty space, clear selection
          clearSelection();
        }
      } else {
        // Check if we have an object selected for placement
        const selectedObjectId = localStorage.getItem('selectedObjectForPlacement');
        if (selectedObjectId) {
          // Get the first layer for now (later: use selected layer)
          const defaultLayer = layers.find((l) => l.name === 'Props & Details') || layers[0];

          if (defaultLayer) {
            // Place the object
            addObject({
              definitionId: selectedObjectId,
              layerId: defaultLayer.id,
              position: { x: worldPos.x, y: worldPos.y },
              rotation: 0,
              scale: { x: 1, y: 1 },
              variant: 0,
              opacity: 1,
              tint: 0xffffff,
              locked: false,
              visible: true,
              zIndex: objects.length,
            });
          }
        }
      }
    });

    // Mouse down for dragging
    canvas.addEventListener('mousedown', (e) => {
      if (e.button !== 0 || activeTool !== 'select' || selectedObjects.length === 0) return;

      const worldPos = pixiApp.getWorldMousePosition(e);

      // Check if we're clicking on a selected object
      const clickedSelectedObject = objects.find(
        (obj) =>
          selectedObjects.includes(obj.id) &&
          Math.sqrt(
            (obj.position.x - worldPos.x) ** 2 + (obj.position.y - worldPos.y) ** 2
          ) < 30
      );

      if (clickedSelectedObject) {
        dragStateRef.current = {
          isDragging: true,
          startPos: worldPos,
          objectPositions: new Map(
            selectedObjects.map((id) => {
              const obj = objects.find((o) => o.id === id);
              return [id, obj ? obj.position : { x: 0, y: 0 }];
            })
          ),
        };
      }
    });

    // Mouse move for dragging
    canvas.addEventListener('mousemove', (e) => {
      if (!dragStateRef.current.isDragging) return;

      const worldPos = pixiApp.getWorldMousePosition(e);
      const dx = worldPos.x - dragStateRef.current.startPos.x;
      const dy = worldPos.y - dragStateRef.current.startPos.y;

      // Update selected objects positions
      selectedObjects.forEach((id) => {
        const startPos = dragStateRef.current.objectPositions.get(id);
        if (startPos) {
          updateObject(id, {
            position: {
              x: startPos.x + dx,
              y: startPos.y + dy,
            },
          });
        }
      });
    });

    // Mouse up to end dragging
    canvas.addEventListener('mouseup', () => {
      dragStateRef.current.isDragging = false;
    });
  };

  return (
    <div className="relative w-full h-full overflow-hidden bg-bg-primary">
      <canvas
        ref={canvasRef}
        className="block"
        style={{ cursor: 'crosshair' }}
      />
    </div>
  );
};

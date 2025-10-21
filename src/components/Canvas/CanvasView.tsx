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
  const updatePerformance = useMapStore((state) => state.updatePerformance);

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

      // Setup performance monitoring
      pixiApp.onUpdate((deltaTime) => {
        const fps = Math.round(1 / deltaTime);
        updatePerformance({
          fps,
          lastFrameTime: deltaTime * 1000,
          objectCount: objects.length,
        });
      });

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

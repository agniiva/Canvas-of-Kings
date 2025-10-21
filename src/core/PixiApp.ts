/**
 * Main PixiJS Application
 * Manages the PixiJS renderer, stage, and core rendering loop
 */

import * as PIXI from 'pixi.js';
import { Camera } from './Camera';
import type { Vector2 } from '../types';

export interface PixiAppOptions {
  canvas: HTMLCanvasElement;
  width: number;
  height: number;
  backgroundColor?: number;
}

export class PixiApp {
  public app: PIXI.Application;
  public camera: Camera;
  public worldContainer: PIXI.Container;
  public uiContainer: PIXI.Container;

  private _isRunning: boolean = false;
  private _lastTime: number = 0;
  private _callbacks: Set<(deltaTime: number) => void> = new Set();

  constructor(options: PixiAppOptions) {
    // Create PixiJS application
    this.app = new PIXI.Application();

    // Initialize (async)
    this.init(options);

    // Create world container (for map objects, affected by camera)
    this.worldContainer = new PIXI.Container();
    this.worldContainer.sortableChildren = true;

    // Create UI container (for overlays, not affected by camera)
    this.uiContainer = new PIXI.Container();
    this.uiContainer.sortableChildren = true;

    // Add containers to stage
    this.app.stage.addChild(this.worldContainer);
    this.app.stage.addChild(this.uiContainer);

    // Initialize camera
    this.camera = new Camera(this.worldContainer, {
      position: { x: 100, y: 100 },
      zoom: 1.0,
    });

    // Setup input handlers
    this.setupInputHandlers();

    // Start render loop
    this.start();
  }

  /**
   * Initialize PixiJS application
   */
  private async init(options: PixiAppOptions): Promise<void> {
    await this.app.init({
      canvas: options.canvas,
      width: options.width,
      height: options.height,
      backgroundColor: options.backgroundColor || 0x0f1116,
      antialias: true,
      resolution: window.devicePixelRatio || 1,
      autoDensity: true,
    });
  }

  /**
   * Setup input handlers
   */
  private setupInputHandlers(): void {
    const canvas = this.app.canvas;
    let isMiddleMouseDown = false;
    let isRightMouseDown = false;

    // Prevent context menu on right-click
    canvas.addEventListener('contextmenu', (e) => {
      e.preventDefault();
    });

    // Mouse down - start pan
    canvas.addEventListener('mousedown', (e) => {
      if (e.button === 1 || e.button === 2) {
        // Middle or right mouse button
        isMiddleMouseDown = e.button === 1;
        isRightMouseDown = e.button === 2;
        this.camera.startDrag({ x: e.clientX, y: e.clientY });
        canvas.style.cursor = 'grabbing';
      }
    });

    // Mouse move - update pan
    canvas.addEventListener('mousemove', (e) => {
      if (isMiddleMouseDown || isRightMouseDown) {
        this.camera.updateDrag({ x: e.clientX, y: e.clientY });
      }
    });

    // Mouse up - end pan
    canvas.addEventListener('mouseup', (e) => {
      if (e.button === 1 || e.button === 2) {
        isMiddleMouseDown = false;
        isRightMouseDown = false;
        this.camera.endDrag();
        canvas.style.cursor = 'default';
      }
    });

    // Mouse leave - end pan
    canvas.addEventListener('mouseleave', () => {
      if (isMiddleMouseDown || isRightMouseDown) {
        isMiddleMouseDown = false;
        isRightMouseDown = false;
        this.camera.endDrag();
        canvas.style.cursor = 'default';
      }
    });

    // Mouse wheel - zoom
    canvas.addEventListener('wheel', (e) => {
      e.preventDefault();

      const delta = e.deltaY > 0 ? -1 : 1;
      const mousePos: Vector2 = {
        x: e.clientX,
        y: e.clientY,
      };

      this.camera.zoomStep(delta, mousePos);
    }, { passive: false });

    // Touch support for mobile
    let touchStartDistance: number = 0;
    let touchStartZoom: number = 1;

    canvas.addEventListener('touchstart', (e) => {
      if (e.touches.length === 2) {
        // Pinch zoom
        const touch1 = e.touches[0];
        const touch2 = e.touches[1];
        touchStartDistance = Math.hypot(
          touch2.clientX - touch1.clientX,
          touch2.clientY - touch1.clientY
        );
        touchStartZoom = this.camera.getState().zoom;
      } else if (e.touches.length === 1) {
        // Pan
        const touch = e.touches[0];
        this.camera.startDrag({ x: touch.clientX, y: touch.clientY });
      }
    });

    canvas.addEventListener('touchmove', (e) => {
      e.preventDefault();

      if (e.touches.length === 2) {
        // Pinch zoom
        const touch1 = e.touches[0];
        const touch2 = e.touches[1];
        const currentDistance = Math.hypot(
          touch2.clientX - touch1.clientX,
          touch2.clientY - touch1.clientY
        );

        const scale = currentDistance / touchStartDistance;
        const newZoom = touchStartZoom * scale;

        const centerX = (touch1.clientX + touch2.clientX) / 2;
        const centerY = (touch1.clientY + touch2.clientY) / 2;

        this.camera.setZoom(newZoom, { x: centerX, y: centerY });
      } else if (e.touches.length === 1) {
        // Pan
        const touch = e.touches[0];
        this.camera.updateDrag({ x: touch.clientX, y: touch.clientY });
      }
    }, { passive: false });

    canvas.addEventListener('touchend', () => {
      this.camera.endDrag();
    });
  }

  /**
   * Register update callback
   */
  onUpdate(callback: (deltaTime: number) => void): void {
    this._callbacks.add(callback);
  }

  /**
   * Unregister update callback
   */
  offUpdate(callback: (deltaTime: number) => void): void {
    this._callbacks.delete(callback);
  }

  /**
   * Start render loop
   */
  start(): void {
    if (this._isRunning) return;

    this._isRunning = true;
    this._lastTime = performance.now();

    this.app.ticker.add(this.update, this);
  }

  /**
   * Stop render loop
   */
  stop(): void {
    if (!this._isRunning) return;

    this._isRunning = false;
    this.app.ticker.remove(this.update, this);
  }

  /**
   * Main update loop
   */
  private update(): void {
    const currentTime = performance.now();
    const deltaTime = (currentTime - this._lastTime) / 1000; // Convert to seconds
    this._lastTime = currentTime;

    // Update camera
    this.camera.update(deltaTime);

    // Call registered callbacks
    this._callbacks.forEach((callback) => callback(deltaTime));
  }

  /**
   * Resize canvas
   */
  resize(width: number, height: number): void {
    this.app.renderer.resize(width, height);
  }

  /**
   * Get mouse position in world coordinates
   */
  getWorldMousePosition(event: MouseEvent): Vector2 {
    return this.camera.screenToWorld({
      x: event.clientX,
      y: event.clientY,
    });
  }

  /**
   * Clear world container
   */
  clearWorld(): void {
    this.worldContainer.removeChildren();
  }

  /**
   * Destroy application
   */
  destroy(): void {
    this.stop();
    this._callbacks.clear();
    this.app.destroy(true, { children: true, texture: true });
  }
}

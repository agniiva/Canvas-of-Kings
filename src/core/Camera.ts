/**
 * Camera System
 * Handles viewport pan, zoom, and smooth camera movements
 */

import * as PIXI from 'pixi.js';
import type { Vector2, CameraState, Bounds } from '../types';

export class Camera {
  private container: PIXI.Container;
  private state: CameraState;
  private isDragging: boolean = false;
  private dragStart: Vector2 = { x: 0, y: 0 };
  private velocity: Vector2 = { x: 0, y: 0 };
  private smoothing: number = 0.15;

  // Zoom settings
  private zoomLevels: number[] = [0.1, 0.25, 0.5, 0.75, 1.0, 1.5, 2.0, 3.0, 5.0];
  private minZoom: number = 0.1;
  private maxZoom: number = 5.0;

  constructor(container: PIXI.Container, initialState?: Partial<CameraState>) {
    this.container = container;

    this.state = {
      position: { x: 0, y: 0 },
      zoom: 1.0,
      bounds: { x: 0, y: 0, width: 10000, height: 10000 },
      ...initialState,
    };

    this.apply();
  }

  /**
   * Get current camera state
   */
  getState(): CameraState {
    return { ...this.state };
  }

  /**
   * Set camera position
   */
  setPosition(position: Vector2, smooth: boolean = false): void {
    if (smooth) {
      this.state.target = { ...position };
    } else {
      this.state.position = { ...position };
      this.constrainPosition();
      this.apply();
    }
  }

  /**
   * Pan camera by delta
   */
  pan(delta: Vector2): void {
    this.state.position.x += delta.x;
    this.state.position.y += delta.y;
    this.constrainPosition();
    this.apply();
  }

  /**
   * Set zoom level
   */
  setZoom(zoom: number, center?: Vector2): void {
    this.state.zoom = Math.max(this.minZoom, Math.min(this.maxZoom, zoom));

    // Zoom towards a specific point (usually mouse position)
    if (center) {
      const worldPosBefore = this.screenToWorld(center);
      this.apply();
      const worldPosAfter = this.screenToWorld(center);

      // Adjust position so the world position under cursor stays the same
      this.state.position.x -= (worldPosAfter.x - worldPosBefore.x);
      this.state.position.y -= (worldPosAfter.y - worldPosBefore.y);
    }

    this.constrainPosition();
    this.apply();
  }

  /**
   * Zoom in/out by steps
   */
  zoomStep(direction: number, center?: Vector2): void {
    const currentIndex = this.zoomLevels.reduce((closest, level, index) => {
      return Math.abs(level - this.state.zoom) < Math.abs(this.zoomLevels[closest] - this.state.zoom)
        ? index
        : closest;
    }, 0);

    const newIndex = Math.max(0, Math.min(this.zoomLevels.length - 1, currentIndex + direction));
    this.setZoom(this.zoomLevels[newIndex], center);
  }

  /**
   * Fit bounds in view
   */
  fitBounds(bounds: Bounds, padding: number = 50): void {
    const { width, height } = bounds;
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    const scaleX = (viewportWidth - padding * 2) / width;
    const scaleY = (viewportHeight - padding * 2) / height;
    const zoom = Math.min(scaleX, scaleY, this.maxZoom);

    this.setZoom(zoom);
    this.setPosition({
      x: -(bounds.x * zoom) + (viewportWidth - width * zoom) / 2,
      y: -(bounds.y * zoom) + (viewportHeight - height * zoom) / 2,
    });
  }

  /**
   * Reset camera to default
   */
  reset(): void {
    this.setZoom(1.0);
    this.setPosition({ x: 0, y: 0 });
  }

  /**
   * Convert screen coordinates to world coordinates
   */
  screenToWorld(screen: Vector2): Vector2 {
    return {
      x: (screen.x - this.state.position.x) / this.state.zoom,
      y: (screen.y - this.state.position.y) / this.state.zoom,
    };
  }

  /**
   * Convert world coordinates to screen coordinates
   */
  worldToScreen(world: Vector2): Vector2 {
    return {
      x: world.x * this.state.zoom + this.state.position.x,
      y: world.y * this.state.zoom + this.state.position.y,
    };
  }

  /**
   * Start drag operation
   */
  startDrag(screenPos: Vector2): void {
    this.isDragging = true;
    this.dragStart = { ...screenPos };
    this.velocity = { x: 0, y: 0 };
  }

  /**
   * Update drag operation
   */
  updateDrag(screenPos: Vector2): void {
    if (!this.isDragging) return;

    const delta = {
      x: screenPos.x - this.dragStart.x,
      y: screenPos.y - this.dragStart.y,
    };

    this.pan(delta);

    // Track velocity for momentum
    this.velocity = delta;
    this.dragStart = { ...screenPos };
  }

  /**
   * End drag operation
   */
  endDrag(): void {
    this.isDragging = false;

    // Apply momentum
    const momentumFactor = 0.95;
    const minVelocity = 0.1;

    const applyMomentum = () => {
      if (Math.abs(this.velocity.x) < minVelocity && Math.abs(this.velocity.y) < minVelocity) {
        return;
      }

      this.pan(this.velocity);
      this.velocity.x *= momentumFactor;
      this.velocity.y *= momentumFactor;

      requestAnimationFrame(applyMomentum);
    };

    if (Math.abs(this.velocity.x) > minVelocity || Math.abs(this.velocity.y) > minVelocity) {
      applyMomentum();
    }
  }

  /**
   * Update camera (smooth movements)
   */
  update(_deltaTime: number): void {
    // Smooth pan to target
    if (this.state.target) {
      const dx = this.state.target.x - this.state.position.x;
      const dy = this.state.target.y - this.state.position.y;
      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance < 0.5) {
        this.state.position = { ...this.state.target };
        this.state.target = undefined;
      } else {
        this.state.position.x += dx * this.smoothing;
        this.state.position.y += dy * this.smoothing;
      }

      this.constrainPosition();
      this.apply();
    }
  }

  /**
   * Constrain camera position to bounds
   */
  private constrainPosition(): void {
    if (!this.state.bounds) return;

    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const worldWidth = this.state.bounds.width * this.state.zoom;
    const worldHeight = this.state.bounds.height * this.state.zoom;

    // Allow some over-panning
    const margin = 200;

    this.state.position.x = Math.max(
      -worldWidth + margin,
      Math.min(viewportWidth - margin, this.state.position.x)
    );

    this.state.position.y = Math.max(
      -worldHeight + margin,
      Math.min(viewportHeight - margin, this.state.position.y)
    );
  }

  /**
   * Apply camera state to container
   */
  private apply(): void {
    this.container.position.set(this.state.position.x, this.state.position.y);
    this.container.scale.set(this.state.zoom, this.state.zoom);
  }

  /**
   * Get visible bounds in world coordinates
   */
  getVisibleBounds(): Bounds {
    const topLeft = this.screenToWorld({ x: 0, y: 0 });
    const bottomRight = this.screenToWorld({
      x: window.innerWidth,
      y: window.innerHeight,
    });

    return {
      x: topLeft.x,
      y: topLeft.y,
      width: bottomRight.x - topLeft.x,
      height: bottomRight.y - topLeft.y,
    };
  }

  /**
   * Check if point is visible
   */
  isVisible(point: Vector2, margin: number = 0): boolean {
    const bounds = this.getVisibleBounds();
    return (
      point.x >= bounds.x - margin &&
      point.x <= bounds.x + bounds.width + margin &&
      point.y >= bounds.y - margin &&
      point.y <= bounds.y + bounds.height + margin
    );
  }
}

/**
 * Layer System
 * Manages layer rendering, visibility, and z-ordering
 */

import * as PIXI from 'pixi.js';
import type { Layer, BlendMode } from '../types';

export class LayerSystem {
  private containers: Map<string, PIXI.Container> = new Map();
  private worldContainer: PIXI.Container;

  constructor(worldContainer: PIXI.Container) {
    this.worldContainer = worldContainer;
  }

  /**
   * Create or update a layer container
   */
  updateLayer(layer: Layer): void {
    let container = this.containers.get(layer.id);

    if (!container) {
      container = new PIXI.Container();
      container.sortableChildren = true;
      this.containers.set(layer.id, container);
      this.worldContainer.addChild(container);
    }

    // Update properties
    container.visible = layer.visible;
    container.alpha = layer.opacity;
    container.zIndex = layer.zIndex;

    // Set blend mode
    container.blendMode = this.getPixiBlendMode(layer.blendMode) as PIXI.BLEND_MODES;

    // Sort world container by zIndex
    this.worldContainer.sortChildren();
  }

  /**
   * Remove a layer
   */
  removeLayer(layerId: string): void {
    const container = this.containers.get(layerId);
    if (container) {
      this.worldContainer.removeChild(container);
      container.destroy({ children: true });
      this.containers.delete(layerId);
    }
  }

  /**
   * Get layer container
   */
  getLayerContainer(layerId: string): PIXI.Container | undefined {
    return this.containers.get(layerId);
  }

  /**
   * Clear all layers
   */
  clearAllLayers(): void {
    this.containers.forEach((container) => {
      this.worldContainer.removeChild(container);
      container.destroy({ children: true });
    });
    this.containers.clear();
  }

  /**
   * Update all layers
   */
  updateAllLayers(layers: Layer[]): void {
    // Remove containers that no longer have a layer
    const layerIds = new Set(layers.map((l) => l.id));
    this.containers.forEach((_, id) => {
      if (!layerIds.has(id)) {
        this.removeLayer(id);
      }
    });

    // Update or create containers
    layers.forEach((layer) => this.updateLayer(layer));
  }

  /**
   * Convert blend mode to PixiJS blend mode
   */
  private getPixiBlendMode(blendMode: BlendMode): string {
    switch (blendMode) {
      case 'normal':
        return 'normal';
      case 'add':
        return 'add';
      case 'multiply':
        return 'multiply';
      case 'screen':
        return 'screen';
      default:
        return 'normal';
    }
  }

  /**
   * Get all layer IDs in render order (bottom to top)
   */
  getLayerOrder(): string[] {
    return Array.from(this.containers.entries())
      .sort((a, b) => a[1].zIndex - b[1].zIndex)
      .map(([id]) => id);
  }
}

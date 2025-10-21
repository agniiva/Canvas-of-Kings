/**
 * Object Renderer
 * Handles rendering of map objects (buildings, trees, props, etc.)
 */

import * as PIXI from 'pixi.js';
import { PixiApp } from '../../core/PixiApp';
import { LayerSystem } from '../../systems/LayerSystem';
import type { MapObject } from '../../types';

export class ObjectRenderer {
  private layerSystem: LayerSystem;
  private sprites: Map<string, PIXI.Container> = new Map();

  constructor(_pixiApp: PixiApp, layerSystem: LayerSystem) {
    this.layerSystem = layerSystem;
  }

  /**
   * Update all objects
   */
  updateObjects(objects: MapObject[]): void {
    const objectIds = new Set(objects.map((o) => o.id));

    // Remove sprites for objects that no longer exist
    this.sprites.forEach((_sprite, id) => {
      if (!objectIds.has(id)) {
        this.removeObject(id);
      }
    });

    // Update or create sprites
    objects.forEach((obj) => this.updateObject(obj));
  }

  /**
   * Update or create a single object
   */
  private updateObject(object: MapObject): void {
    let container = this.sprites.get(object.id);

    if (!container) {
      container = this.createObjectSprite(object);
      this.sprites.set(object.id, container);

      // Add to layer
      const layerContainer = this.layerSystem.getLayerContainer(object.layerId);
      if (layerContainer) {
        layerContainer.addChild(container);
      }
    }

    // Update transform
    container.position.set(object.position.x, object.position.y);
    container.rotation = object.rotation;
    container.scale.set(object.scale.x, object.scale.y);
    container.alpha = object.opacity;
    container.visible = object.visible;
    container.zIndex = object.zIndex;
    container.tint = object.tint || 0xffffff;

    // Update interactivity
    container.eventMode = object.locked ? 'none' : 'static';
  }

  /**
   * Create sprite for object
   */
  private createObjectSprite(_object: MapObject): PIXI.Container {
    const container = new PIXI.Container();
    container.sortableChildren = true;

    // For now, create a simple placeholder using Graphics
    // Later, this will load actual textures based on object.definitionId
    const graphics = new PIXI.Graphics();

    // Draw a simple shape based on object type
    // This is a placeholder - real implementation will use textures
    graphics.beginFill(0x8b7355);
    graphics.drawRect(-25, -40, 50, 80);
    graphics.endFill();

    // Draw roof (simple triangle)
    graphics.beginFill(0x6b5d52);
    graphics.moveTo(-30, -40);
    graphics.lineTo(0, -60);
    graphics.lineTo(30, -40);
    graphics.closePath();
    graphics.endFill();

    container.addChild(graphics);

    // Make interactive for selection
    container.eventMode = 'static';
    container.cursor = 'pointer';

    return container;
  }

  /**
   * Remove object sprite
   */
  private removeObject(objectId: string): void {
    const sprite = this.sprites.get(objectId);
    if (sprite) {
      sprite.parent?.removeChild(sprite);
      sprite.destroy({ children: true });
      this.sprites.delete(objectId);
    }
  }

  /**
   * Clear all objects
   */
  clearAll(): void {
    this.sprites.forEach((sprite) => {
      sprite.parent?.removeChild(sprite);
      sprite.destroy({ children: true });
    });
    this.sprites.clear();
  }

  /**
   * Get sprite by object ID
   */
  getSprite(objectId: string): PIXI.Container | undefined {
    return this.sprites.get(objectId);
  }
}

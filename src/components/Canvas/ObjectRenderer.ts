/**
 * Object Renderer
 * Handles rendering of map objects (buildings, trees, props, etc.)
 */

import * as PIXI from 'pixi.js';
import { PixiApp } from '../../core/PixiApp';
import { LayerSystem } from '../../systems/LayerSystem';
import type { MapObject, ObjectDefinition } from '../../types';

export class ObjectRenderer {
  private layerSystem: LayerSystem;
  private sprites: Map<string, PIXI.Container> = new Map();
  private objectDefinitions: Map<string, ObjectDefinition> = new Map();

  constructor(_pixiApp: PixiApp, layerSystem: LayerSystem) {
    this.layerSystem = layerSystem;
  }

  /**
   * Set object definitions
   */
  setObjectDefinitions(definitions: Map<string, ObjectDefinition>): void {
    this.objectDefinitions = definitions;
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
  private createObjectSprite(object: MapObject): PIXI.Container {
    const container = new PIXI.Container();
    container.sortableChildren = true;

    // Get object definition
    const definition = this.objectDefinitions.get(object.definitionId);

    if (definition && definition.emoji) {
      // Create emoji text
      const text = new PIXI.Text({
        text: definition.emoji,
        style: {
          fontSize: 40,
          align: 'center',
        },
      });

      // Center the text
      text.anchor.set(definition.pivot.x, definition.pivot.y);

      container.addChild(text);

      // Add selection circle (hidden by default)
      const selectionCircle = new PIXI.Graphics();
      selectionCircle.circle(0, -definition.height * (1 - definition.pivot.y) / 2, definition.width / 2);
      selectionCircle.stroke({ width: 2, color: 0x667eea, alpha: 0 });
      selectionCircle.name = 'selectionCircle';
      container.addChild(selectionCircle);

    } else {
      // Fallback: simple placeholder
      const graphics = new PIXI.Graphics();
      graphics.beginFill(0x8b7355);
      graphics.drawRect(-25, -40, 50, 80);
      graphics.endFill();
      container.addChild(graphics);
    }

    // Store object ID for later reference
    container.name = object.id;

    // Make interactive for selection
    container.eventMode = 'static';
    container.cursor = 'pointer';
    container.hitArea = definition
      ? new PIXI.Circle(0, -definition.height * (1 - definition.pivot.y) / 2, definition.width / 2)
      : new PIXI.Rectangle(-25, -40, 50, 80);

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

  /**
   * Highlight object (selection)
   */
  highlightObject(objectId: string, highlight: boolean): void {
    const sprite = this.sprites.get(objectId);
    if (sprite) {
      const selectionCircle = sprite.getChildByName('selectionCircle') as PIXI.Graphics;
      if (selectionCircle) {
        selectionCircle.alpha = highlight ? 1 : 0;
      }
    }
  }

  /**
   * Highlight multiple objects
   */
  highlightObjects(objectIds: string[]): void {
    // Unhighlight all first
    this.sprites.forEach((_, id) => this.highlightObject(id, false));

    // Highlight selected
    objectIds.forEach((id) => this.highlightObject(id, true));
  }
}

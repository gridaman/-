// Cozy Room — bootstrap + integration.
import * as THREE from 'three';
import { createRenderPipeline } from './core/renderer.js';
import { TextureLibrary, setMaxAnisotropy } from './world/textures.js';
import { createMaterials } from './world/materials.js';
import kit from './world/kit.js';
import { buildRoom } from './world/room.js';
import { setupLighting } from './world/lighting.js';
import { buildFurniture } from './world/furniture.js';
import { buildDecor } from './world/decor.js';
export function createRoom(canvas){
const quality='med'
const pipeline = createRenderPipeline({ canvas, quality: ['high', 'med', 'low'].includes(quality) ? quality : 'high', forceQuality: false });
const { renderer, scene, camera } = pipeline;
setMaxAnisotropy(pipeline.maxAniso);
pipeline.setSize(window.innerWidth, window.innerHeight);

const texLib = new TextureLibrary();
const materials = createMaterials(texLib);

const ctx = {
  scene, camera, renderer, pipeline: pipeline, renderPipeline: pipeline, quality: pipeline.quality,
  materials, kit, THREE,
  textureLib: texLib,
  texture: (name, opts) => texLib.get(name, opts),
  slots: {},
  colliders: [], interactables: [], updatables: [],
  collectibleSpots: [],
  app: {},
  time: 0,
  addColliderBox(box) { this.colliders.push(box); },
  registerInteract(object, data) {
    const item = { object, enabled: true, ...data };
    this.interactables.push(item);
    return item;
  },
  onFrame(fn) { this.updatables.push(fn); },
  toast(msg) { this.game?.toast?.(msg); },
  refreshMoodLabel() { this.game?.refreshMood?.(); }
};


// lighting first: builders register fixtures / read mood
setupLighting(ctx);
pipeline.scene = scene;


const contactTex = texLib.get('contact').map;
ctx.addContactShadow = (x, z, w, d, opacity = 0.32, y = 0.007) => {
  const m = kit.contactShadow(contactTex, w, d, x, z, opacity, y);
  m.userData.noOutline = true; m.layers.set(1);
  scene.add(m);
  return m;
};

// world
buildRoom(ctx);
// re-apply current mood sky (room registered backdrop materials after lighting init)
ctx.mood.set('golden', true);
buildFurniture(ctx);
buildDecor(ctx);

return ctx
}

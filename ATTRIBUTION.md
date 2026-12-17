The outdoor scene in dist/trail.js, its assets, and parts of dist/index.html are adapted from Anand Inbasekaran’s The Wild Between.
https://github.com/anandin/the-wild-between/tree/001ecddebd9a5ed64cfadcccde0daf9342397a1b

See dist/WILD-LICENSE.txt (MIT) and dist/assets/quaternius-nature/LICENSE.txt (CC0). The original cottage meshes, terrain, player, lighting, animation, and shaders are integrated with the library by adapting placement, transforms, input, and display. The sentence landscapes share this renderer, original player, terrain mesh, animated lake and vegetation. Rebuild dist/app.js with npm run build.

The previous room source, no longer used in the build, was adapted from kiuckhuang’s Cozy Room, MIT, with its license in dist/COZY-LICENSE.txt.
https://github.com/kiuckhuang/cozy-room/tree/92816c185f0454721ba20f9ee13d923faea4e56d

Book buildings, interiors and sentence-world props in dist/kit2 are from Kay Lousberg's KayKit packs, all CC0 (licence files inside each folder):
- Medieval Hexagon Pack 1.0 (kit2/medieval) https://github.com/KayKit-Game-Assets/KayKit-Medieval-Hexagon-Pack-1.0
- Space Base Bits 1.0 (kit2/space) https://github.com/KayKit-Game-Assets/KayKit-Space-Base-Bits-1.0
- City Builder Bits 1.0 (kit2/city) https://github.com/KayKit-Game-Assets/KayKit-City-Builder-Bits-1.0
- Furniture Bits 1.0 (kit2/furniture) https://github.com/KayKit-Game-Assets/KayKit-Furniture-Bits-1.0
- Halloween Bits 1.0 (kit2/halloween) https://github.com/KayKit-Game-Assets/KayKit-Halloween-Bits-1.0
- Dungeon Remastered 1.0 (kit2/dungeon) https://github.com/KayKit-Game-Assets/KayKit-Dungeon-Remastered-1.0
- Restaurant Bits 1.0 (kit2/restaurant) https://github.com/KayKit-Game-Assets/KayKit-Restaurant-Bits-1.0
- Character Pack: Adventurers 1.0 (kit2/chars, the walking avatar and its animations) https://github.com/KayKit-Game-Assets/KayKit-Character-Pack-Adventures-1.0

Archive room furniture and lighting in dist/ph are from Poly Haven, CC0 (dist/ph/LICENSE.txt), 1k glTF: painted_wooden_shelves, Shelf_01, painted_wooden_table, painted_wooden_chair_01, Rockingchair_01, ArmChair_01, desk_lamp_arm_01, Lantern_01, hanging_picture_frame_01, hanging_picture_frame_02, fancy_picture_frame_01, book_encyclopedia_set_01, potted_plant_04, and the HDRI kloofendal_48d_partly_cloudy_puresky (1k). https://polyhaven.com

three.js r128 examples (MIT, dist/THREE-LICENSE.txt), https://github.com/mrdoob/three.js/tree/r128/examples:
- shaders/FXAAShader.js (NVIDIA FXAA, final anti-aliasing pass in trail.js)
- loaders/RGBELoader.js with PMREMGenerator (image-based lighting of the archive room, as in webgl_loader_gltf)
- objects/Sky.js (webgl_shaders_sky, Preetham sky) and objects/Water.js with textures/waternormals.jpg (webgl_shaders_ocean) in dist/assets/examples
- the sky gradient shader of webgl_lights_hemisphere, the sprite clouds of webgl_points_sprites (textures/sprites snowflake1-3, spark1, disc) and the coloured points of webgl_buffergeometry_points, adapted in dist/dream.js

Sentence reading uses intfloat/multilingual-e5-small (MIT) through transformers.js 3.7.6 (Apache-2.0, dist/ai/TRANSFORMERS-LICENSE.txt), run entirely in the browser. The vocabulary was pruned to Korean and Latin tokens and the model split into three parts for hosting. Anchor vectors in dist/ai/anchors.json are generated from lexicon.js with npm run anchors.

Bibliographic data and descriptions are fetched on demand from Open Library, Google Books and Korean Wikipedia. Wikipedia extracts link to the contributing article, CC BY-SA 4.0, https://creativecommons.org/licenses/by-sa/4.0/. Text may be shortened.

The generated height data in height.js comes from the Three.js r170 terrain example, adapted to use a local per-sentence seed. See dist/THREE-LICENSE.txt (MIT).
https://github.com/mrdoob/three.js/blob/r170/examples/webgl_geometry_terrain.html

## Interface polish

- UI styling (`dist/ui.css`) follows the unslop skill by Damir Sokolovsky (@heydamir), https://github.com/heydamir/unslop, CC BY 4.0.
- Pretendard font by Kil Hyung-jin, SIL Open Font License 1.1, served from jsDelivr.

## Poly Haven — book emblems (CC0)
The giant objects beside each book's house, in its archive room and in sentence worlds, from https://polyhaven.com (CC0 1.0): vintage_suitcase, seadogs_compass, magnifying_glass_01, chemistry_set, vintage_pocket_watch, vintage_grandfather_clock_01, strawberry_chocolate_cake, marble_bust_01, Ukulele_01, Camera_01, vintage_oil_lamp, spinning_wheel_01, lambis_shell, bronze_whale_statue, vintage_binocular, postcard_set_01, lightbulb_01, classic_laptop, alarm_clock_01, kite_shield, horse_statue_01, tea_set_01, watering_can_metal_01, lion_head, rubber_duck_toy, concrete_cat_statue, carved_wooden_elephant, filmstrip_projector_8mm, standing_chalkboard_01. Files in `dist/ph/`.

## three.js RoomEnvironment (MIT)
`dist/assets/examples/environments/RoomEnvironment.js` from three.js r128 (MIT), used for the village's image-based lighting as in the three.js glTF examples.

## Keyframe animation
`dist/motion.js` follows the three.js `webgl_animation_keyframes` example (AnimationMixer + KeyframeTracks). Flags and birds are geometry built in code; no model from that example is used.

## three.js example models
From the three.js repository (`examples/models/gltf`), stored in `dist/assets/three-models/`:
- `Parrot.glb`, `Flamingo.glb`, `Stork.glb`, `Horse.glb`: models by mirada from ROME "3 Dreams of Black" (http://ro.me), CC BY-NC-SA 3.0. Used here non-commercially.
- `SheenChair.glb`: Sheen Chair by Wayfair, from the Khronos glTF Sample Models, CC BY 4.0.

# Heart model: attribution

The 3D heart in the patient simulator (`heart.bin`, `heart.json`) is adapted from BodyParts3D. It is licensed under [CC BY 4.0](LICENSE), like its source. The rest of the simulator is under the Apache License 2.0.

## BodyParts3D

BodyParts3D, © The Database Center for Life Science, licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

- License: <https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html> (updated 2025-02-27)
- Dataset: <https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html>
- Source geometry: `isa_BP3D_4.0_obj_99.zip`, BodyParts3D 4.0.
- Publication: Mitsuhashi et al. (2009), BodyParts3D: 3D structure database for anatomical concepts. <https://doi.org/10.1093/nar/gkn613>

BodyParts3D represents an adult male reference anatomy based on TARO MRI and anatomical illustration refinements. It is not a complete model of every human structure or variation.

## The copy this model was made from

The npm package `@dagno/anatomy-model` 0.1.2 (CC BY 4.0), which carries the BodyParts3D model as prepared by [Human Atlas](https://github.com/vinaysingh-05/human-atlas), commit `f5d5b74`. Its changes to the source, as its own attribution lists them:

- Axes and units converted from millimetres and Z-up to metres and Y-up.
- The model translated so its feet rest at the origin.
- Each mesh simplified with meshoptimizer within a 0.2% relative error.
- Normals quantized to signed 16-bit.
- Meshes packed into binary chunks, and grouped into display systems.
- Dagno changed only the manifest: each chunk entry lists its gzip file by a relative name. The geometry is unchanged.

## Changes made for the simulator

Made by `build_heart.py` in this folder:

- Kept only the heart and the stumps of its great vessels: the ventricle wall, both atria, the aorta, the pulmonary arteries and veins, the venae cavae, the coronary arteries and cardiac veins, the mitral and aortic valves, and the left ventricle's papillary muscles. The inferior vena cava and descending aorta are cut short below the heart.
- Moved the heart to the origin and scaled it to 40 units per metre.
- Re-encoded the meshes: 32-bit positions, 8-bit normals, 16-bit indices.
- Added two values to each vertex, worked out from the geometry: how close it lies to the LAD branches past a proximal blockage (used to draw the muscle that loses its blood), and a tag for the inner wall, for the arteries past the blockage, and for how far each mitral leaflet point sits from the valve ring.

At run time the simulator moves and recolors this geometry to show disease: the heartbeat, the starved and dead muscle after an LAD blockage, the clot and the stent, the mitral leaflet bulging into the atrium, the leak, and the repair ring. The clot, stent, leak jet and ring are drawn by the simulator and are not part of BodyParts3D.

This model is an educational and visual reference, not a clinical tool.

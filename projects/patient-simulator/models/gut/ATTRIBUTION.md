# Bowel model: attribution

The 3D bowel in the patient simulator (`gut.bin`, `gut.json`) is adapted from BodyParts3D. It is licensed under [CC BY 4.0](LICENSE), like its source. The rest of the simulator is under the Apache License 2.0.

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

Made by `build_gut.py` in this folder:

- Kept only the bowel and what it hangs from: the stomach, the duodenum, the jejunum and ileum, the appendix, the colon and rectum, the small bowel mesentery, and the superior and inferior mesenteric arteries and veins with their main branches.
- Merged duplicate vertices, and thinned the mesentery sheet by merging vertices on a 2.2 mm grid.
- Put the small bowel and colon segments in order end to end and traced a center line through each, so every vertex knows how far along the bowel it sits.
- Split long triangles in the descending colon, sigmoid, rectum and last stretch of ileum, so these parts can bend without folding flat.
- Moved the model to the origin and scaled it to 20 units per metre.
- Re-encoded the meshes: 32-bit positions, 16-bit indices, and the center line point for each vertex.
- Added three values to each vertex, worked out from the geometry: how strongly it turns with a midgut twist, how much it loses its blood supply then, and whether it belongs to the sigmoid loop.

At run time the simulator moves and recolors this geometry to show disease: the midgut turning around its artery and vein, the sigmoid loop swelling and twisting on its base, the ileum telescoping into the colon, the bowel darkening as it loses its blood, and the removed segments after surgery. The waves of bowel movement are drawn by the simulator. None of these changes come from BodyParts3D.

This model is an educational and visual reference, not a clinical tool.

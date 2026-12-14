# Whole-body model: attribution

The 3D body in the patient simulator (`body.bin`, `body.json`) is adapted from BodyParts3D. It is licensed under [CC BY 4.0](LICENSE), like its source. The rest of the simulator is under the Apache License 2.0.

## BodyParts3D

BodyParts3D, © The Database Center for Life Science, licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

- License: <https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html> (updated 2025-02-27)
- Dataset: <https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html>
- Source geometry: `isa_BP3D_4.0_obj_99.zip`, BodyParts3D 4.0.
- Publication: Mitsuhashi et al. (2009), BodyParts3D: 3D structure database for anatomical concepts. <https://doi.org/10.1093/nar/gkn613>

BodyParts3D represents an adult male reference anatomy based on TARO MRI and anatomical illustration refinements. It is not a complete model of every human structure or variation.

## The copy this model was made from

The npm package `@dagno/anatomy-model` 0.1.2 (CC BY 4.0), which carries the BodyParts3D model as prepared by [Human Atlas](https://github.com/vinaysingh-05/human-atlas), commit `f5d5b74`. Its own changes to the source are listed in the [heart model's attribution](../heart/ATTRIBUTION.md#the-copy-this-model-was-made-from).

## Changes made for the simulator

Made by `build_body.py` in this folder:

- Kept the skin outline, skeleton, major vessels, brain and its vessels, pituitary, eyes, airway, heart, thymus, digestive organs, kidneys, adrenals, bladder and testes, and the large muscle groups. Left out the external genitals, so one outline serves every patient.
- Merged the parts into 39 meshes grouped by body region, simplified them, and re-encoded them: 32-bit positions, 8-bit normals, 16-bit indices.
- Tagged each mesh with the body regions the simulator lights up (for example `lungs`, `colon`, `brain`).

Some organs are missing from the source or are male only, so the script draws them. These are the simulator's own shapes, not BodyParts3D geometry:

- The lungs and the liver: smooth surfaces grown around the real airway tree and hepatic vessels.
- The spinal cord: a tube run down the real spinal canal.
- The sigmoid colon: a tube joining the real descending colon to the real rectum.
- The thyroid, the uterus and the ovaries: shaped and placed by hand.

At run time the simulator colors and animates this geometry to show where a disease is and how far it has gone. That coloring is not part of BodyParts3D.

This model is an educational and visual reference, not a clinical tool.

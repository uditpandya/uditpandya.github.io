# Whole-body model: attribution

The 3D bodies in the patient simulator (`anatomy-male.glb`, `anatomy-female.glb`) are the models from the npm package `open-anatomy-3d` 0.1.0, copied unchanged. They are licensed under [CC BY 4.0](LICENSE), like their sources. The rest of the simulator is under the Apache License 2.0.

## Credit line

> Anatomy: BodyParts3D © The Database Center for Life Science (CC BY 4.0); female organs: Human Reference Atlas 3D Reference Organs, HuBMAP (CC BY 4.0); female body: MakeHuman (CC0). Modified by open-anatomy-3d (https://github.com/MervinR07/open-anatomy-3d), CC BY 4.0.

## Sources

- **open-anatomy-3d 0.1.0.** <https://github.com/MervinR07/open-anatomy-3d>. Models and catalog under CC BY 4.0, code under MIT. The package's own `ATTRIBUTION.md` lists how it built the models: BodyParts3D meshes grouped into named structures, simplified with meshoptimizer, converted to metres with Y up, and compressed with `EXT_meshopt_compression`; the female body fitted from a MakeHuman base with the HuBMAP female organs added.
- **BodyParts3D 4.0**, © The Database Center for Life Science, CC BY 4.0. <https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html>. Publication: Mitsuhashi et al. (2009), BodyParts3D: 3D structure database for anatomical concepts. <https://doi.org/10.1093/nar/gkn613>
- **Human Reference Atlas 3D Reference Organ Set, united female v1.10**, HuBMAP, Indiana University, CC BY 4.0. Used in the female model for the breast tissue, uterus, ovaries, fallopian tubes and vagina.
- **MakeHuman**, CC0 1.0. The female skin surface.

## Changes made for the simulator

`anatomy-male.glb` and `anatomy-female.glb` are not modified. `anatomy-male-lite.glb` and `anatomy-female-lite.glb`, which phones load, are made from them by `tools/lite_body.mjs`: every named structure is kept, with fewer triangles and recomputed surface directions. At run time the simulator:

- Colours each structure, gives the organs a disease touches a glossy tissue material, and dims the rest. It darkens and lights those organs to show how much harm has been done and cools them as treatment works.
- Hides the muscles, the smaller vessels and the nerves unless a condition involves them, and draws the skeleton and the skin as faint shells.
- Scales the heart and the lungs in time with the simulated heart rate and breathing.
- Leaves out a small cluster of stray triangles in the larynx mesh that sits well below the larynx and showed as strips across the chest. Only the larynx is trimmed this way.
- Adds a thyroid marker, two small lobes and a bridge placed below the larynx and in front of the trachea, because the source model has no thyroid. This marker is the simulator's own shape, not anatomical data, and is only drawn for thyroid conditions.

Every patient is shown on one of two adult reference bodies, chosen by the patient's sex. Children and newborns are shown on the adult body.

This model is an educational and visual reference, not a clinical tool.

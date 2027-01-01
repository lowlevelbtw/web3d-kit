# Blender → Web3D Studio

Export the selected parts of a product as a single static `.glb` at the current frame. The optional [Python add-on](web3d_export.py) calls Blender's bundled glTF 2.0 exporter. It runs locally and does not upload files. Tested in background mode on Blender 4.3.2 and 5.2.6 LTS for Windows.

## Install once

1. In Blender 4.3 or later, open **Edit → Preferences → Add-ons**.
2. In the top-right menu choose **Install from Disk** and select `web3d_export.py`. Enable **Web3D Kit GLB Export** if needed. Leave `smoke.py` out of the installation.
3. Check that **File → Export → Web3D Kit (.glb)** appears. See [Blender's single-file add-on instructions](https://docs.blender.org/manual/en/5.0/editors/preferences/addons.html) for the menu location.

## Export a product

1. In a copy of your scene, check [scale, UVs and materials](../../docs/guide.md). Use Principled BSDF with PNG or JPEG textures. Bake procedural textures ahead of time.
2. Set the timeline to the desired frame. In **Object Mode**, select just the meshes to share. Keep each moving part separate. Prefix the names of objects you want to recolor with `Paint`, for example `PaintCase`. If none have this prefix, Studio tints the entire product.
3. Choose **File → Export → Web3D Kit (.glb)**. Pick a new filename such as `product.glb` in an existing local folder. The exporter refuses to overwrite an existing file. Keep private client files outside a public repository.
4. Run [the starter](../../README.md#run-locally) and open [Studio](http://127.0.0.1:4173/web3d-starter/studio/). Drop the GLB onto the viewer. Check the framing and materials, then download the site ZIP if you have permission to distribute the model.

## What travels with the file

The exporter applies modifiers for export, converts to Y-up, and requires a self-contained GLB of at most 32 MiB. It omits animations, skins, morph targets, custom properties, cameras and lights. Convert instances and complex rigs to plain meshes in a working copy before export. Studio performs additional checks on geometry, texture sizes and supported features.

**Review before sharing.** Object, mesh, material, scene and image names can remain in a GLB. Embedded images can contain metadata. Check all exported geometry, textures, names and usage rights before distribution. The [project license](../../LICENSE) covers the original add-on code. Blender has [its own license](https://www.blender.org/about/license/). You remain responsible for rights to the assets you export.

## Verify in a clean Blender process

From the repository root with Blender on your path, run

```sh
blender --background --factory-startup --disable-autoexec --offline-mode --python-exit-code 1 --python integrations/blender/smoke.py
```

The test creates temporary meshes and a packed texture, checks single and multiple selection, an animated transform, modifier output, excluded data and overwrite protection, then unregisters the add-on. Expect three deliberate error reports for empty selection, mixed selection and an existing filename. Look for the final `PASS` line and exit code 0.

To also inspect the generated two-part sample, append `-- sample.glb` to the Blender command in an empty working directory or choose an unused local path. Then run `node scripts/glb.mjs inspect sample.glb` from the repository root, adjusting the file path as needed.

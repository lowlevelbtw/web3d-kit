# SPDX-License-Identifier: MIT
"""Export selected static meshes to a self-contained GLB for Web3D Kit."""

import json
import struct
from pathlib import Path
from tempfile import TemporaryDirectory

import bpy
from bpy.props import StringProperty
from bpy_extras.io_utils import ExportHelper

bl_info = {
    "name": "Web3D Kit GLB Export",
    "author": "mkostoev10-hue",
    "version": (1, 3, 0),
    "blender": (4, 3, 0),
    "location": "File > Export > Web3D Kit (.glb)",
    "description": "Export selected meshes as one static model for Web3D Studio",
    "category": "Import-Export",
}


def _read_export(source, names):
    if source.stat().st_size > 32 * 1024 * 1024:
        raise ValueError("Studio accepts up to 32 MiB. Reduce textures or geometry.")
    data = source.read_bytes()
    magic, version, size, length, kind = struct.unpack_from("<4sIII4s", data)
    if (magic, version, size, kind) != (b"glTF", 2, len(data), b"JSON"):
        raise ValueError("Blender did not produce a GLB 2.0 file.")
    model = json.loads(data[20:20 + length])
    nodes = model.get("nodes", [])
    if (
        len(nodes) != len(names)
        or {obj.get("name") for obj in nodes} != names
        or any("mesh" not in obj for obj in nodes)
        or model.get("animations") or model.get("skins") or model.get("cameras")
    ):
        raise ValueError("Export needs one static mesh per selected object. Check parents and instances.")
    if any("uri" in buf for buf in model.get("buffers", [])) or any(
        "uri" in image or "bufferView" not in image
        or image.get("mimeType") not in {"image/png", "image/jpeg"}
        for image in model.get("images", [])
    ):
        raise ValueError("Use embedded PNG or JPEG textures only.")
    return data


class WEB3D_OT_export(bpy.types.Operator, ExportHelper):
    """Save a new GLB from the selected meshes at the current frame"""

    bl_idname = "export_scene.web3d_glb"
    bl_label = "Export Web3D Kit GLB"
    filename_ext = ".glb"
    filter_glob: StringProperty(default="*.glb", options={"HIDDEN"})
    check_existing: bpy.props.BoolProperty(default=False, options={"HIDDEN"})

    def execute(self, context):
        objects = context.selected_objects
        if context.mode != "OBJECT" or not objects or any(obj.type != "MESH" for obj in objects):
            self.report({"ERROR"}, "In Object Mode, select only the meshes to export.")
            return {"CANCELLED"}
        names = {obj.name for obj in objects}
        if not self.filepath or Path(self.filepath).suffix.lower() != ".glb":
            self.report({"ERROR"}, "Choose a new filename ending in .glb.")
            return {"CANCELLED"}
        target = Path(bpy.path.abspath(self.filepath))
        if target.exists():
            self.report({"ERROR"}, "File already exists. Choose a new filename.")
            return {"CANCELLED"}

        try:
            # Validate the staged GLB before creating anything at the requested path.
            with TemporaryDirectory(prefix="web3d-") as folder:
                staged = Path(folder) / "model.glb"
                result = bpy.ops.export_scene.gltf(
                    filepath=str(staged),
                    export_format="GLB",
                    use_selection=True,
                    use_active_scene=True,
                    export_yup=True,
                    export_apply=True,
                    export_current_frame=True,
                    export_hierarchy_flatten_objs=True,
                    export_animations=False,
                    export_skins=False,
                    export_morph=False,
                    export_extras=False,
                    export_cameras=False,
                    export_lights=False,
                    export_draco_mesh_compression_enable=False,
                    export_keep_originals=False,
                    export_image_format="AUTO",
                    will_save_settings=False,
                )
                if result != {"FINISHED"}:
                    raise ValueError("The built-in glTF exporter cancelled the operation.")
                data = _read_export(staged, names)
            with target.open("xb") as output:
                output.write(data)
        except (OSError, ValueError, RuntimeError, AttributeError, struct.error) as error:
            self.report({"ERROR"}, f"GLB export failed: {error}")
            return {"CANCELLED"}

        self.report({"INFO"}, f"Saved {target.name} ({len(data) / 1024:.1f} KiB). Open it in Studio.")
        return {"FINISHED"}


def _menu(self, context):
    self.layout.operator(WEB3D_OT_export.bl_idname, text="Web3D Kit (.glb)")


def register():
    bpy.utils.register_class(WEB3D_OT_export)
    bpy.types.TOPBAR_MT_file_export.append(_menu)


def unregister():
    bpy.types.TOPBAR_MT_file_export.remove(_menu)
    bpy.utils.unregister_class(WEB3D_OT_export)


if __name__ == "__main__":
    register()

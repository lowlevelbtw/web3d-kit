# SPDX-License-Identifier: MIT
"""Run only with blender --background --factory-startup --python smoke.py."""

import json
import struct
import sys
from pathlib import Path
from tempfile import TemporaryDirectory

import bpy

if not bpy.app.background or "--factory-startup" not in sys.argv or bpy.data.filepath:
    raise RuntimeError("Use a separate background Blender process with factory startup.")

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))
import web3d_export


def reject(path, message):
    try:
        bpy.ops.export_scene.web3d_glb(filepath=str(path))
    except RuntimeError as error:
        assert message in str(error), str(error)
    else:
        raise AssertionError(f"Expected a refusal containing {message}")


def check(folder):
    path = folder / "product.glb"
    cube = bpy.context.active_object
    cube.name = "PaintShell"
    cube["private_note"] = "omit this"
    cube.keyframe_insert("location", frame=1)
    cube.location.z = 2
    cube.keyframe_insert("location", frame=9)
    bpy.context.scene.frame_set(9)

    # Include an embedded PNG, a modifier, and two meshes. Skip an unrelated object.
    material = cube.active_material
    texture = material.node_tree.nodes.new("ShaderNodeTexImage")
    texture.image = bpy.data.images.new("Patch", width=16, height=16)
    texture.image.pack()
    shader = material.node_tree.nodes.get("Principled BSDF")
    material.node_tree.links.new(texture.outputs["Color"], shader.inputs["Base Color"])
    cube.modifiers.new("Round edges", "BEVEL").width = 0.1
    bpy.ops.mesh.primitive_cube_add()
    bpy.context.object.name = "UnrelatedMesh"
    bpy.ops.object.select_all(action="DESELECT")
    reject(path, "select only")
    bpy.data.objects["Camera"].select_set(True)
    cube.select_set(True)
    reject(path, "select only")
    assert not path.exists()

    bpy.ops.mesh.primitive_cube_add(location=(3, 0, 0))
    bpy.context.object.name = "Base"
    cube.select_set(True)
    result = bpy.ops.export_scene.web3d_glb(filepath=str(path))
    assert result == {"FINISHED"}
    data = path.read_bytes()
    size = struct.unpack_from("<I", data, 12)[0]
    gltf = json.loads(data[20:20 + size])
    nodes = {n["name"]: n for n in gltf["nodes"]}
    assert set(nodes) == {"PaintShell", "Base"}
    assert "animations" not in gltf and "cameras" not in gltf
    assert b"private_note" not in data and b"UnrelatedMesh" not in data
    assert nodes["PaintShell"]["translation"] == [0, 2, 0]
    prim = gltf["meshes"][nodes["PaintShell"]["mesh"]]["primitives"][0]
    assert gltf["accessors"][prim["indices"]]["count"] > 36
    assert gltf["images"][0]["mimeType"] == "image/png"
    assert "bufferView" in gltf["images"][0]
    assert bpy.context.scene.frame_current == 9
    assert {o.name for o in bpy.context.selected_objects} == set(nodes)
    assert len(cube.data.polygons) == 6
    reject(path, "already exists")
    assert path.read_bytes() == data
    cube.select_set(False)
    single = folder / "one.glb"
    assert bpy.ops.export_scene.web3d_glb(filepath=str(single)) == {"FINISHED"}
    assert b"PaintShell" not in single.read_bytes()
    print("PASS: selected static GLB, transforms, modifiers, texture, omissions, no overwrite.")
    return data


web3d_export.register()
try:
    with TemporaryDirectory() as folder:
        sample = check(Path(folder))
    if "--" in sys.argv:
        destination, = sys.argv[sys.argv.index("--") + 1:]
        with Path(destination).open("xb") as output:
            output.write(sample)
finally:
    web3d_export.unregister()

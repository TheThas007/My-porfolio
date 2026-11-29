"""
Portfolio Drive — Stylized Sri Lankan Elephant (elephant.glb)
=============================================================
Forward = +Y in Blender (exports to -Z in Three.js), feet on Z = 0.
Includes named animated pivots:
  - ele_leg_fl, ele_leg_fr, ele_leg_bl, ele_leg_br
  - ear_l, ear_r, trunk, ele_tail
"""

import math
import os
import bpy

PROJECT_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
MODELS_OUT = os.path.join(PROJECT_ROOT, "public", "models", "portfolio-drive")
BLEND_OUT = os.path.join(PROJECT_ROOT, "blender")
os.makedirs(MODELS_OUT, exist_ok=True)
os.makedirs(BLEND_OUT, exist_ok=True)


def reset_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.scene.unit_settings.system = "METRIC"
    bpy.context.scene.unit_settings.scale_length = 1.0


def make_mat(name, color, roughness=0.82, metallic=0.0):
    if name in bpy.data.materials:
        return bpy.data.materials[name]
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = color
        bsdf.inputs["Roughness"].default_value = roughness
        bsdf.inputs["Metallic"].default_value = metallic
    return mat


def assign(obj, mat):
    if obj.data.materials:
        obj.data.materials[0] = mat
    else:
        obj.data.materials.append(mat)


def add_empty(name, loc=(0, 0, 0), parent=None):
    e = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(e)
    e.location = loc
    if parent:
        e.parent = parent
    return e


def add_box(name, size, loc=(0, 0, 0), rot=(0, 0, 0), mat=None, parent=None, bevel=0.0, smooth=True):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc, rotation=rot)
    o = bpy.context.active_object
    o.name = name
    o.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel > 0:
        mod = o.modifiers.new("Bevel", "BEVEL")
        mod.width = bevel
        mod.segments = 2
        bpy.ops.object.modifier_apply(modifier=mod.name)
    if smooth:
        bpy.ops.object.shade_smooth()
    if mat:
        assign(o, mat)
    if parent:
        o.parent = parent
    return o


def add_cyl(name, r, d, loc=(0, 0, 0), rot=(0, 0, 0), verts=14, mat=None, parent=None):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=d, location=loc, rotation=rot)
    o = bpy.context.active_object
    o.name = name
    bpy.ops.object.shade_smooth()
    if mat:
        assign(o, mat)
    if parent:
        o.parent = parent
    return o


def add_sphere(name, r, loc=(0, 0, 0), scale=(1, 1, 1), mat=None, parent=None):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=14, ring_count=10, radius=r, location=loc)
    o = bpy.context.active_object
    o.name = name
    o.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    bpy.ops.object.shade_smooth()
    if mat:
        assign(o, mat)
    if parent:
        o.parent = parent
    return o


def build_elephant():
    reset_scene()
    root = add_empty("ElephantRoot")

    m_skin = make_mat("ElephantSkin", (0.28, 0.29, 0.32, 1.0), roughness=0.88)
    m_ear_in = make_mat("ElephantEarInner", (0.34, 0.31, 0.33, 1.0), roughness=0.86)
    m_ivory = make_mat("ElephantTusk", (0.94, 0.90, 0.78, 1.0), roughness=0.35)
    m_dark = make_mat("ElephantEye", (0.04, 0.04, 0.05, 1.0), roughness=0.25)

    # Massive rounded torso (height ~2.7m at shoulder, length ~3.5m)
    add_sphere("EleTorso", 1.15, loc=(0, 0.0, 1.82), scale=(0.82, 1.32, 0.88), mat=m_skin, parent=root)
    add_sphere("EleRump", 0.92, loc=(0, -0.95, 1.65), scale=(0.82, 0.92, 0.85), mat=m_skin, parent=root)

    # Domed Asian/Sri Lankan Elephant Head (+Y front)
    add_sphere("EleHead", 0.72, loc=(0, 1.38, 2.25), scale=(0.88, 0.96, 1.02), mat=m_skin, parent=root)
    add_sphere("EleCrown", 0.56, loc=(0, 1.34, 2.68), scale=(0.88, 0.82, 0.65), mat=m_skin, parent=root)

    # Eyes
    for sx in (-0.48, 0.48):
        add_sphere(f"EleEye_{sx}", 0.065, loc=(sx, 1.80, 2.34), mat=m_dark, parent=root)

    # Flapping Ears (ear_l, ear_r)
    for side, sx in (("l", -0.62), ("r", 0.62)):
        ep = add_empty(f"ear_{side}", loc=(sx, 1.24, 2.28), parent=root)
        add_box(
            f"EarMesh_{side}",
            (0.14, 0.82, 1.10),
            loc=(sx * 0.45, -0.22, -0.10),
            rot=(0, 0, 0.25 if sx < 0 else -0.25),
            mat=m_ear_in,
            parent=ep,
            bevel=0.05,
        )

    # Curved Swaying Trunk (trunk pivot)
    trunk = add_empty("trunk", loc=(0, 1.98, 2.02), parent=root)
    add_cyl("TrunkSeg1", 0.22, 0.75, loc=(0, 0.14, -0.34), rot=(-0.38, 0, 0), mat=m_skin, parent=trunk)
    add_cyl("TrunkSeg2", 0.16, 0.72, loc=(0, 0.30, -0.96), rot=(-0.15, 0, 0), mat=m_skin, parent=trunk)
    add_cyl("TrunkTip", 0.11, 0.40, loc=(0, 0.26, -1.42), rot=(0.35, 0, 0), mat=m_skin, parent=trunk)

    # Curved White Ivory Tusks
    for sx in (-0.30, 0.30):
        add_cyl(
            f"Tusk_{sx}",
            0.068,
            0.95,
            loc=(sx, 2.15, 1.72),
            rot=(1.05, 0, -0.18 if sx < 0 else 0.18),
            verts=12,
            mat=m_ivory,
            parent=root,
        )

    # 4 Pivoted Pillar Legs (ele_leg_fl, ele_leg_fr, ele_leg_bl, ele_leg_br)
    leg_defs = [
        ("fl", -0.52, 0.82),
        ("fr",  0.52, 0.82),
        ("bl", -0.50, -0.88),
        ("br",  0.50, -0.88),
    ]
    for tag, lx, ly in leg_defs:
        lp = add_empty(f"ele_leg_{tag}", loc=(lx, ly, 1.28), parent=root)
        add_cyl(f"EleLegMesh_{tag}", 0.25, 1.24, loc=(0, 0, -0.62), mat=m_skin, parent=lp)
        add_cyl(f"EleFoot_{tag}", 0.28, 0.18, loc=(0, 0.03, -1.19), mat=m_skin, parent=lp)

    # Swishing Tail
    tail = add_empty("ele_tail", loc=(0, -1.78, 1.65), parent=root)
    add_cyl("EleTailMesh", 0.045, 0.85, loc=(0, -0.12, -0.40), rot=(0.24, 0, 0), verts=8, mat=m_skin, parent=tail)

    blend_path = os.path.join(BLEND_OUT, "elephant.blend")
    glb_path = os.path.join(MODELS_OUT, "elephant.glb")
    bpy.ops.wm.save_as_mainfile(filepath=blend_path)
    bpy.ops.export_scene.gltf(
        filepath=glb_path,
        export_format="GLB",
        export_yup=True,
        export_apply=True,
        export_texcoords=True,
        export_normals=True,
        export_materials="EXPORT",
    )
    print(f"[OK] Exported {glb_path} ({os.path.getsize(glb_path)/1024:.1f} KB)")


if __name__ == "__main__":
    build_elephant()

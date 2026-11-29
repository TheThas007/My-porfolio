"""
Portfolio Drive — Architectural Digital LED Billboard (welcome_billboard.glb)
=============================================================================
Models a GTA-6 style modern roadside 16:9 digital LED billboard with:
  - Matte charcoal steel support pylon (#1f242b) & concrete footing
  - Warm cedar timber accent bezel framing
  - Top & bottom recessed LED wash light bars
  - Clean 16:9 widescreen display plane (billboard_screen) ready for VideoTexture
"""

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


def make_mat(name, color, roughness=0.5, metallic=0.0, emission=None, emission_strength=0.0):
    if name in bpy.data.materials:
        return bpy.data.materials[name]
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = color
        bsdf.inputs["Roughness"].default_value = roughness
        bsdf.inputs["Metallic"].default_value = metallic
        if emission is not None and "Emission Color" in bsdf.inputs:
            bsdf.inputs["Emission Color"].default_value = emission
            bsdf.inputs["Emission Strength"].default_value = emission_strength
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


def add_box(name, size, loc=(0, 0, 0), rot=(0, 0, 0), mat=None, parent=None, bevel=0.0):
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
    if mat:
        assign(o, mat)
    if parent:
        o.parent = parent
    return o


def build_billboard():
    reset_scene()
    root = add_empty("WelcomeBillboardRoot")

    m_steel = make_mat("BillboardSteel", (0.122, 0.141, 0.169, 1.0), roughness=0.42, metallic=0.65)
    m_concrete = make_mat("BillboardConcrete", (0.58, 0.58, 0.60, 1.0), roughness=0.78)
    m_timber = make_mat("BillboardTimber", (0.54, 0.32, 0.16, 1.0), roughness=0.58)
    m_amber = make_mat("BillboardWashLED", (1.0, 0.72, 0.28, 1.0), roughness=0.15, emission=(1.0, 0.68, 0.24, 1.0), emission_strength=4.5)
    m_screen = make_mat("BillboardScreenMat", (0.04, 0.06, 0.10, 1.0), roughness=0.12)

    # Concrete footing & matte charcoal twin steel support pylon
    add_box("FootingBase", (2.6, 1.8, 0.45), loc=(0, 0, 0.225), mat=m_concrete, parent=root, bevel=0.05)
    add_box("SteelPylonL", (0.55, 0.65, 5.2), loc=(-0.75, 0.15, 2.8), mat=m_steel, parent=root, bevel=0.03)
    add_box("SteelPylonR", (0.55, 0.65, 5.2), loc=(0.75, 0.15, 2.8), mat=m_steel, parent=root, bevel=0.03)
    add_box("PylonCrossBrace", (1.8, 0.35, 0.35), loc=(0, 0.15, 3.2), mat=m_steel, parent=root)

    # 16:9 Widescreen Architectural Display Cabinet (9.6m x 5.4m screen, centered at Z = 6.6m)
    # Front faces -Y in Blender -> exports to +Z in Three.js (facing oncoming highway traffic!)
    screen_w = 9.6
    screen_h = 5.4
    center_z = 6.6

    # Main charcoal housing behind the screen
    add_box("CabinetBack", (screen_w + 0.7, 0.55, screen_h + 0.7), loc=(0, 0.18, center_z), mat=m_steel, parent=root, bevel=0.05)

    # Warm cedar timber accent bezel framing all 4 sides
    add_box("TimberTop", (screen_w + 0.85, 0.72, 0.28), loc=(0, -0.02, center_z + screen_h * 0.5 + 0.28), mat=m_timber, parent=root, bevel=0.03)
    add_box("TimberBot", (screen_w + 0.85, 0.72, 0.28), loc=(0, -0.02, center_z - screen_h * 0.5 - 0.28), mat=m_timber, parent=root, bevel=0.03)
    add_box("TimberLeft", (0.28, 0.72, screen_h + 0.84), loc=(-screen_w * 0.5 - 0.28, -0.02, center_z), mat=m_timber, parent=root, bevel=0.03)
    add_box("TimberRight", (0.28, 0.72, screen_h + 0.84), loc=(screen_w * 0.5 + 0.28, -0.02, center_z), mat=m_timber, parent=root, bevel=0.03)

    # Top & Bottom Warm LED Wash Light Bars
    add_box("TopWashLED", (screen_w - 0.4, 0.12, 0.08), loc=(0, -0.32, center_z + screen_h * 0.5 + 0.12), mat=m_amber, parent=root)
    add_box("BotWashLED", (screen_w - 0.4, 0.12, 0.08), loc=(0, -0.32, center_z - screen_h * 0.5 - 0.12), mat=m_amber, parent=root)

    # Backing plane for 16:9 screen (Three.js mounts live VideoTexture cleanly at local Z = +0.14)
    add_box("billboard_screen", (screen_w, 0.06, screen_h), loc=(0, -0.10, center_z), mat=m_screen, parent=root)

    blend_path = os.path.join(BLEND_OUT, "welcome_billboard.blend")
    glb_path = os.path.join(MODELS_OUT, "welcome_billboard.glb")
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
    build_billboard()

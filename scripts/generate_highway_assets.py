"""
Portfolio Drive — Highway Fuel Station & Gate Attendant Blender 5.x Generator
Exports:
  - public/models/portfolio-drive/fuel_station.glb (+ blender/fuel_station.blend)
  - public/models/portfolio-drive/gate_attendant.glb (+ blender/gate_attendant.blend)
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


def add_cyl(name, r, d, loc=(0, 0, 0), rot=(0, 0, 0), verts=16, mat=None, parent=None):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=d, location=loc, rotation=rot)
    o = bpy.context.active_object
    o.name = name
    if mat:
        assign(o, mat)
    if parent:
        o.parent = parent
    return o


def add_sphere(name, r, loc=(0, 0, 0), scale=(1, 1, 1), mat=None, parent=None):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, radius=r, location=loc)
    o = bpy.context.active_object
    o.name = name
    o.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if mat:
        assign(o, mat)
    if parent:
        o.parent = parent
    return o


def export_glb(filename):
    glb_path = os.path.join(MODELS_OUT, f"{filename}.glb")
    blend_path = os.path.join(BLEND_OUT, f"{filename}.blend")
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


def build_fuel_station():
    reset_scene()
    root = add_empty("ThaszFuelStation")

    m_charcoal = make_mat("FuelCharcoal", (0.11, 0.125, 0.155, 1.0), roughness=0.52, metallic=0.25)
    m_concrete = make_mat("FuelConcrete", (0.58, 0.58, 0.60, 1.0), roughness=0.72)
    m_timber = make_mat("FuelTimber", (0.52, 0.31, 0.15, 1.0), roughness=0.60)
    m_amber = make_mat("FuelAmberNeon", (1.0, 0.72, 0.25, 1.0), roughness=0.15, emission=(1.0, 0.68, 0.22, 1.0), emission_strength=4.8)
    m_teal = make_mat("FuelTealNeon", (0.15, 0.88, 0.78, 1.0), roughness=0.15, emission=(0.15, 0.90, 0.80, 1.0), emission_strength=4.5)
    m_screen = make_mat("PumpScreen", (0.10, 0.80, 0.95, 1.0), emission=(0.15, 0.82, 0.98, 1.0), emission_strength=2.5)
    m_white = make_mat("FuelWhite", (0.90, 0.92, 0.94, 1.0), roughness=0.40)
    m_glass = make_mat("StoreWarmGlass", (0.98, 0.78, 0.48, 1.0), roughness=0.12, emission=(1.0, 0.72, 0.34, 1.0), emission_strength=1.5)
    m_skin = make_mat("AttSkin", (0.82, 0.63, 0.49, 1.0), roughness=0.68)
    m_uni = make_mat("AttUniform", (0.12, 0.42, 0.46, 1.0), roughness=0.75)

    # Concrete forecourt pad
    add_box("ForecourtPad", (14.5, 19.0, 0.12), loc=(0.5, 0, 0.06), mat=m_concrete, parent=root)

    # Illuminated Modern Canopy Roof
    add_box("CanopyRoof", (9.2, 13.5, 0.55), loc=(-2.2, 0, 4.95), mat=m_charcoal, parent=root, bevel=0.05)
    add_box("CanopyNeonAmber", (9.35, 13.65, 0.12), loc=(-2.2, 0, 5.12), mat=m_amber, parent=root)
    add_box("CanopyNeonTeal", (9.35, 13.65, 0.10), loc=(-2.2, 0, 4.78), mat=m_teal, parent=root)
    add_box("CanopySoffit", (8.6, 12.8, 0.08), loc=(-2.2, 0, 4.65), mat=m_timber, parent=root)
    for lx in (-4.4, 0.0):
        for ly in (-4.0, 0.0, 4.0):
            add_cyl(f"CanopyLight_{lx}_{ly}", 0.24, 0.06, loc=(lx, ly, 4.59), mat=m_amber, parent=root)

    # 2 Canopy Columns + Concrete Pump Islands + Sleek Fuel Dispensers
    for py in (-3.2, 3.2):
        add_box(f"CanopyCol_{py}", (0.55, 0.55, 4.65), loc=(-1.2, py, 2.38), mat=m_charcoal, parent=root, bevel=0.03)
        add_box(f"PumpIsland_{py}", (1.35, 3.4, 0.24), loc=(-1.2, py, 0.22), mat=m_concrete, parent=root, bevel=0.04)
        add_box(f"PumpBody_{py}", (0.72, 0.95, 1.85), loc=(-1.2, py + 0.85, 1.24), mat=m_white, parent=root, bevel=0.04)
        add_box(f"PumpTop_{py}", (0.76, 1.00, 0.22), loc=(-1.2, py + 0.85, 2.22), mat=m_teal, parent=root)
        add_box(f"PumpScreenL_{py}", (0.04, 0.52, 0.34), loc=(-1.57, py + 0.85, 1.62), mat=m_screen, parent=root)
        add_box(f"PumpNozzle_{py}", (0.12, 0.16, 0.36), loc=(-1.60, py + 0.55, 1.15), mat=m_charcoal, parent=root)

    # Convenience Store behind the pumps
    add_box("StoreBody", (4.8, 12.6, 4.0), loc=(4.8, 0, 2.1), mat=m_charcoal, parent=root, bevel=0.04)
    add_box("StoreRoofTrim", (5.1, 13.0, 0.18), loc=(4.8, 0, 4.12), mat=m_amber, parent=root)
    add_box("StoreGlass", (0.14, 9.6, 2.8), loc=(2.36, 0, 1.7), mat=m_glass, parent=root)
    for sy in (-5.4, -5.1, 5.1, 5.4):
        add_box(f"StoreTimberSlat_{sy}", (0.12, 0.16, 3.6), loc=(2.35, sy, 2.0), mat=m_timber, parent=root)

    # Friendly Station Attendant NPC
    att = add_empty("StationAttendant", loc=(-0.2, 0.2, 0.12), parent=root)
    add_cyl("SAttLegL", 0.08, 0.72, loc=(0, -0.11, 0.38), mat=m_charcoal, parent=att)
    add_cyl("SAttLegR", 0.08, 0.72, loc=(0, 0.11, 0.38), mat=m_charcoal, parent=att)
    add_box("SAttTorso", (0.26, 0.42, 0.56), loc=(0, 0, 1.05), mat=m_uni, parent=att, bevel=0.04)
    add_sphere("SAttHead", 0.15, loc=(0, 0, 1.52), mat=m_skin, parent=att)
    add_box("SAttCap", (0.24, 0.20, 0.08), loc=(-0.03, 0, 1.64), mat=m_charcoal, parent=att)

    export_glb("fuel_station")


def build_gate_attendant():
    reset_scene()
    root = add_empty("GateAttendantRoot")

    m_vest = make_mat("HostVest", (0.12, 0.14, 0.18, 1.0), roughness=0.72)
    m_shirt = make_mat("HostShirt", (0.94, 0.91, 0.84, 1.0), roughness=0.75)
    m_pants = make_mat("HostPants", (0.10, 0.11, 0.14, 1.0), roughness=0.80)
    m_skin = make_mat("HostSkin", (0.82, 0.63, 0.49, 1.0), roughness=0.66)
    m_hair = make_mat("HostHair", (0.09, 0.07, 0.06, 1.0), roughness=0.72)
    m_tray = make_mat("HostTrayGold", (0.82, 0.66, 0.32, 1.0), roughness=0.22, metallic=0.85)
    m_drink = make_mat("WelcomeDrinkGlow", (0.25, 0.95, 0.80, 1.0), roughness=0.10, emission=(0.25, 0.95, 0.78, 1.0), emission_strength=3.8)
    m_garnish = make_mat("DrinkGarnish", (1.0, 0.65, 0.15, 1.0), emission=(1.0, 0.65, 0.15, 1.0), emission_strength=2.5)

    for side, sx in (("l", -0.11), ("r", 0.11)):
        hip = add_empty(f"att_leg_{side}", loc=(sx, 0, 0.80), parent=root)
        add_cyl(f"AttLegMesh_{side}", 0.08, 0.74, loc=(0, 0, -0.37), mat=m_pants, parent=hip)
        add_box(f"AttShoe_{side}", (0.13, 0.24, 0.09), loc=(0, 0.04, -0.76), mat=m_hair, parent=hip, bevel=0.02)

    add_box("AttTorsoVest", (0.42, 0.25, 0.56), loc=(0, 0, 1.14), mat=m_vest, parent=root, bevel=0.05)
    add_box("AttShirtCollar", (0.22, 0.27, 0.18), loc=(0, 0.02, 1.35), mat=m_shirt, parent=root)
    add_cyl("AttNeck", 0.062, 0.10, loc=(0, 0, 1.46), mat=m_skin, parent=root)
    add_sphere("AttHead", 0.155, loc=(0, 0.01, 1.61), scale=(0.95, 1.0, 1.08), mat=m_skin, parent=root)
    add_sphere("AttHair", 0.168, loc=(0, -0.015, 1.66), scale=(1.02, 1.04, 0.90), mat=m_hair, parent=root)

    # Left arm: waving arm
    arm_l = add_empty("att_arm_l", loc=(-0.28, 0, 1.36), parent=root)
    add_cyl("AttArmMesh_l", 0.066, 0.48, loc=(0, 0, -0.24), mat=m_shirt, parent=arm_l)
    add_sphere("AttHand_l", 0.058, loc=(0, 0.02, -0.49), mat=m_skin, parent=arm_l)

    # Right arm: holding gold serving tray with glowing chilled welcome drink!
    arm_r = add_empty("att_arm_r", loc=(0.28, 0, 1.36), parent=root)
    add_cyl("AttArmMesh_r", 0.066, 0.42, loc=(0, 0.18, -0.18), rot=(0.85, 0, 0), mat=m_shirt, parent=arm_r)
    add_sphere("AttHand_r", 0.058, loc=(0, 0.36, -0.26), mat=m_skin, parent=arm_r)
    add_cyl("ServingTray", 0.24, 0.025, loc=(0, 0.42, -0.22), verts=18, mat=m_tray, parent=arm_r)
    add_cyl("DrinkGlass", 0.075, 0.20, loc=(0, 0.42, -0.10), verts=14, mat=m_drink, parent=arm_r)
    add_sphere("DrinkGarnish", 0.04, loc=(0.05, 0.44, 0.01), mat=m_garnish, parent=arm_r)

    export_glb("gate_attendant")


if __name__ == "__main__":
    build_fuel_station()
    build_gate_attendant()

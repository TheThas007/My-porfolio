"""
Portfolio Drive — Thasz Home City (Blender 5.x Asset Generator)
===============================================================
Generates source .blend files under blender/ and exports optimized GLB assets
to public/models/portfolio-drive/:
  - campus.glb  (external approach road, grand "WELCOME TO THASZ HOME CITY" arch,
                 elliptical loop, 5 upgraded charcoal+timber pavilions, parking bays,
                 planter beds, bollards, trees, pond, named anchors)
  - car.glb     (rounded mint-green retro hatchback with cream roof & named taillights)
  - avatar.glb  (cream-hoodie character with dark backpack & named limbs for walk cycle)
  - dog.glb     (stylized friendly campus dog with named tail & legs for animation)
  - bird.glb    (stylized campus bird with named wings for flight & perched flutter)

Usage (Windows):
  "C:\\Program Files\\Blender Foundation\\Blender 5.3\\blender.exe" --background --python scripts/generate_blender_assets.py
"""

import math
import os
import bpy
import bmesh

PROJECT_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
MODELS_OUT_DIR = os.path.join(PROJECT_ROOT, "public", "models", "portfolio-drive")
BLEND_OUT_DIR = os.path.join(PROJECT_ROOT, "blender")

os.makedirs(MODELS_OUT_DIR, exist_ok=True)
os.makedirs(BLEND_OUT_DIR, exist_ok=True)


def t2b(tx, ty, tz):
    """Convert Three.js (Y-up) coordinates to Blender (Z-up) coordinates."""
    return (tx, -tz, ty)


def reset_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.unit_settings.system = "METRIC"
    scene.unit_settings.scale_length = 1.0


def make_material(
    name,
    color=(0.8, 0.8, 0.8, 1.0),
    roughness=0.6,
    metallic=0.0,
    emission=None,
    emission_strength=0.0,
):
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


def assign_mat(obj, mat):
    if obj.data.materials:
        obj.data.materials[0] = mat
    else:
        obj.data.materials.append(mat)


def add_box(name, size, loc=(0, 0, 0), rot=(0, 0, 0), mat=None, parent=None, bevel=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel > 0.0:
        mod = obj.modifiers.new(name="Bevel", type="BEVEL")
        mod.width = bevel
        mod.segments = 2
        bpy.ops.object.modifier_apply(modifier=mod.name)
    if mat:
        assign_mat(obj, mat)
    if parent:
        obj.parent = parent
    return obj


def add_cylinder(name, radius, depth, loc=(0, 0, 0), rot=(0, 0, 0), vertices=18, mat=None, parent=None):
    bpy.ops.mesh.primitive_cylinder_add(
        vertices=vertices, radius=radius, depth=depth, location=loc, rotation=rot
    )
    obj = bpy.context.active_object
    obj.name = name
    if mat:
        assign_mat(obj, mat)
    if parent:
        obj.parent = parent
    return obj


def add_sphere(name, radius, loc=(0, 0, 0), scale=(1, 1, 1), segments=14, rings=10, mat=None, parent=None):
    bpy.ops.mesh.primitive_uv_sphere_add(
        segments=segments, ring_count=rings, radius=radius, location=loc
    )
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if mat:
        assign_mat(obj, mat)
    if parent:
        obj.parent = parent
    return obj


def add_empty(name, loc=(0, 0, 0), rot=(0, 0, 0), parent=None):
    empty = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(empty)
    empty.location = loc
    empty.rotation_euler = rot
    empty.empty_display_size = 0.5
    if parent:
        empty.parent = parent
    return empty


def export_glb(filepath):
    bpy.ops.export_scene.gltf(
        filepath=filepath,
        export_format="GLB",
        export_yup=True,
        export_apply=True,
        export_texcoords=True,
        export_normals=True,
        export_materials="EXPORT",
    )
    size_kb = os.path.getsize(filepath) / 1024.0
    print(f"[OK] Exported {filepath} ({size_kb:.1f} KB)")


# =============================================================================
# 1. CAR ASSET (car.glb) — Rounded mint-green retro hatchback (#68b893) + cream roof
#    Forward = +Y in Blender (exports to -Z in Three.js)
# =============================================================================
def build_car():
    reset_scene()
    root = add_empty("CarRoot")

    mat_mint = make_material("CarMintBody", (0.408, 0.722, 0.576, 1.0), roughness=0.22, metallic=0.14)
    mat_cream = make_material("CarCreamRoof", (0.953, 0.918, 0.847, 1.0), roughness=0.30, metallic=0.05)
    mat_glass = make_material("CarGlass", (0.07, 0.11, 0.18, 1.0), roughness=0.06, metallic=0.30)
    mat_trim = make_material("CarCharcoalTrim", (0.11, 0.12, 0.15, 1.0), roughness=0.70)
    mat_chrome = make_material("CarChrome", (0.85, 0.87, 0.90, 1.0), roughness=0.14, metallic=0.92)
    mat_tire = make_material("CarTire", (0.07, 0.07, 0.08, 1.0), roughness=0.88)
    mat_rim = make_material("CarRimAlloy", (0.72, 0.74, 0.78, 1.0), roughness=0.22, metallic=0.82)
    mat_headlight = make_material(
        "CarHeadlight", (1.0, 0.96, 0.84, 1.0), roughness=0.08, emission=(1.0, 0.93, 0.75, 1.0), emission_strength=5.0
    )
    mat_taillight = make_material(
        "CarTaillight", (0.96, 0.14, 0.10, 1.0), roughness=0.18, emission=(1.0, 0.15, 0.08, 1.0), emission_strength=3.2
    )

    # Rounded lower body + hood + hatch rear
    add_box("BodyMain", (1.66, 3.18, 0.66), loc=(0, 0.0, 0.58), mat=mat_mint, parent=root, bevel=0.16)
    add_box("BodyHood", (1.54, 1.02, 0.36), loc=(0, 1.04, 0.78), rot=(-0.10, 0, 0), mat=mat_mint, parent=root, bevel=0.11)
    add_box("CabinGlass", (1.38, 1.70, 0.58), loc=(0, -0.18, 1.12), mat=mat_glass, parent=root, bevel=0.10)
    add_box("CabinRoof", (1.44, 1.76, 0.15), loc=(0, -0.20, 1.44), mat=mat_cream, parent=root, bevel=0.06)

    # Cream roof pillars
    for sx in (-0.65, 0.65):
        add_box(f"PillarA_{sx}", (0.09, 0.11, 0.55), loc=(sx, 0.58, 1.14), rot=(-0.22, 0, 0), mat=mat_cream, parent=root)
        add_box(f"PillarB_{sx}", (0.09, 0.10, 0.55), loc=(sx, -0.18, 1.14), mat=mat_cream, parent=root)
        add_box(f"PillarC_{sx}", (0.10, 0.14, 0.56), loc=(sx, -0.96, 1.14), rot=(0.14, 0, 0), mat=mat_cream, parent=root)

    # Chrome bumpers & grille
    add_box("BumperFront", (1.70, 0.15, 0.14), loc=(0, 1.62, 0.34), mat=mat_chrome, parent=root, bevel=0.04)
    add_box("BumperRear", (1.70, 0.15, 0.14), loc=(0, -1.62, 0.34), mat=mat_chrome, parent=root, bevel=0.04)
    add_box("FrontGrille", (0.78, 0.08, 0.24), loc=(0, 1.60, 0.60), mat=mat_chrome, parent=root, bevel=0.02)
    add_box("RearPlate", (0.44, 0.04, 0.16), loc=(0, -1.61, 0.54), mat=mat_cream, parent=root)
    add_box("ExhaustTip", (0.09, 0.18, 0.09), loc=(0.48, -1.62, 0.24), mat=mat_chrome, parent=root)

    # Round retro headlights (+Y front)
    for sx in (-0.55, 0.55):
        add_cylinder(
            f"Headlight_{sx}", 0.135, 0.08, loc=(sx, 1.58, 0.69), rot=(math.pi / 2, 0, 0), mat=mat_headlight, parent=root
        )
        add_cylinder(
            f"HeadlightRing_{sx}", 0.155, 0.05, loc=(sx, 1.56, 0.69), rot=(math.pi / 2, 0, 0), mat=mat_chrome, parent=root
        )

    # Named taillights (-Y rear) for dynamic braking glow in Three.js
    add_box("taillight_l", (0.19, 0.09, 0.26), loc=(-0.58, -1.59, 0.62), mat=mat_taillight, parent=root, bevel=0.03)
    add_box("taillight_r", (0.19, 0.09, 0.26), loc=(0.58, -1.59, 0.62), mat=mat_taillight, parent=root, bevel=0.03)

    # Side mirrors
    for sx in (-0.88, 0.88):
        add_box(f"Mirror_{sx}", (0.14, 0.12, 0.10), loc=(sx, 0.44, 0.96), mat=mat_mint, parent=root, bevel=0.03)

    # 4 Separate Rotatable Wheel Pivots (wheel_fl, wheel_fr, wheel_rl, wheel_rr)
    wheel_defs = [
        ("wheel_fl", -0.79, 0.98, 0.31),
        ("wheel_fr", 0.79, 0.98, 0.31),
        ("wheel_rl", -0.79, -0.98, 0.31),
        ("wheel_rr", 0.79, -0.98, 0.31),
    ]
    for wname, wx, wy, wz in wheel_defs:
        wpivot = add_empty(wname, loc=(wx, wy, wz), parent=root)
        add_cylinder(
            f"{wname}_tire", 0.31, 0.23, loc=(0, 0, 0), rot=(0, math.pi / 2, 0), vertices=22, mat=mat_tire, parent=wpivot
        )
        add_cylinder(
            f"{wname}_rim", 0.20, 0.25, loc=(0, 0, 0), rot=(0, math.pi / 2, 0), vertices=14, mat=mat_rim, parent=wpivot
        )
        # Spoke bar so wheel rotation is visibly readable while driving
        add_box(f"{wname}_spoke", (0.26, 0.28, 0.05), loc=(0, 0, 0), mat=mat_chrome, parent=wpivot)

    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(BLEND_OUT_DIR, "mint_hatchback.blend"))
    export_glb(os.path.join(MODELS_OUT_DIR, "mint_hatchback.glb"))


# =============================================================================
# 2. AVATAR ASSET (avatar.glb) — Cream hoodie, dark backpack, named limbs
# =============================================================================
def build_avatar():
    reset_scene()
    root = add_empty("AvatarRoot")

    mat_hoodie = make_material("AvatarCreamHoodie", (0.93, 0.88, 0.78, 1.0), roughness=0.80)
    mat_pants = make_material("AvatarDarkPants", (0.14, 0.16, 0.20, 1.0), roughness=0.84)
    mat_pack = make_material("AvatarBackpack", (0.11, 0.12, 0.15, 1.0), roughness=0.76)
    mat_skin = make_material("AvatarSkin", (0.83, 0.64, 0.50, 1.0), roughness=0.66)
    mat_hair = make_material("AvatarHair", (0.11, 0.08, 0.07, 1.0), roughness=0.74)
    mat_shoe = make_material("AvatarSneaker", (0.90, 0.88, 0.84, 1.0), roughness=0.62)
    mat_sole = make_material("AvatarSole", (0.18, 0.17, 0.16, 1.0), roughness=0.85)

    # Pivoted legs for smooth procedural walk cycle (leg_l, leg_r)
    for side, sx in (("l", -0.12), ("r", 0.12)):
        hip = add_empty(f"leg_{side}", loc=(sx, 0.0, 0.82), parent=root)
        add_cylinder(f"LegMesh_{side}", 0.084, 0.72, loc=(0, 0.0, -0.36), vertices=14, mat=mat_pants, parent=hip)
        add_box(f"Shoe_{side}", (0.14, 0.26, 0.10), loc=(0, 0.04, -0.76), mat=mat_shoe, parent=hip, bevel=0.02)
        add_box(f"Sole_{side}", (0.15, 0.27, 0.03), loc=(0, 0.04, -0.805), mat=mat_sole, parent=hip)

    add_box("Pelvis", (0.36, 0.22, 0.16), loc=(0, 0, 0.84), mat=mat_pants, parent=root, bevel=0.04)
    add_box("TorsoHoodie", (0.44, 0.26, 0.56), loc=(0, 0, 1.16), mat=mat_hoodie, parent=root, bevel=0.06)
    add_box("HoodCollar", (0.30, 0.16, 0.12), loc=(0, -0.09, 1.44), mat=mat_hoodie, parent=root, bevel=0.04)

    # Pivoted arms for walk cycle (arm_l, arm_r)
    for side, sx in (("l", -0.29), ("r", 0.29)):
        shoulder = add_empty(f"arm_{side}", loc=(sx, 0.0, 1.38), parent=root)
        add_cylinder(f"ArmMesh_{side}", 0.070, 0.48, loc=(0, 0.0, -0.24), vertices=12, mat=mat_hoodie, parent=shoulder)
        add_sphere(f"Hand_{side}", 0.060, loc=(0, 0.02, -0.50), mat=mat_skin, parent=shoulder)

    add_cylinder("Neck", 0.065, 0.10, loc=(0, 0, 1.47), vertices=12, mat=mat_skin, parent=root)
    add_sphere("Head", 0.155, loc=(0, 0.01, 1.62), scale=(0.95, 1.0, 1.08), mat=mat_skin, parent=root)
    add_sphere("HairCap", 0.168, loc=(0, -0.015, 1.67), scale=(1.02, 1.04, 0.92), mat=mat_hair, parent=root)

    # Dark backpack (-Y back)
    add_box("BackpackMain", (0.31, 0.17, 0.40), loc=(0, -0.21, 1.17), mat=mat_pack, parent=root, bevel=0.04)
    add_box("BackpackPocket", (0.24, 0.06, 0.16), loc=(0, -0.30, 1.06), mat=mat_pack, parent=root, bevel=0.02)
    for sx in (-0.13, 0.13):
        add_box(f"PackStrap_{sx}", (0.045, 0.28, 0.34), loc=(sx, -0.02, 1.23), mat=mat_pack, parent=root)

    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(BLEND_OUT_DIR, "avatar_character.blend"))
    export_glb(os.path.join(MODELS_OUT_DIR, "avatar_character.glb"))


# =============================================================================
# 3. CAMPUS DOG ASSET (dog.glb) — Stylized friendly dog with named tail & legs
#    Forward = +Y in Blender (exports to -Z in Three.js)
# =============================================================================
def build_dog():
    reset_scene()
    root = add_empty("DogRoot")

    mat_coat = make_material("DogCoat", (0.85, 0.64, 0.36, 1.0), roughness=0.82)
    mat_belly = make_material("DogBelly", (0.95, 0.89, 0.76, 1.0), roughness=0.85)
    mat_dark = make_material("DogDark", (0.14, 0.12, 0.11, 1.0), roughness=0.70)
    mat_collar = make_material("DogCollar", (0.82, 0.24, 0.20, 1.0), roughness=0.50)

    # Torso & chest
    add_box("DogTorso", (0.34, 0.68, 0.30), loc=(0, 0.0, 0.42), mat=mat_coat, parent=root, bevel=0.08)
    add_sphere("DogChest", 0.18, loc=(0, 0.26, 0.42), scale=(0.95, 1.0, 0.9), mat=mat_belly, parent=root)

    # Head, snout, nose, ears
    head = add_empty("DogHead", loc=(0, 0.38, 0.62), parent=root)
    add_box("DogSkull", (0.26, 0.28, 0.24), loc=(0, 0.04, 0.04), mat=mat_coat, parent=head, bevel=0.06)
    add_box("DogSnout", (0.14, 0.18, 0.12), loc=(0, 0.20, -0.01), mat=mat_belly, parent=head, bevel=0.03)
    add_sphere("DogNose", 0.038, loc=(0, 0.29, 0.02), mat=mat_dark, parent=head)
    for sx in (-0.065, 0.065):
        add_sphere(f"DogEye_{sx}", 0.022, loc=(sx, 0.17, 0.07), mat=mat_dark, parent=head)
    for sx in (-0.14, 0.14):
        add_box(f"DogEar_{sx}", (0.06, 0.11, 0.16), loc=(sx, 0.0, 0.05), rot=(0.15, 0, -0.18 if sx < 0 else 0.18), mat=mat_dark, parent=head, bevel=0.02)

    # Collar
    add_cylinder("DogCollar", 0.13, 0.06, loc=(0, 0.32, 0.54), rot=(0.45, 0, 0), vertices=14, mat=mat_collar, parent=root)

    # 4 pivoted legs
    leg_defs = [("FL", -0.11, 0.22), ("FR", 0.11, 0.22), ("BL", -0.11, -0.22), ("BR", 0.11, -0.22)]
    for tag, lx, ly in leg_defs:
        leg_pivot = add_empty(f"DogLeg_{tag}", loc=(lx, ly, 0.30), parent=root)
        add_cylinder(f"DogLegMesh_{tag}", 0.048, 0.30, loc=(0, 0, -0.15), vertices=10, mat=mat_coat, parent=leg_pivot)
        add_sphere(f"DogPaw_{tag}", 0.055, loc=(0, 0.02, -0.28), scale=(1.0, 1.2, 0.65), mat=mat_belly, parent=leg_pivot)

    # Pivoted wagging tail
    tail = add_empty("DogTail", loc=(0, -0.34, 0.48), parent=root)
    add_cylinder("DogTailMesh", 0.038, 0.32, loc=(0, -0.10, 0.11), rot=(-0.75, 0, 0), vertices=10, mat=mat_coat, parent=tail)

    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(BLEND_OUT_DIR, "dog.blend"))
    export_glb(os.path.join(MODELS_OUT_DIR, "dog.glb"))


# =============================================================================
# 4. CAMPUS BIRD ASSET (bird.glb) — Stylized bird with named flapping wings
#    Forward = +Y in Blender (exports to -Z in Three.js)
# =============================================================================
def build_bird():
    reset_scene()
    root = add_empty("BirdRoot")

    mat_body = make_material("BirdBody", (0.76, 0.84, 0.94, 1.0), roughness=0.65)
    mat_wing = make_material("BirdWing", (0.28, 0.40, 0.58, 1.0), roughness=0.65)
    mat_beak = make_material("BirdBeak", (0.95, 0.70, 0.24, 1.0), roughness=0.50)

    add_sphere("BirdBody", 0.13, loc=(0, 0, 0), scale=(0.85, 1.45, 0.78), segments=10, rings=8, mat=mat_body, parent=root)
    add_sphere("BirdHead", 0.085, loc=(0, 0.16, 0.05), segments=10, rings=8, mat=mat_body, parent=root)
    add_box("BirdBeak", (0.04, 0.10, 0.035), loc=(0, 0.26, 0.045), mat=mat_beak, parent=root)
    add_box("BirdTail", (0.14, 0.18, 0.025), loc=(0, -0.22, 0.02), rot=(0.15, 0, 0), mat=mat_wing, parent=root)

    # Pivoted left & right wings for smooth flapping (wing_l, wing_r)
    wing_l = add_empty("wing_l", loc=(-0.09, 0.02, 0.03), parent=root)
    add_box("WingMesh_L", (0.34, 0.16, 0.022), loc=(-0.17, -0.01, 0), mat=mat_wing, parent=wing_l, bevel=0.008)

    wing_r = add_empty("wing_r", loc=(0.09, 0.02, 0.03), parent=root)
    add_box("WingMesh_R", (0.34, 0.16, 0.022), loc=(0.17, -0.01, 0), mat=mat_wing, parent=wing_r, bevel=0.008)

    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(BLEND_OUT_DIR, "bird.blend"))
    export_glb(os.path.join(MODELS_OUT_DIR, "bird.glb"))


# =============================================================================
# 5. CAMPUS EXTERIOR ASSET (campus.glb) — Thasz Home City Blue-Hour Campus
# =============================================================================
STOPS = [
    {
        "id": "projects",
        "pos": (-35.2, 0.0, -5.8),
        "yaw": math.pi / 2 - 0.18,
        "half": (5.8, 2.5, 4.2),
        "park": (-26.8, -4.5),
        "door": (-31.0, 0.0, -5.0),
        "spawn": (-29.4, 0.0, -4.8),
        "style": "projects",
    },
    {
        "id": "about",
        "pos": (-10.8, 0.0, -26.8),
        "yaw": 0.22,
        "half": (5.8, 2.5, 4.2),
        "park": (-9.2, -19.2),
        "door": (-9.9, 0.0, -22.7),
        "spawn": (-9.6, 0.0, -21.2),
        "style": "about",
    },
    {
        "id": "services",
        "pos": (13.0, 0.0, -26.2),
        "yaw": -0.28,
        "half": (5.8, 2.5, 4.2),
        "park": (10.8, -18.5),
        "door": (11.8, 0.0, -22.1),
        "spawn": (11.4, 0.0, -20.6),
        "style": "services",
    },
    {
        "id": "skills",
        "pos": (35.2, 0.0, -3.7),
        "yaw": -math.pi / 2 + 0.14,
        "half": (5.8, 2.5, 4.2),
        "park": (26.8, -2.8),
        "door": (31.0, 0.0, -3.1),
        "spawn": (29.4, 0.0, -3.0),
        "style": "skills",
    },
    {
        "id": "contact",
        "pos": (24.0, 0.0, 20.0),
        "yaw": -math.pi + 0.65,
        "half": (5.8, 2.5, 4.2),
        "park": (17.4, 14.5),
        "door": (21.4, 0.0, 16.6),
        "spawn": (19.8, 0.0, 15.8),
        "style": "contact",
    },
]


def create_elliptical_ribbon(name, rx_inner, rz_inner, rx_outer, rz_outer, z_bot, z_top, segments, mat, skip_south_gap=False):
    mesh = bpy.data.meshes.new(name)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    bm = bmesh.new()

    ring_in_top = []
    ring_out_top = []
    ring_in_bot = []
    ring_out_bot = []

    for i in range(segments):
        t = (i / segments) * 2.0 * math.pi
        ct, st = math.cos(t), math.sin(t)
        ring_in_top.append(bm.verts.new((rx_inner * ct, -rz_inner * st, z_top)))
        ring_out_top.append(bm.verts.new((rx_outer * ct, -rz_outer * st, z_top)))
        ring_in_bot.append(bm.verts.new((rx_inner * ct, -rz_inner * st, z_bot)))
        ring_out_bot.append(bm.verts.new((rx_outer * ct, -rz_outer * st, z_bot)))

    for i in range(segments):
        nxt = (i + 1) % segments
        if skip_south_gap:
            # Skip outer curb where the southern approach road (x in [-4.0, 4.0], z > 0) joins the loop
            t_mid = ((i + 0.5) / segments) * 2.0 * math.pi
            x_mid = rx_outer * math.cos(t_mid)
            z_mid = rz_outer * math.sin(t_mid)
            if z_mid > 10.0 and abs(x_mid) < 4.2:
                continue
        bm.faces.new((ring_in_top[i], ring_out_top[i], ring_out_top[nxt], ring_in_top[nxt]))
        bm.faces.new((ring_out_bot[i], ring_out_bot[nxt], ring_out_top[nxt], ring_out_top[i]))
        bm.faces.new((ring_in_top[i], ring_in_top[nxt], ring_in_bot[nxt], ring_in_bot[i]))

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()
    assign_mat(obj, mat)
    return obj


def add_tree(name, tx, tz, trunk_h, crown_r, mat_trunk, mat_foliage):
    bx, by, bz = t2b(tx, 0.0, tz)
    root = add_empty(name, loc=(bx, by, bz))
    add_cylinder(f"{name}_Trunk", 0.22, trunk_h, loc=(0, 0, trunk_h * 0.5), vertices=10, mat=mat_trunk, parent=root)
    add_sphere(f"{name}_Crown1", crown_r, loc=(0, 0, trunk_h + crown_r * 0.55), scale=(1.1, 1.1, 0.85), segments=10, rings=8, mat=mat_foliage, parent=root)
    add_sphere(f"{name}_Crown2", crown_r * 0.70, loc=(crown_r * 0.42, crown_r * 0.18, trunk_h + crown_r * 0.35), segments=8, rings=6, mat=mat_foliage, parent=root)
    add_sphere(f"{name}_Crown3", crown_r * 0.65, loc=(-crown_r * 0.38, -crown_r * 0.22, trunk_h + crown_r * 0.40), segments=8, rings=6, mat=mat_foliage, parent=root)
    return root


def add_bollard(name, tx, tz, mat_body, mat_glow):
    bx, by, bz = t2b(tx, 0.0, tz)
    root = add_empty(name, loc=(bx, by, bz))
    add_cylinder(f"{name}_Post", 0.11, 0.86, loc=(0, 0, 0.43), vertices=12, mat=mat_body, parent=root)
    add_cylinder(f"{name}_Lamp", 0.095, 0.20, loc=(0, 0, 0.72), vertices=12, mat=mat_glow, parent=root)
    add_cylinder(f"{name}_Cap", 0.12, 0.05, loc=(0, 0, 0.85), vertices=12, mat=mat_body, parent=root)
    return root


def build_entrance_gate(mats):
    """Grand tall & wide 'WELCOME TO THASZ HOME CITY' entrance arch at (0, 0, 24.5)."""
    gw = add_empty("EntranceGate", loc=t2b(0.0, 0.0, 24.5), rot=(0, 0, 0.0))

    open_w = 9.4
    open_h = 5.8
    pillar_w = 1.35
    pillar_d = 2.6
    half_span = open_w * 0.5 + pillar_w * 0.5

    # Matte charcoal outer structural frame (left, right, top lintel)
    add_box("GatePillarL", (pillar_w, pillar_d, open_h + 1.1), loc=(-half_span, 0, (open_h + 1.1) * 0.5), mat=mats["charcoal"], parent=gw, bevel=0.05)
    add_box("GatePillarR", (pillar_w, pillar_d, open_h + 1.1), loc=(half_span, 0, (open_h + 1.1) * 0.5), mat=mats["charcoal"], parent=gw, bevel=0.05)
    add_box("GateBeamTop", (open_w + pillar_w * 2.0, pillar_d, 1.2), loc=(0, 0, open_h + 0.55), mat=mats["charcoal"], parent=gw, bevel=0.05)

    # Vertical warm cedar/timber slats lining inner faces of both pillars
    for side in (-1, 1):
        inner_x = side * (open_w * 0.5 + 0.06)
        add_box(f"GateInnerBack_{side}", (0.14, pillar_d - 0.16, open_h), loc=(inner_x, 0, open_h * 0.5), mat=mats["timber_dark"], parent=gw)
        for iy in range(-5, 6):
            add_box(
                f"GateSlat_{side}_{iy}",
                (0.09, 0.11, open_h - 0.1),
                loc=(side * (open_w * 0.5 - 0.03), iy * 0.22, open_h * 0.5),
                mat=mats["timber"],
                parent=gw,
            )

    # Warm timber ceiling soffit & 6 recessed warm-amber downlights
    add_box("GateSoffit", (open_w, pillar_d - 0.2, 0.14), loc=(0, 0, open_h - 0.05), mat=mats["timber"], parent=gw)
    for dx in (-3.2, 0.0, 3.2):
        for dy in (-0.65, 0.65):
            add_cylinder(
                f"GateDownlight_{dx}_{dy}",
                0.15,
                0.06,
                loc=(dx, dy, open_h - 0.13),
                vertices=12,
                mat=mats["amber_glow"],
                parent=gw,
            )

    # Tall matte charcoal header signboard sitting cleanly ON TOP of the arch beam
    add_box("GateSignBox", (12.4, 0.55, 1.55), loc=(0, -0.75, open_h + 1.90), mat=mats["charcoal"], parent=gw, bevel=0.04)
    add_box("GateSignTrimTop", (12.6, 0.65, 0.12), loc=(0, -0.75, open_h + 2.70), mat=mats["timber"], parent=gw)

    # Low stone garden walls flanking the gate
    for side in (-1, 1):
        add_box(f"GateGardenWall_{side}", (5.5, 0.55, 0.85), loc=(side * (half_span + 3.4), 0.2, 0.42), mat=mats["stone"], parent=gw, bevel=0.04)
        add_box(f"GateWayfindPost_{side}", (0.16, 0.16, 2.2), loc=(side * (open_w * 0.5 + 1.5), -1.6, 1.1), mat=mats["timber_dark"], parent=gw)


def build_pavilion(stop, mats):
    """Spacious open-doorway architectural pavilion shell (11.6m x 8.4m x 5.0m) housing real 3D interiors."""
    sid = stop["id"].upper()
    tx, ty, tz = stop["pos"]
    yaw = stop["yaw"]
    hx, hy, hz = stop["half"]
    w = hx * 2.0
    d = hz * 2.0
    h = 5.0

    root = add_empty(f"Pavilion_{sid}", loc=t2b(tx, ty, tz), rot=(0, 0, yaw))

    # Concrete plinth extending slightly out as a front welcome step
    add_box(f"{sid}_Plinth", (w + 1.0, d + 1.2, 0.08), loc=(0, -0.35, 0.04), mat=mats["concrete"], parent=root)

    # Matte charcoal outer architectural box frame (open front facade for see-through glass & open doorway)
    add_box(f"{sid}_RoofSlab", (w + 0.6, d + 0.6, 0.42), loc=(0, -0.05, h + 0.15), mat=mats["charcoal"], parent=root, bevel=0.04)
    add_box(f"{sid}_BackWall", (w, 0.34, h), loc=(0, d * 0.5 - 0.17, h * 0.5 + 0.05), mat=mats["charcoal"], parent=root)
    add_box(f"{sid}_SideL", (0.36, d, h), loc=(-w * 0.5 + 0.18, 0, h * 0.5 + 0.05), mat=mats["charcoal"], parent=root)
    add_box(f"{sid}_SideR", (0.36, d, h), loc=(w * 0.5 - 0.18, 0, h * 0.5 + 0.05), mat=mats["charcoal"], parent=root)

    # Vertical cedar slats on side exterior walls
    for side in (-1, 1):
        for sy in range(-6, 7):
            add_box(
                f"{sid}_SideSlat_{side}_{sy}",
                (0.08, 0.14, h - 0.45),
                loc=(side * (w * 0.5 + 0.02), sy * 0.58, h * 0.5 + 0.05),
                mat=mats["timber"],
                parent=root,
            )

    # Front facade: wide 3.6m COMPLETELY OPEN doorway in center + tall mullions & cedar slats on wings
    # (No opaque glass planes so visitors see straight inside the lit 3D room & out to the Red BMW M5!)
    win_w = (w - 3.8) * 0.5
    for side in (-1, 1):
        wx = side * (1.9 + win_w * 0.5)
        # Charcoal horizontal transom & vertical structural mullions
        add_box(f"{sid}_MullionTop_{side}", (win_w, 0.18, 0.14), loc=(wx, -d * 0.5 + 0.14, h - 0.2), mat=mats["charcoal"], parent=root)
        add_box(f"{sid}_MullionH_{side}", (win_w, 0.14, 0.10), loc=(wx, -d * 0.5 + 0.14, 3.25), mat=mats["charcoal"], parent=root)
        add_box(f"{sid}_MullionV_{side}", (0.12, 0.16, h - 0.3), loc=(wx, -d * 0.5 + 0.14, h * 0.5), mat=mats["charcoal"], parent=root)
        # Vertical cedar timber slat accent strip on outer front corners
        for k in range(4):
            sx = side * (w * 0.5 - 0.55 - k * 0.22)
            add_box(f"{sid}_FrontSlat_{side}_{k}", (0.09, 0.16, h - 0.35), loc=(sx, -d * 0.5 + 0.04, h * 0.5), mat=mats["timber"], parent=root)
        # Low front charcoal planter box with greenery under window bays
        add_box(f"{sid}_PlanterBox_{side}", (win_w - 0.45, 0.44, 0.42), loc=(wx, -d * 0.5 - 0.12, 0.28), mat=mats["charcoal"], parent=root)
        add_box(f"{sid}_PlanterShrub_{side}", (win_w - 0.60, 0.32, 0.24), loc=(wx, -d * 0.5 - 0.12, 0.56), mat=mats["ivy"], parent=root)

    # Projecting warm-timber architectural doorway portal (OPEN center — avatar walks right through!)
    add_box(f"{sid}_PortalL", (0.34, 0.90, 3.65), loc=(-1.85, -d * 0.5 - 0.14, 1.90), mat=mats["timber"], parent=root, bevel=0.03)
    add_box(f"{sid}_PortalR", (0.34, 0.90, 3.65), loc=(1.85, -d * 0.5 - 0.14, 1.90), mat=mats["timber"], parent=root, bevel=0.03)
    add_box(f"{sid}_PortalTop", (4.04, 0.90, 0.36), loc=(0, -d * 0.5 - 0.14, 3.85), mat=mats["timber"], parent=root, bevel=0.03)
    # Warm glowing lintel strip above the open doorway
    add_box(f"{sid}_DoorLintelGlow", (3.30, 0.16, 0.12), loc=(0, -d * 0.5 - 0.14, 3.62), mat=mats["amber_glow"], parent=root)

    # Rooftop Signboard Box cleanly mounted ON TOP of roof (y = 5.45m to 6.65m)
    add_box(f"{sid}_RooftopSignBox", (5.6, 0.44, 1.24), loc=(0, -d * 0.5 + 0.28, h + 1.00), mat=mats["charcoal"], parent=root, bevel=0.04)

    if stop["style"] == "contact":
        add_box(f"{sid}_WoodDeck", (w + 1.6, 2.4, 0.16), loc=(0, -d * 0.5 - 1.3, 0.08), mat=mats["timber"], parent=root)
        add_cylinder(f"{sid}_PondWater", 4.6, 0.10, loc=(-6.2, -d * 0.5 - 4.0, -0.02), vertices=24, mat=mats["water"], parent=root)
        for lx, ly in ((-5.4, -d * 0.5 - 3.4), (-6.7, -d * 0.5 - 4.6), (-5.8, -d * 0.5 - 4.9)):
            add_cylinder(f"{sid}_Lily_{lx}_{ly}", 0.34, 0.04, loc=(lx, ly, 0.05), vertices=10, mat=mats["ivy"], parent=root)

    # Parking bay pad + crisp white lines
    px, pz = stop["park"]
    bay_root = add_empty(f"ParkingBay_{sid}", loc=t2b(px, 0.02, pz), rot=(0, 0, yaw))
    add_box(f"{sid}_BayPad", (5.8, 3.8, 0.05), loc=(0, 0, 0.025), mat=mats["asphalt_bay"], parent=bay_root)
    add_box(f"{sid}_BayLineL", (0.12, 3.5, 0.07), loc=(-2.7, 0, 0.035), mat=mats["white_paint"], parent=bay_root)
    add_box(f"{sid}_BayLineR", (0.12, 3.5, 0.07), loc=(2.7, 0, 0.035), mat=mats["white_paint"], parent=bay_root)
    add_box(f"{sid}_BayLineMid", (0.10, 3.3, 0.07), loc=(0.0, 0, 0.035), mat=mats["white_paint"], parent=bay_root)
    for dx in (-2.0, -0.7, 0.7, 2.0):
        add_box(f"{sid}_BayDash_{dx}", (0.65, 0.12, 0.07), loc=(dx, -1.78, 0.035), mat=mats["white_paint"], parent=bay_root)
    add_box(f"{sid}_BayCurb", (6.0, 0.30, 0.18), loc=(0, 1.95, 0.09), mat=mats["concrete"], parent=bay_root)

    # Named stable Empty anchors
    sid_low = stop["id"]
    add_empty(f"park_{sid_low}", loc=t2b(px, 0.0, pz), rot=(0, 0, yaw))
    add_empty(f"door_{sid_low}", loc=t2b(*stop["door"]), rot=(0, 0, yaw))
    add_empty(f"exit_{sid_low}", loc=t2b(*stop["spawn"]), rot=(0, 0, yaw))


def build_campus():
    reset_scene()

    mats = {
        "grass": make_material("CampusGrass", (0.09, 0.16, 0.12, 1.0), roughness=0.95),
        "hills": make_material("DistantHills", (0.06, 0.10, 0.17, 1.0), roughness=0.98),
        "asphalt": make_material("RoadAsphalt", (0.09, 0.11, 0.15, 1.0), roughness=0.28, metallic=0.10),
        "puddle": make_material("WetPuddle", (0.05, 0.08, 0.14, 1.0), roughness=0.04, metallic=0.62),
        "asphalt_bay": make_material("BayAsphalt", (0.12, 0.14, 0.19, 1.0), roughness=0.40, metallic=0.08),
        "guardrail": make_material("HighwayGuardrail", (0.68, 0.70, 0.74, 1.0), roughness=0.35, metallic=0.75),
        "concrete": make_material("PaleConcrete", (0.78, 0.75, 0.70, 1.0), roughness=0.76),
        "white_paint": make_material("RoadWhitePaint", (0.92, 0.93, 0.95, 1.0), roughness=0.55),
        "timber": make_material("WarmCedarTimber", (0.56, 0.33, 0.16, 1.0), roughness=0.62),
        "timber_dark": make_material("DarkTimber", (0.30, 0.17, 0.09, 1.0), roughness=0.72),
        "charcoal": make_material("MatteCharcoal", (0.122, 0.141, 0.169, 1.0), roughness=0.60, metallic=0.14),
        "stone": make_material("WarmStone", (0.56, 0.53, 0.49, 1.0), roughness=0.88),
        "warm_floor": make_material("InteriorFloor", (0.74, 0.56, 0.36, 1.0), roughness=0.52),
        "warm_glow_wall": make_material(
            "InteriorWarmWall", (0.98, 0.74, 0.42, 1.0), roughness=0.45, emission=(1.0, 0.67, 0.27, 1.0), emission_strength=2.2
        ),
        "warm_glass": make_material(
            "WarmWindowGlass", (0.98, 0.76, 0.44, 1.0), roughness=0.12, emission=(1.0, 0.69, 0.30, 1.0), emission_strength=1.45
        ),
        "amber_glow": make_material(
            "AmberDoorGlow", (1.0, 0.78, 0.38, 1.0), roughness=0.18, emission=(1.0, 0.70, 0.28, 1.0), emission_strength=4.2
        ),
        "trunk": make_material("TreeTrunk", (0.22, 0.15, 0.11, 1.0), roughness=0.90),
        "foliage": make_material("FoliageGreen", (0.11, 0.24, 0.15, 1.0), roughness=0.88),
        "blossom": make_material("CherryBlossom", (0.86, 0.54, 0.64, 1.0), roughness=0.78),
        "ivy": make_material("LushIvy", (0.13, 0.29, 0.16, 1.0), roughness=0.85),
        "boulder": make_material("GardenBoulder", (0.34, 0.36, 0.40, 1.0), roughness=0.90),
        "water": make_material("PondWater", (0.06, 0.14, 0.26, 1.0), roughness=0.05, metallic=0.38),
    }

    # 1. Ground plane (completely flat Y=0 across the 360m highway & campus) + distant horizon hills
    #    Keep ALL hills > 100m outside the campus and 100% clear of the south highway corridor (z > 0, |x| < 95)
    add_box("GroundLawn", (260.0, 560.0, 0.4), loc=t2b(0.0, -0.2, 180.0), mat=mats["grass"])
    for i in range(12):
        ang = (i / 12.0) * math.pi * 2.0
        hx = math.cos(ang) * 115.0
        hz = math.sin(ang) * 105.0
        # Never place any hill across the southern approach highway corridor!
        if hz > 10.0 and abs(hx) < 95.0:
            continue
        add_sphere(f"Hill_{i}", 18.0 + (i % 3) * 4.0, loc=t2b(hx, -5.0, hz), scale=(1.5, 1.2, 0.48), segments=10, rings=6, mat=mats["hills"])

    # 2. Long Scenic Multi-Lane Approach Highway (z=385 -> z=16, ~369m)
    #    Wet-look asphalt, reflective blue-hour puddles, guardrails, streetlamps, palm/coastal trees & welcome kiosk
    add_box("ApproachAsphalt", (10.6, 370.0, 0.05), loc=t2b(0.0, 0.025, 200.5), mat=mats["asphalt"])
    for side in (-1, 1):
        # Pale concrete curbs along the entire highway
        add_box(f"ApproachCurb_{side}", (1.35, 365.0, 0.18), loc=t2b(side * 5.95, 0.09, 202.0), mat=mats["concrete"])
        # Crisp white solid edge lines
        add_box(f"ApproachEdgeLine_{side}", (0.15, 364.0, 0.06), loc=t2b(side * 4.85, 0.03, 202.0), mat=mats["white_paint"])
        # Metallic highway guardrails (with a clean pull-in gap on right side around Fuel Station z=196..224!)
        if side == -1:
            add_box("GuardrailL", (0.14, 336.0, 0.45), loc=t2b(-6.8, 0.52, 214.0), mat=mats["guardrail"])
        else:
            add_box("GuardrailR_South", (0.14, 152.0, 0.45), loc=t2b(6.8, 0.52, 304.0), mat=mats["guardrail"])
            add_box("GuardrailR_North", (0.14, 148.0, 0.45), loc=t2b(6.8, 0.52, 118.0), mat=mats["guardrail"])

    # Dashed white highway centerline from z=20 to z=380
    for dz in range(22, 382, 8):
        add_box(f"ApproachDash_{dz}", (0.16, 3.2, 0.06), loc=t2b(0.0, 0.03, float(dz)), mat=mats["white_paint"])

    # Subtle reflective wet blue-hour puddles along the highway
    for idx, (px, pz, pr) in enumerate([
        (-2.2, 340.0, 2.2), (1.9, 305.0, 2.5), (-1.8, 265.0, 2.0), (2.4, 232.0, 2.3),
        (-2.0, 175.0, 2.6), (2.1, 130.0, 2.1), (-1.9, 82.0, 2.4), (1.8, 48.0, 2.0),
    ]):
        add_cylinder(f"WetPuddle_{idx}", pr, 0.015, loc=t2b(px, 0.052, pz), vertices=14, mat=mats["puddle"])

    # Tall Blue-Hour Highway Streetlamps & Tropical Coastal Palm Trees along both sides
    for hz in range(52, 376, 28):
        for side in (-1, 1):
            # Skip right-side lamp/tree right in front of the Fuel Station pull-in (192..228)
            if side == 1 and 190 <= hz <= 230:
                continue
            lx = side * 7.6
            # Streetlamp pole + cantilever arm + glowing warm LED head
            add_cylinder(f"HwyLampPole_{side}_{hz}", 0.11, 6.8, loc=t2b(lx, 3.4, float(hz)), vertices=10, mat=mats["charcoal"])
            add_box(f"HwyLampArm_{side}_{hz}", (1.8, 0.12, 0.12), loc=t2b(lx - side * 0.85, 6.75, float(hz)), mat=mats["charcoal"])
            add_box(f"HwyLampHead_{side}_{hz}", (0.55, 0.24, 0.10), loc=t2b(lx - side * 1.6, 6.66, float(hz)), mat=mats["amber_glow"])

            # Tropical coastal palm / roadside tree
            tx = side * 11.5
            tz = float(hz + 12)
            add_cylinder(f"PalmTrunk_{side}_{hz}", 0.20, 6.2, loc=t2b(tx, 3.1, tz), rot=(0.06, side * -0.08, 0), vertices=10, mat=mats["trunk"])
            add_sphere(f"PalmCrown_{side}_{hz}", 2.2, loc=t2b(tx - side * 0.3, 6.4, tz), scale=(1.35, 1.35, 0.42), segments=10, rings=6, mat=mats["foliage"])

    # Architectural Welcome Kiosk beside the Entrance Gate (left side at x=-7.6, z=27.5)
    kiosk = add_empty("WelcomeKiosk", loc=t2b(-7.8, 0.0, 27.6))
    add_box("KioskBase", (2.4, 2.8, 2.9), loc=(0, 0, 1.45), mat=mats["charcoal"], parent=kiosk, bevel=0.04)
    add_box("KioskRoof", (2.9, 3.3, 0.22), loc=(0, 0, 3.02), mat=mats["timber"], parent=kiosk, bevel=0.03)
    add_box("KioskWindow", (0.12, 1.9, 1.4), loc=(1.18, 0, 1.75), mat=mats["warm_glass"], parent=kiosk)
    add_box("KioskStrip", (2.5, 2.9, 0.08), loc=(0, 0, 2.88), mat=mats["amber_glow"], parent=kiosk)

    # 3. Elliptical campus road loop + pale concrete curbs (with south gap for approach road)
    rx, rz, half_w = 24.0, 16.0, 3.2
    create_elliptical_ribbon("RoadSurface", rx - half_w, rz - half_w, rx + half_w, rz + half_w, 0.0, 0.045, 80, mats["asphalt"])
    create_elliptical_ribbon("CurbInner", rx - half_w - 0.65, rz - half_w - 0.65, rx - half_w, rz - half_w, 0.0, 0.18, 80, mats["concrete"])
    create_elliptical_ribbon("CurbOuter", rx + half_w, rz + half_w, rx + half_w + 0.65, rz + half_w + 0.65, 0.0, 0.17, 80, mats["concrete"], skip_south_gap=True)

    # 4. Grand "WELCOME TO THASZ HOME CITY" Entrance Arch
    build_entrance_gate(mats)

    # 5. Five Upgraded Architectural Pavilions + Parking Bays + Named Anchors
    for stop in STOPS:
        build_pavilion(stop, mats)

    # 6. Central Landscaped Plaza (low planters, boulders, hero blossom tree positioned so no signs are blocked)
    add_tree("CenterBlossomTree", -3.0, 1.5, 2.5, 2.4, mats["trunk"], mats["blossom"])
    add_tree("CenterGreenTree", 7.2, -1.5, 2.3, 2.0, mats["trunk"], mats["foliage"])
    for i, (bx, bz, br) in enumerate([(-6.5, -3.0, 1.0), (4.2, 4.5, 1.15), (1.0, -5.0, 0.9), (-4.0, 5.2, 0.85)]):
        add_sphere(f"Boulder_{i}", br, loc=t2b(bx, br * 0.35, bz), scale=(1.3, 1.0, 0.65), segments=8, rings=6, mat=mats["boulder"])
    for i, (fx, fz, is_pink) in enumerate([(-1.0, 6.2, True), (5.5, 2.8, False), (-8.2, 2.5, False), (2.4, -2.5, True), (-4.2, -5.2, False)]):
        add_sphere(f"CourtyardBush_{i}", 0.85, loc=t2b(fx, 0.40, fz), scale=(1.2, 1.1, 0.65), segments=8, rings=6, mat=mats["blossom"] if is_pink else mats["ivy"])

    # 7. Perimeter Trees — placed ONLY in gaps between buildings, never blocking any rooftop sign!
    perimeter_trees = [
        (-36.5, 12.5, True),
        (-28.0, -21.5, False),
        (1.0, -31.0, False),
        (27.5, -21.0, False),
        (37.5, 11.5, False),
        (-13.5, 29.0, False),
        (13.5, 29.0, False),
        (-14.0, 38.0, True),
        (14.0, 38.0, False),
    ]
    for idx, (tx, tz, blossom) in enumerate(perimeter_trees):
        add_tree(f"PerimTree_{idx}", tx, tz, 2.8, 2.4, mats["trunk"], mats["blossom"] if blossom else mats["foliage"])

    # 8. Warm Bollard Path Lights along the loop & approach road
    for i in range(16):
        ang = (i / 16.0) * math.pi * 2.0
        bx = math.cos(ang) * (rx - half_w - 0.95)
        bz = math.sin(ang) * (rz - half_w - 0.95)
        add_bollard(f"BollardLoop_{i}", bx, bz, mats["charcoal"], mats["amber_glow"])

    for bz in (29.0, 34.5, 40.0):
        add_bollard(f"BollardAppL_{bz}", -4.6, bz, mats["charcoal"], mats["amber_glow"])
        add_bollard(f"BollardAppR_{bz}", 4.6, bz, mats["charcoal"], mats["amber_glow"])

    # Named Empty anchors for car spawn and entrance gate trigger
    add_empty("spawn_car", loc=t2b(0.0, 0.45, 34.5), rot=(0, 0, 0.0))
    add_empty("gate_trigger", loc=t2b(0.0, 0.0, 23.2), rot=(0, 0, 0.0))

    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(BLEND_OUT_DIR, "campus_environment.blend"))
    export_glb(os.path.join(MODELS_OUT_DIR, "campus_environment.glb"))


if __name__ == "__main__":
    print("=== Generating Thasz Home City Blender Assets ===")
    build_car()
    build_avatar()
    build_dog()
    build_bird()
    build_campus()
    print("=== All 5 Blender GLB & .blend assets generated successfully ===")

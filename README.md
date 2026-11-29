# Portfolio Drive

A Next.js App Router portfolio that doubles as a playable blue-hour 3D driving and walking campus built with **Three.js**, **React Three Fiber**, **Drei**, **Rapier physics**, and **Blender 5.3** GLB assets.

Every stop on the 3D loop opens the same canonical portfolio page reachable from the normal header navigation, so the site works cleanly on desktop, phones, keyboards, and browsers without WebGL.

## Quick Start

```bash
npm install
npm run dev
```

Open:
- Home: `http://localhost:3000/`
- 3D Drive: `http://localhost:3000/drive`

### Verification & Production Commands

```bash
npm run typecheck
npm run lint
npm run build
npm run start
```

## Controls (`/drive`)

- **Desktop Driving**: `W A S D` or `Arrow Keys` to steer/drive/reverse · `Space` to brake · `H` for retro horn · `E` to exit the car when stopped inside a parking bay.
- **Desktop Walking**: `W A S D` or `Arrow Keys` to walk · `E` near a pavilion door to enter that section, or near your parked car to get back in.
- **Audio**: Procedural Web Audio API soundscape (engine RPM, braking, car door/ignition, horn, evening breeze/crickets, spatial bird chirps & dog barks, footsteps, door chime) with a **Sound On/Off** toggle in the top-right HUD.
- **Mobile / Touch**: On-screen **Left**, **Right**, **Drive / Walk**, **Brake / Rev**, **Horn**, and contextual **E** action buttons. Held controls release automatically on pointer cancel or window blur.
- **Recovery**: Use **Return to Home** in the top-right HUD at any time to reset to the approach road outside the **WELCOME TO THASZ HOME CITY** gate.

## Where Editable Portfolio Content Lives

- **Profile, Projects, Services, Skills, Contact**: [`src/data/portfolio.ts`](src/data/portfolio.ts)
  - Includes starter entries for *Smart Voice Learning Box*, *Citizen QR Registry*, and *StreetMobile.lk* with clearly labeled editable placeholders.
  - Replace the placeholder email and add verified `liveUrl`, `repoUrl`, and `verifiedLinks` when ready.
- **3D Campus Stops, Gate, Dog Patrols, Bird Perches, Routes**: [`src/data/world.ts`](src/data/world.ts)

## 3D Assets (Blender 5.3 -> GLB)

- **Exported GLB models**: `public/models/portfolio-drive/`
  - `campus_environment.glb` (external approach road, tall/wide **WELCOME TO THASZ HOME CITY** arch, loop road, curbs, 5 charcoal & cedar pavilions, parking bays, bollards, trees, pond, named Empty anchors)
  - `mint_hatchback.glb` (rounded mint-green retro hatchback with cream roof, rotatable wheels `wheel_fl/fr/rl/rr`, headlights & brake taillights)
  - `avatar_character.glb` (cream-hoodie character with dark backpack & limb pivots `leg_l/r`, `arm_l/r`)
  - `dog.glb` (stylized campus dog with tail & leg pivots)
  - `bird.glb` (stylized campus bird with wing pivots `wing_l/r`)
- **Source `.blend` files**: `blender/` (`campus_environment.blend`, `mint_hatchback.blend`, `avatar_character.blend`, `dog.blend`, `bird.blend`)
- **Regenerate all `.blend` and `.glb` assets**:

```powershell
& "C:\Program Files\Blender Foundation\Blender 5.3\blender.exe" --background --python scripts/generate_blender_assets.py
```

# Cat rescue album and contextual exploration — current version (2026-12-08)

Imported all sixteen owner-supplied photographs, converted to thumbnail/full-size WebP pairs with EXIF orientation applied and metadata omitted. Renamed physical book, viewpoint and viewer to 猫咪救助日志. Preserved image aspect ratio; desktop spreads and mobile single pages, full-size selection, bounded paging, focus return, and horizontal-only swipe handling. Removed the certificate-original placeholder text, retaining named honors only.

Replaced recruitment-oriented splash text with an invitation to explore a personal island. Rebuilt indoor/outdoor action controls as restrained vertical lists. Actual free-walking coordinates update nearby activity context with hysteresis; selecting an activity follows the existing camera route. Destinations and relevant windows are collapsed by default; mobile controls remain scrollable/collapsible. Cooking shows applicable steps. Activity clocks pause while viewing keepsakes or leaving the relevant area; entering the house resets nearby context.

Mounted four existing Iga Świątek photos on the rear wall beside the stair-room entrance, above the window line and clear of the existing wall certificate. Added a camera destination and isolated four-photo gallery. Moved the project board toward the rear of the house and synchronized its camera presets and route blocker. Shared path-stone layout supports actual clearance checks.

Validation: TypeScript; 225 indoor routes; 102,870 outdoor camera samples; 40 action views across six viewport sizes; 53 path stones with minimum 0.73m board clearance; 36 photo sightlines; per-position contextual menus; floor and plush regression checks; kitchen, media, boat, beach and observatory checks. Browser UI-only harness verified desktop/mobile album, high-resolution image loading, last-page bounds, restored photo focus, certificate wording, tennis-gallery wrapping, contextual activity changes, cooking steps and collapsed controls. Main app still falls back because this browser cannot create WebGL, so GPU geometry appearance is not certified. Temporary harness removed before publication.

---

# Plush return follow-up — previous version (2026-12-08)

Fixed the toy return endpoint following a camera that was walking or turning away. A motion controller retains the last held view and orientation until the toy reaches its original sofa pose. A returning-toy state prevents concurrent pickups, repeated put-down preserves that lock, and only that toy can release it. Failed approach routes cancel the pending pickup. Movement inputs are cleared during holding/return to avoid a stored wheel impulse after release. Reduced-motion returns settle immediately.

Checks: 4,800 early/full release samples at four orientations with diverging camera paths; exact rest poses; reduced-motion completion; store/action checks for approach cancellation, return ownership, repeated put-down, next pickup, independent lamps and dialog close; existing floor/GLB geometry checks and TypeScript. The fresh browser also reports WebGL unavailable, so GPU scene appearance remains unverified.

---

# Garden keepsakes, sofa toys and continuous house slab — previous version (2026-12-08)

Moved campfire and camera/hit targets in front of the pergola table, with house and lamp clearance. Replaced garden journal with a lavender album model and responsive paged viewer (two photos desktop, one mobile); six empty slots, future image enlargement, keyboard/swipe navigation and modal focus handling. Each of five path lamps toggles its emissive surfaces and actual point light independently.

Mounted the accepted GLB toys on the sofa. Picking approaches the living aisle, lifts above the armrest before moving toward the camera, supports quarter turns, returns to the original pose, and resets on navigation. Removed overlapping decorative sofa pillows. Added four named certificate entries and clickable upstairs desk sheets; original scans remain intentionally absent.

A single extruded slab now covers the entire lower footprint and balcony while retaining the stair opening. It overlaps the lower wall tops to seal the inter-storey gap. Removed only the wall-side transverse stair rail below the front window; slope, void and balcony rails retained.

Validation: 2,320 ceiling rays; balcony continuity; fire/table/house/lamp clearances; 404 pickup envelope samples using the actual GLTFLoader meshes; interior/close-up/action-frame regressions. Browser DOM/UI QA covered desktop album navigation and image enlargement, Escape return, certificate selection, independent lamp state, and 390×844 album/certificate layouts. WebGL is unavailable in the test browser, so real-time 3D shading and full animated scene appearance were not visually certified. Temporary UI harnesses removed before publication.

---

# Artwork-only easel, internship boat tour and plush review — previous version (2026-12-07)

Scoped the easel modal to the eleven artworks, including keyboard navigation and wrapping. Removed the physical dock project lantern and floating hotspot; project stories remain on the garden board. Updated obsolete dock wording.

Boat clicks and the internship navigation entry now approach the berth and start a 72-second circuit, with a centered translucent, unblurred reading pane. The two existing internship projects retain their full text. Readers can pause, page, hide the pane, or finish early along the same safe route. Returning restores the previous berth camera. Reduced-motion starts paused; 2D fallback retains the accessible internship page. Dynamic water attenuation and inverse-hull clipping travel with the boat.

Added independently modeled Kuromi, My Melody, Usagi and Kirby plush toys. The exact exported GLB is represented by the offline Blender preview at `?preview=plush`; the preview also supports interactive rotation when WebGL is available. Sofa dimensions match the existing furniture, with cushions/piping and no decorative pillows overlapping the toys in the review. Toys remain outside the production room pending visual review. Source, editable Blender scene, GLB and PNG are included.

Checks: TypeScript; 4,321 route positions, one complete orbit and original berth, minimum sampled terrain clearance 2.05m, dock clearance 1.14m and rendered-water gunwale clearance 0.33m; beach and action-view regressions. Browser UI QA passed artwork wrap/keyboard, internship paging/pause/hide and desktop/mobile layout. Full WebGL is unavailable in this browser; neither the actual GPU boat animation nor live GLB shading was visually certified. Temporary UI harnesses removed.

---

# Upright cooking view and rear observatory — previous version (2026-12-07)

- Moved the ground-floor dining chair to the east side of the coffee table, away from the west kitchen counter; rotated it west toward the table and updated its collision envelope.
- Removed the cooking camera's alternate up-vector. All indoor moves now interpolate yaw and pitch independently, keep roll at zero, limit angular velocity, and finish only after looking has settled; both the arrival and reverse route remain intact.
- Removed both chimney meshes and the chimney smoke system.
- Added a rear wooden observation deck with individual planks, low rails, step, stone approach path, warm lights, a detailed refractor on a braced tripod, finder scope, adjustment knobs, lens and eyepiece. A separate wooden table holds a physical INFP note with a bundled original green-robed elder illustration. Click or use the exploration menu to approach the telescope / note.
- Added an immersive SVG eyepiece with the Aries star pattern, interactive star descriptions, drag, zoom, focus adjustment, line / label toggles, reset and keyboard-accessible exit. Coordinates are an approximate north-up, east-left J2000 illustration, not a live observing calculation. INFP note opens in the existing accessible art modal.

Checks: 196 interior routes / 5,994 path samples; 25 exterior close-ups / 96,390 collision-envelope route samples; 39 action frames across six viewport sizes; chair facing and clearance; 5,460 camera frames with zero roll and bounded yaw. Browser UI-only harness verified the rendered starfield, selecting a star, line toggle, pointer zoom, drag, defocus / reset, Escape return, and note enlargement. Desktop and 390 × 844 layouts were inspected. Full WebGL rendering remains unavailable in the test browser, so platform appearance and fine 3D geometry were not visually certified. Temporary harnesses are removed before release.

---

# Supplied music, action framing and lavender textiles — previous version (2026-12-07)

- Bundled the four supplied AAC tracks, in sleeve order: 徐佳莹 / 寻人启事, 孙燕姿 / 真的, 五月天 / 一颗苹果, 陶喆 / Melody. Kept the encoded audio and moved metadata to the front for streaming; the UI identifies the actual song separately from the sleeve artwork. No replacement music.
- Authored a high, downward cooking camera that clears the pan rim and frames both the pan and serving plate. Coffee framing includes the single-cup transfer envelope; record framing includes all four sleeves, the complete falling/moving disc path and the player. Retreated the TV view and adjusted swing, dock and fire targets. Existing collision-aware walking routes remain the navigation backbone, with reversible camera-only arrival paths for close interactions.
- Added shared action-envelope fitting to 14 interior destinations and 23 exterior close-ups. The projection reserves the area occupied by the actual controls on desktop/portrait, updates after resizing and panel layout changes, and permits free looking plus an explicit restore-view action. Special elevated viewpoints return through their approach path before walking elsewhere.
- Changed five pairs of sheers to pale lavender at 62% opacity with lighter purple sheen; wind, pleats, open-window behavior and reduced-motion remain. Coordinated duvet, pillows, sofa, chair cushions, rugs and fabric lamp shades in lavender/plum tones while retaining wood and plants.

Validation: 37 action views over six viewport sizes and 19,254 projected envelope points; pan-rim rays to the egg, espresso housing rays and all four vinyl/headboard sightlines. Interior and exterior route / geometry regressions pass. A temporary UI-only browser harness verified all four supplied tracks loading and playing with correct durations, switching, pause, pointer seeking to 130 seconds, resume and eject. Removed the harness and diagnostics before publishing. WebGL is unavailable in the test browser; actual 3D appearance, full fine-mesh occlusion and cloth rendering remain visually unverified.

---

# One-cup coffee, playable hobbies, records and sheers — previous version (2026-12-07)

- Unified espresso and latte art around a single cup mesh and persistent drink state. It fills below the spout, withdraws forward, moves to the saucer, then enters latte art; redraw preserves the drink, while washing resets the full workflow. Moved the machine to the left side of the table and reduced it to 78% scale.
- Guitar strings trigger six plucked-string synthesized notes with visual vibration, note buttons and 1–6 keyboard input. A separate mute control is available. The racket moves out for a timing-based ball bounce game with hit/miss feedback and a session-best score.
- Replaced album-cover gallery clicks with sleeve-to-platter vinyl animation. Added a detailed bedside record player, spinning disc and tonearm, plus real HTML audio playback, pause, seek, volume, switching and error/autoplay handling. Album audio URLs are intentionally null until the owner supplies files. No substitute music is published.
- Added five pairs of translucent pleated sheers following shared upstairs window / balcony geometry. Open windows increase wind, reduced-motion stops sway, and the balcony center remains open for walking.

Checks: TypeScript/build; 196 interior route pairs and 5,832 path samples; existing furniture/kitchen checks; 121 sofa-to-TV sightline samples against the machine envelope; cup path continuity; four record paths clearing the bed headboard; missing / configured audio states; six note events; tennis timing; curtain / door clearance. A temporary UI-only harness verified the full coffee state flow, record missing-audio behavior, actual automatic playback/pause/seek/resume/switch using a generated test tone, and guitar/tennis controls. The harness and test tone were removed. WebGL remains unavailable in the browser, so actual 3D animation, cloth appearance, exact fine-mesh collision freedom, guitar timbre and device performance are not visually/audibly certified.

---

# Kitchen, seating and stair nook — previous version (2026-12-07)

- Enlarged the living-room table from 1.15 × 0.75 to 1.6 × 1.05, with separate latte, espresso-machine and paper positions. Fifteen mugs with seven existing tool/skill badges now occupy a five-tier cabinet clear of windows.
- Repurposed the kitchen counter for a lathed frying pan, hob, spice jars and serving plate. The egg game supports heat, oil, crack, season, optional flip and serve, with undercooked / ideal / overcooked / burnt feedback. Timers pause away from their station, during dialogs and when the tab is hidden.
- Added grinding / pouring / ready coffee stages, a visible coffee stream and rising liquid, then navigation into latte art. The machine front faces its visitor camera. Sofa seating lowers the viewpoint, allows free looking / TV interaction and has an explicit stand-up route.
- Corrected both indoor chairs to face their tables. Outdoor swing and shore-seat backs already face away from their table / sea. Raised the bookcase plant to its top shelf and scaled it for ceiling clearance; adjusted books to their shelf surfaces. Shared prop layout checks cover table support and hobby-object envelopes.
- Replaced solid staircase blocks with treads and thin risers, side panels and a genuine cut-out door. The under-stair nook contains a curved guitar body with strings/frets, a strung racket, balls, a storage box and warm lamp. Door rotation has a protected sweep and a safe inspection viewpoint; upstairs stair access remains unchanged.

Validation: TypeScript/build, 144 interior destination routes, 5,508 route samples, 11 main furniture envelopes, egg sequencing/timing/reset, coffee pause/resume, chair facing vectors, door sweep and hobby-object clearances. A temporary UI-only harness verified a successful cooked egg, coffee-to-latte controls, sofa/TV controls and the nook toggle/item feedback, then was removed. The browser still cannot create WebGL: these checks do not establish visual quality, all fine-mesh collisions, real 3D interaction usability or device performance.

---

# Interior refinement — previous version (2026-12-07)

This revision replaces the earlier 25-stop interior scroll tour with free looking and walking. Entries below describe historical versions.

- Added unrestricted horizontal mouse/touch looking, WASD / arrow movement, wheel movement, mobile direction buttons and destination routes through the staircase. Exit returns to the entrance along the route before the outdoor transition.
- Rebuilt the living room, kitchen and bedroom with rounded wood joinery, upholstered cushions and piping, duvet folds, drawers, handles, turned ceramics, lamps and procedural PBR surfaces. Personal material remains available through object notes, the 21-image gallery and PDFs.
- Unified interior linings, exterior walls, clapboards and window frames around 13 shared apertures. Eleven windows swing open; the balcony door opens onto a continuous upper deck. Window heights clear the kitchen shelf and upstairs desk. Stair treads meet the upper landing, with an actual floor opening and guardrails.
- Added close-up coffee drawing, heart/leaf presets, reset and pouring feedback. Windows and the balcony door have direct and menu controls. TV links use a keyboard-trapped dialog. A door safeguard avoids closing the balcony door across the camera.

Validation: `check-interior.mjs` checks 13 aperture rays, 10 main furniture envelopes, 16 stair treads, 64 destination routes and 4,698 route samples, plus balcony thresholds and floor boundaries. Existing outdoor close-up and beach checks pass. Production TypeScript/Vite build passes. A temporary UI-only harness verified coffee preset/reset state, window toggle state, and TV dialog Tab looping/Escape; it was removed before release. These checks do not verify all fine-mesh collisions, GPU rendering, manual 3D walking or freehand drawing ergonomics. The QA browser cannot create WebGL, so no rendered interior screenshot or visual acceptance is claimed.

---

# Original 3D portfolio, cel-style revision

This version restarts from the uploaded original archive. It does NOT use the previous open-front miniature or SVG world.

## Retained
- Full two-storey house, balcony, entrance animation and room layout.
- Exterior OrbitControls dragging/zoom; 25-stop interior scroll tour and keyboard controls.
- Original projects, internship, skills, photos, paintings, albums, PDF materials and contact flow.

## Changed
- MeshToonMaterial with a three-band nearest-filtered light ramp, restrained ink contours and object-space pigment variation.
- Lavender/mint palette, simplified sea reflections, pastel indoor wood and furnishings.
- Hollow exterior walls with a genuine doorway; perimeter floor trim instead of a solid interior-spanning box.
- Wider stairwell opening, corrected descent camera points and stair risers aligned with the upper floor.
- Corrected dock plank axes. Exterior camera cannot orbit through the house envelope.
- Clickable resume sheet on the existing table. Subtle shells and sand writing remain discoverable extras, with no task counters or prominent navigation.

## Run and build
`npm ci`; `npm run dev`. Build: `npm run build`.
Structural checks (Node 24): `node scripts/check-scene.mjs`.
Self-contained preview: `python scripts/package-cel-preview.py` after build; embeds image textures for local file access.

## Validation
TypeScript and production build pass. Structural regression checks cover 2525 camera path samples, walls, doorway, stair treads and floor opening; retain all 25 tour stops. The cloud browser lacks WebGL, so no new rendered 3D screenshot is claimed. GPU shader compilation, frustum/furniture collisions and physical device testing remain unverified.

## Garden refinement (2026-12-07)
The existing private 3D preview continues from this same full-house version.

- Replaced stacked cylinder terrain with a continuous vertex-painted beach, grass terrace and submerged shore. Scenery and terrain share one height function; sea foam uses the same shoreline profile.
- Added a U-shaped stone promenade, a planted reading pergola with a swinging bench and notebook, a three-project display, an easel with changeable paintings, beach seating, small lanterns, cables and clustered flowers.
- Modeled layered roof tiles, shutters, porch board joints, wind chime, cushions, pencils, kitchen drawer fronts and open coffee cups. Foliage uses curved feathered palm fronds. Repeated roof tiles, path stones and planting are instanced.
- Existing project/profile/course data supply object notes. Indoor cups, certificate and books open their notes; photos and album covers open the gallery. The existing paintings, tennis photos, education photos and albums are browsable in one 21-image gallery.
- Added focus-trapped, Escape-dismissable note and gallery dialogs, an accessible notes index, and camera/scroll pauses during inspection. Reduced oversized exterior hotspot hit regions to avoid swallowing nearby object clicks.
- Preserved the two-storey shell, all 25 tour stops, orbit and wheel interaction, personal data and PDFs. Shells and sand writing remain quiet extras. The sand surface conforms to the beach.
- Kept the earlier static fallback image explicitly labeled as an earlier version; it is not evidence of this new 3D rendering.

Validation: TypeScript + Vite build; 2,525 structural camera samples; live browser notes, project detail, gallery images, keyboard image navigation, Escape and focus-loop checks. The browser has no WebGL, so new 3D rendering, full view-frustum clearance and device frame rates remain unverified. No GPU screenshot of the new scene is claimed.

## Close-up exploration and crafted surfaces (2026-12-07)
- Added 13 outdoor viewpoints, accessed by clicking an object or the “走近看看” menu. Camera transitions approach the object; drag or arrow keys provide limited first-person looking. Return/Escape restores the saved exterior position, target and field of view. Cross-structure moves take an elevated route around the house, pergola, display and easel envelopes.
- Close-up actions include shell pickup, sand writing/erasing, swinging, changing paintings, gallery browsing, project/reading notes, internship and skill notes, contact and entering the house. Writing, modal dialogs, indoor touring and first-person looking have separate control ownership. There are now nine object notes.
- Rebuilt the boat with curved, UV-mapped, thick inner/outer strakes, ribs, benches, gunwales, sculpted oars, rowlocks and mooring ropes. Rebuilt the dock with rounded planks, nail heads, support beams, post caps and sagging ropes.
- Added bevelled house clapboards respecting openings, masonry footing, scalloped roof tiles and raised door panels. Procedural wood, paint, tile, stone, fabric and rope maps supply surface color, bump and roughness without external texture requests.
- Retained the lavender/mint art direction while using physical materials on architectural/marine surfaces, a warm sun, cool sky fill and soft shadow filtering. Mobile retains its lower-cost shadow policy.

Checks: `node scripts/check-closeups.mjs` verifies 13 viewpoints, 19,926 inter-viewpoint route samples outside authored structure envelopes, and 9,360 nondegenerate hull triangles with UVs and thickness. Existing indoor structural checks remain in place. Live browser verification covers fallback content, the added internship note and Escape focus restoration. WebGL is unavailable in the QA browser, so final GPU appearance, close-up usability and device performance have not been visually verified.

## Beach writing, dry boat and sunset (2026-12-07)
- Expanded from two shells to twelve, in varied pastel colors and sizes around the sandy coast. Each shell has its own approach view and pickup action; the main destination menu remains compact.
- Replaced the 3.5 × 1.5 writing patch with a continuous coastline mesh matching the island's rings and elevations. A world-space 2048² canvas preserves strokes across the UV seam and camera changes. Clicking the beach chooses a nearby writing view; left/right beach controls move to another area. UI clicks do not paint behind the control panel.
- Moved the house sign to the outer balcony railing, above the canopy, with a rounded wooden backing, metal mounts and a front-only printed face.
- Added a local-space, curved hull water exclusion using the boat's updated inverse world transform. The boat follows the shared ocean clock and a gently damped harbor wave field. Water is removed within the hull cross-section, not a rectangular hole around it.
- Positioned a visible low sun in front of the shore chair. Added orange horizon, pink/lavender middle sky, blue upper sky, cooler blue water and a broken warm reflection ribbon. Sun direction is shared by sky, ocean and directional light.

Validation: TypeScript and production build; existing 2,525 indoor structural samples; 23 authored close-up viewpoints and 74,844 transition samples. `node scripts/check-beach.mjs` checks 480 writing-surface ray hits/UVs, 9,362 beach-camera samples, twelve shell placements, 36,000 gunwale samples on desktop/mobile water meshes (minimum sampled freeboard 0.313 m), curved water exclusion against the hull geometry, 27 sign sightlines, and sunset framing in portrait/landscape cameras. The browser still reports unavailable WebGL. Shader rendering, full prop visibility and drawing ergonomics have not been visually verified; the older fallback cover is not a screenshot of this version.

# BRUTE 04

An interactive 3D chassis viewer for Robo War, Tug of War and Robo Soccer. Open **index.html** in a browser with WebGL 2 support. The page runs offline and includes the 3D model.

Drag to rotate and scroll or pinch to zoom. Select the ramp or soccer guide, separate the front attachment, or open the tray. In ramp mode, fit the tow eye and open **Details** to see the estimated chassis weight.

The metal chassis and polymer soccer chassis are design concepts. The weight estimates exclude the drivetrain, electronics and battery.

## Rebuild

Use Node.js 20 or newer. Run `npm ci` and then `npm run build`. Commit the generated index.html along with source changes.

- **viewer.js** contains the Three.js geometry, camera and controls.
- **build.cjs** contains the HTML and styles and bundles the page with esbuild.
- **weights.json** contains precomputed estimates for the current design. Recalculate them if the geometry or materials change.

Three.js is included under the [MIT license](THREE-LICENSE.txt).

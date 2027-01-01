# Web3D Kit · Web3D Starter

**Build a product page from a Blender model.** Drop a self-contained GLB into Studio, set the lighting, choose a finish and tune the camera. Export a static site with its own interactive viewer. The model stays in your browser until you choose to share the files.

[Studio quick start](docs/studio.md) · [Open local Studio after setup](http://127.0.0.1:4173/web3d-starter/studio/)

![Studio with the real-time camera preview and controls for light, materials and motion](docs/media/studio.webp)

[Phone layout](docs/media/studio-mobile.webp)

**Choose a starting model.** Open the [local gallery](http://127.0.0.1:4173/web3d-starter/gallery/), change the wheels on the coupe or separate the watch layers. Download the original GLB or take the preset into Studio for editing. [Explore the six templates](docs/gallery.md).

![Gallery with the Axis phone and controls for the front and rear views](docs/media/gallery.webp)

[Live demo](https://mkostoev10-hue.github.io/web3d-kit/) · [Minimal GLB viewer](https://mkostoev10-hue.github.io/web3d-kit/example/) · [Code examples](docs/recipes.md)

[Русская версия](README.ru.md) · [Build your own scene](docs/guide.md) · [Contributing](CONTRIBUTING.md)

The live links above show the last published version. To use the new tools, run this checkout locally. Studio and its downloaded player use Three.js and plain JavaScript. The original camera demo uses GSAP for its scroll-driven exploded view.

[![Windows and Ubuntu checks](https://github.com/mkostoev10-hue/web3d-kit/actions/workflows/checks.yml/badge.svg?branch=main)](https://github.com/mkostoev10-hue/web3d-kit/actions/workflows/checks.yml)
[![MIT for project code](https://img.shields.io/badge/code-MIT-242424)](LICENSE)
[![Node.js 22 or newer](https://img.shields.io/badge/Node.js-22%2B-35774a)](package.json)
[![Playwright browser suite](https://img.shields.io/badge/tests-Playwright-385997)](playwright.config.js)

![Kino 35 running in a browser, with the silver finish selected and a real-time view of the lens](docs/media/desktop.webp)

## Run locally

Install [Node.js](https://nodejs.org/) 22 or newer with npm. Open the folder of this version and start at `npm ci`. To use the public version instead, include the first two lines.

```sh
git clone https://github.com/mkostoev10-hue/web3d-kit.git
cd web3d-kit
npm ci
npm run dev
```

Open [Kino 35](http://127.0.0.1:4173/web3d-starter/) or the [minimal viewer](http://127.0.0.1:4173/web3d-starter/example/index.html). The server listens on loopback. After edits, run `npm run build` in a second terminal and refresh the page. There is no watch step.

## Developer tools in 1.3

Create a separate project in a new directory from this checkout, even without a network connection. Install its dependencies with `npm ci` when you are ready to run it.

```sh
node packages/create-web3d-kit/cli.mjs ../my-scene
npm run glb -- inspect models/kino.glb
npm run glb -- optimize models/kino.glb models/kino-small.glb
```

The [local CLI](packages/create-web3d-kit/README.md) also runs from the packaged archive. It is unpublished on npm. [Optimization](docs/optimization.md) writes a new GLB, never overwrites an existing file and leaves the active scene unchanged. Check your result in Studio.

- [Blender exporter](integrations/blender/README.md) for selected static meshes at the current frame.
- [Typed React component](integrations/react/README.md) for embedding the player in an iframe.
- [Next.js example](integrations/next/README.md) with a sample camera and a folder for your own Studio export.

## Explore the demo

- **Inspect the model.** Drag to orbit. On touchscreens, drag horizontally and scroll vertically. Focus the canvas to use the arrow keys and Home.
- **Try three finishes.** Switch between silver, graphite and tangerine. Watch the studio reflections move over the metal and coated glass.
- **See the assembly.** Scroll between the body, optics and separated lens groups. Reduced motion switches directly between views. A still image and text remain available without WebGL 2.

<details>
<summary>Watch the 12-second browser capture (GIF)</summary>

![Orbiting the camera, changing its finish and separating the lens groups](docs/media/tour.gif)

</details>

[Mobile screenshot](docs/media/mobile.webp) · [Exploded view](docs/media/assembly.webp)

## Choose a starting point

| Goal                                                   | Start here                                                             |
| ------------------------------------------------------ | ---------------------------------------------------------------------- |
| Show a Blender model with a keyboard-accessible slider | [Small viewer](example/viewer.js)                                      |
| Make a material configurator                           | [Finish buttons](index.html) and [PBR setup](studio.js)                |
| Explain how a product fits together                    | [Camera timeline](studio.js) and [scroll mapping](app.js)              |
| Generate or modify the camera mesh                     | [Model generator](scripts/model.mjs) and [source guide](docs/guide.md) |

`models/` contains the original camera GLB and fallback image. `fixtures/` contains the Blender cube. [assets.json](assets.json) links to optional CC0 assets. The demo uses no remote models, textures or fonts.

## Build and test

```sh
npm run build
npm run preview
```

The build copies an explicit file list and local npm modules into `dist/`. The output works below a project path. See [GitHub Pages and release checks](docs/release.md) before publishing.

Install Playwright browsers once per version. On Windows, run the following commands.

```sh
npx playwright install --no-shell chromium firefox webkit
npm run check
```

On Ubuntu, use a machine where installing browser system packages is allowed.

```sh
npx playwright install --with-deps --no-shell chromium firefox webkit
CI=true LIBGL_ALWAYS_SOFTWARE=1 xvfb-run -a npm run check
```

`npm run check` runs Biome, builds the site, tests canonical URL handling and starts Playwright on a separate port. `npm test` alone needs an existing build. Tests cover WebGL pixels, the model viewer, keyboard controls, browser errors, a touch viewport and fallback rendering. Mobile coverage is emulated.

## Project

[Contributors](CONTRIBUTORS.md) · [Releases](https://github.com/mkostoev10-hue/web3d-kit/releases)

[Changelog](CHANGELOG.md) · [Roadmap](ROADMAP.md) · [Security policy](SECURITY.md) · [Code of conduct](CODE_OF_CONDUCT.md)

Original code, camera artwork and captures are [MIT licensed](LICENSE). Three.js is MIT licensed. GSAP has [separate terms](THIRD_PARTY.md). Review those terms before reusing it in a visual animation builder.

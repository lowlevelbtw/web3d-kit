# create-web3d-kit

Create an editable Three.js product site in one new folder. The starter includes Kino 35, Studio, six gallery models, the small Blender viewer, GLB tools, browser checks and license notices.

## Run from the source archive

Use Node.js 22 or newer. From the root of Web3D Kit, choose a new sibling directory.

```sh
node packages/create-web3d-kit/cli.mjs ../my-scene
cd ../my-scene
npm ci --ignore-scripts
npm run dev
```

Open [Studio](http://127.0.0.1:4173/web3d-starter/studio/). Creating the files works offline, even without Git. Installing project dependencies requires registry access or a populated npm cache. Run `npm ci --offline --ignore-scripts` if all required packages are cached.

The optional folder argument defaults to `my-web3d-site`. Choose an existing parent and a new folder with a short, lowercase name such as `product-3d`. Existing folders and files are never overwritten. The CLI reads only the files listed in `template.mjs`. It skips repository administration files, other integrations and installed dependencies. It never runs npm, initializes Git or publishes a site.

## Pack the CLI locally

Use a reviewed Git checkout. Confirm the staged file list and both version numbers first. The prepack step reads the allowlisted Git blobs from the index, refuses unstaged changes to them, and writes a generated snapshot under `packages/create-web3d-kit/dist/`. The CLI in the tarball uses that snapshot. This keeps the generated site reproducible after the original checkout is removed.

```sh
npm pack ./packages/create-web3d-kit --offline
npm exec --offline --package=./create-web3d-kit-1.3.0.tgz -- create-web3d-kit ../my-scene
```

Review the archive before distribution. A registry command such as `npm create web3d-kit@1.3.0 my-scene` is appropriate **only after** the project owner publishes and verifies that exact npm package and version. The local commands above do not publish anything.

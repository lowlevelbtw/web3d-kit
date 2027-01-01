# Web3D Kit for Next.js

Run a local App Router example with the [React component](../react/Web3DViewer.tsx). The default scene uses the Kino 35 model with Studio's standalone player. The app also accepts a complete exported site.

## Run from the repository root

Use Node.js 22 or newer and npm. This example uses its own package lock. It does not add framework dependencies to the root project.

```sh
npm ci --ignore-scripts
npm run build
cd integrations/next
npm ci --ignore-scripts
npm run dev
```

Open [the example](http://127.0.0.1:4509/). Stop the dev server before starting a production server on the same port.

## Use your own model

1. Confirm you have permission to display the model. Download a ZIP from Studio and extract the complete site into `integrations/next/public/product/`. The entry file must be `public/product/index.html` with no additional wrapper directory.
2. Run `npm run dev` again from this folder. The example prefers your export and never writes into `public/product/`. It keeps generated files in `generated/` and the default camera in `public/web3d-sample/`. Move your export outside `public/` to restore the default.
3. Check the product in the embedded view. Rotate it with the slider, reset the view and follow **Open standalone**. Use the browser's Back action to return.

Only use trusted exports. Any file in `public/` can be served even if it is ignored by Git. The private example is marked `noindex`. Before deploying, review all public assets and configure the canonical URL for your own domain.

## Production checks

In this folder, run

```sh
npm run typecheck
npm test
npm run build
npm start
```

The tests exercise server rendering, titles and the path restrictions. `prepare.mjs` runs before development, tests and builds, copies the component from the sibling React directory and reads the Studio export manifest from the root build for the default scene. After editing Studio, rebuild at the repository root first. After changing the component or export, restart the dev server or rebuild this app before `npm start`.

For a separate application, copy just the [component](../react/README.md) and your export. See the [Next.js public folder guide](https://nextjs.org/docs/app/api-reference/file-conventions/public-folder) for static asset paths.

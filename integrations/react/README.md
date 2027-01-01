# Embed a Web3D Studio export with React

[Web3DViewer.tsx](Web3DViewer.tsx) renders an iframe in a React page. The viewer runs Three.js in its own document, so the React application does not need to bundle WebGL dependencies. The component works in server-rendered pages and in the browser.

1. In Studio, download a site using a model you have permission to display.
2. Extract the whole ZIP under your app's `public/product/`. Confirm that `public/product/index.html`, `model.glb`, `vendor/`, the runtime files and license notices are present. Serve the app over HTTP or HTTPS.
3. Copy the component into your source folder and give it a descriptive title and a root-relative path.

```tsx
import { Web3DViewer, type Web3DViewerProps } from "./Web3DViewer";

const product = {
	src: "/product/index.html",
	title: "Kino 35 camera in silver, interactive view",
} satisfies Web3DViewerProps;

export default function ProductPage() {
	return (
		<main>
			<h1>Kino 35</h1>
			<div style={{ height: "70dvh" }}>
				<Web3DViewer {...product} loading="eager" />
			</div>
			<a href={product.src}>Open standalone</a>
		</main>
	);
}
```

If your app uses a base path, include it in the URL, for example `/shop/product/index.html`. Use an explicit HTML filename with static hosts that do not serve directory indexes. The iframe fills its parent with a minimum height of 22rem. Below the fold, omit `loading` to use lazy loading. Pass `className` to style the frame. Scroll-controlled motion responds to scrolling inside the viewer.

**Trust boundary.** Only serve exports you created and reviewed. An iframe on the same origin runs its scripts with access to that origin. The path check accepts basic local paths and simple query strings, but does not make untrusted HTML safe. Keep the URL under application control. Provide a separate text description of the product for people who cannot use WebGL.

For a runnable example and tests, see the [Next.js app](../next/README.md).

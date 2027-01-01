const path = require("node:path");
const { test, expect } = require("@playwright/test");

test("Three.js + GSAP + WebGL", async ({ page, viewport }) => {
	const errors = [];
	page.on("pageerror", (error) => errors.push(error.message));
	page.on("console", (message) => {
		if (message.type() === "error") errors.push(message.text());
	});
	const files = {
		"/utils/SkeletonUtils.js":
			"node_modules/three/examples/jsm/utils/SkeletonUtils.js",
		"/three.module.js": "node_modules/three/build/three.module.js",
		"/three.core.js": "node_modules/three/build/three.core.js",
		"/gsap.js": "node_modules/gsap/dist/gsap.min.js",
		"/loaders/GLTFLoader.js":
			"node_modules/three/examples/jsm/loaders/GLTFLoader.js",
		"/utils/BufferGeometryUtils.js":
			"node_modules/three/examples/jsm/utils/BufferGeometryUtils.js",
		"/cube.glb": "fixtures/cube.glb",
	};
	await page.route("https://test.invalid/**", (route) => {
		const key = new URL(route.request().url()).pathname;
		if (key === "/")
			return route.fulfill({
				contentType: "text/html",
				body: '<!doctype html><meta name="viewport" content="width=device-width"><link rel="icon" href="data:,"><script type="importmap">{"imports":{"three":"/three.module.js"}}</script><script src="/gsap.js"></script><body></body>',
			});
		return files[key]
			? route.fulfill({ path: path.resolve(__dirname, files[key]) })
			: route.abort();
	});
	await page.goto("https://test.invalid/");
	const result = await page.evaluate(async () => {
		const T = await import("/three.module.js");
		const render = new T.WebGLRenderer();
		render.setSize(200, 200);
		document.body.append(render.domElement);
		const scene = new T.Scene(),
			camera = new T.PerspectiveCamera(50, 1, 0.1, 100);
		camera.position.z = 5;
		const { GLTFLoader } = await import("/loaders/GLTFLoader.js");
		const model = await new GLTFLoader().loadAsync("/cube.glb");
		const cube = model.scene.getObjectByName("Cube");
		cube.material.dispose();
		cube.material = new T.MeshBasicMaterial({ color: 0xff0000 });
		scene.add(cube);
		await gsap.to(cube.rotation, { y: 1, duration: 0.25 });
		const target = new T.WebGLRenderTarget(200, 200);
		render.setRenderTarget(target);
		render.render(scene, camera);
		const pixel = new Uint8Array(4);
		const background = new Uint8Array(4);
		render.readRenderTargetPixels(target, 100, 100, 1, 1, pixel);
		render.readRenderTargetPixels(target, 0, 0, 1, 1, background);
		render.setRenderTarget(null);
		render.render(scene, camera);
		target.dispose();
		cube.geometry.dispose();
		cube.material.dispose();
		render.dispose();
		return {
			angle: cube.rotation.y,
			pixel: Array.from(pixel),
			background: Array.from(background),
			width: innerWidth,
		};
	});
	expect(errors).toEqual([]);
	expect(result.width).toBe(viewport.width);
	expect(result.angle).toBeCloseTo(1);
	expect(result.pixel).toEqual([255, 0, 0, 255]);
	expect(result.background).toEqual([0, 0, 0, 255]);
});

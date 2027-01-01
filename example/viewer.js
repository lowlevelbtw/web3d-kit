const slider = document.querySelector("input");
const statusText = document.querySelector("#status");
const canvas = document.querySelector("canvas");
async function start() {
	const [T, { GLTFLoader }] = await Promise.all([
		import("three"),
		import("../vendor/loaders/GLTFLoader.js"),
	]);
	const context = canvas.getContext("webgl2", { antialias: true, alpha: true });
	if (!context) throw new Error("No WebGL 2");
	const renderer = new T.WebGLRenderer({
		canvas,
		context,
		alpha: true,
		antialias: true,
	});
	const scene = new T.Scene();
	const camera = new T.PerspectiveCamera(
		40,
		canvas.width / canvas.height,
		0.01,
		100,
	);
	const key = new T.DirectionalLight(0xfff4e6, 3.2);
	key.position.set(4, 6, 2);
	scene.add(key, new T.HemisphereLight(0xffffff, 0x585570, 1.35));
	const { scene: model } = await new GLTFLoader().loadAsync(
		"../fixtures/cube.glb",
	);
	model.traverse((obj) => {
		if (obj.isMesh) obj.material.color.set(0xff521c);
	});
	const bounds = new T.Box3().setFromObject(model);
	const pivot = new T.Group();
	model.position.sub(bounds.getCenter(new T.Vector3()));
	pivot.add(model);
	scene.add(pivot);
	const radius = bounds.getBoundingSphere(new T.Sphere()).radius;
	pivot.scale.setScalar(1 / radius);
	camera.position.set(0, 1.38, 3.05);
	camera.lookAt(0, 0, 0);

	function render() {
		pivot.rotation.y = T.MathUtils.degToRad(Number(slider.value));
		document.querySelector("output").value = `${slider.value}°`;
		renderer.render(scene, camera);
	}
	function ready() {
		if (context.isContextLost()) return;
		render();
		slider.disabled = false;
		statusText.textContent = "";
	}
	slider.oninput = render;
	canvas.addEventListener("webglcontextrestored", ready);
	ready();
}
canvas.addEventListener("webglcontextlost", (event) => {
	event.preventDefault();
	slider.disabled = true;
	statusText.textContent = "3D paused. Waiting for WebGL to recover.";
});
start().catch(() => {
	canvas.hidden = true;
	statusText.textContent = "This example needs WebGL 2 and a local GLB file.";
});

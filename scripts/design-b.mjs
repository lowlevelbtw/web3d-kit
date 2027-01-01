// Regenerate the three original product models with node scripts/design-b.mjs.
import { mkdirSync, writeFileSync } from "node:fs";
import * as T from "three";
import { GLTFExporter } from "three/addons/exporters/GLTFExporter.js";
import {
	mergeGeometries,
	mergeVertices,
} from "three/addons/utils/BufferGeometryUtils.js";
import { mesh } from "./design-b/core.mjs";
import { headphones } from "./design-b/headphones.mjs";
import { phone } from "./design-b/phone.mjs";
import { sneaker } from "./design-b/sneaker.mjs";
import { addTexture } from "./design-b/wallpaper.mjs";

// Coalesce the small details without merging movable groups or painted surfaces.
function assemble(group, center) {
	const materials = new Map();
	group.traverse((obj) => {
		if (!obj.isMesh) return;
		const geo = obj.geometry.clone();
		if (!["OLED", "Mesh"].includes(obj.material.name))
			geo.deleteAttribute("uv");
		geo.applyMatrix4(obj.matrixWorld);
		const batch = materials.get(obj.material) ?? [];
		batch.push(geo.index ? geo : mergeVertices(geo));
		materials.set(obj.material, batch);
	});
	const pivot = new T.Box3().setFromObject(group).getCenter(new T.Vector3());
	group.clear();
	group.position.subVectors(pivot, center);
	group.rotation.set(0, 0, 0);
	for (const [material, parts] of materials) {
		const geo = mergeGeometries(parts);
		if (!geo) throw Error(`Invalid geometry in ${group.name}`);
		geo.translate(-pivot.x, -pivot.y, -pivot.z);
		mesh(group, material, geo).name = `${material.name}_${group.name}`;
	}
}

// GLB export only needs this part of FileReader in Node.
globalThis.FileReader = class {
	async readAsArrayBuffer(blob) {
		this.result = await blob.arrayBuffer();
		this.onloadend();
	}
};
const output = new URL("../models/templates/", import.meta.url);
mkdirSync(output, { recursive: true });
for (const [id, build] of Object.entries({ phone, headphones, sneaker })) {
	const scene = new T.Scene();
	build(scene);
	scene.updateMatrixWorld(true);
	const center = new T.Box3().setFromObject(scene).getCenter(new T.Vector3());
	for (const group of scene.children) assemble(group, center);
	const exporter = new GLTFExporter();
	exporter.register(addTexture);
	const data = await exporter.parseAsync(scene, { binary: true });
	writeFileSync(new URL(`${id}.glb`, output), new Uint8Array(data));
	console.log(`${id}: ${data.byteLength} bytes`);
}

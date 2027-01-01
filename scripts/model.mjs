// Rebuild the original, texture-free camera mesh with npm run model.
import { mkdirSync, writeFileSync } from "node:fs";
import * as T from "three";
import { GLTFExporter } from "three/addons/exporters/GLTFExporter.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import {
	mergeGeometries,
	mergeVertices,
} from "three/addons/utils/BufferGeometryUtils.js";

const pi = Math.PI;
const camera = new T.Group();
camera.name = "Kino";
function material(name, color, metalness = 0.75, roughness = 0.29) {
	return new T.MeshStandardMaterial({ name, color, metalness, roughness });
}
const finish = material("Finish", 0xd4d2cd, 0.83, 0.32);
const chrome = material("Chrome", 0xd8d8d5, 0.95, 0.19);
const grip = material("Grip", 0x252526, 0.12, 0.66);
const black = material("Enamel", 0x17171a, 0.55, 0.35);
const dark = material("Anodized", 0x343538, 0.81, 0.29);
const rubber = material("Rubber", 0x151517, 0.06, 0.7);
const red = material("Vermilion", 0xff420e, 0.23, 0.29);
const glass = material("Glass", 0x202638, 0.48, 0.09);
const white = material("Ivory", 0xf1e9d5, 0.06, 0.45);
function part(name, x, y, z) {
	const group = new T.Group();
	group.name = name;
	group.position.set(x, y, z);
	camera.add(group);
	return group;
}
const shell = part("Body", 0, 0, 0);
function mesh(parent, geo, mat, x, y, z) {
	const obj = new T.Mesh(geo, mat);
	obj.position.set(x, y, z);
	parent.add(obj);
	return obj;
}
function box(mat, x, y, z, w, h, d, r = 0.025) {
	return mesh(
		shell,
		mergeVertices(new RoundedBoxGeometry(w, h, d, 2, r)),
		mat,
		x,
		y,
		z,
	);
}
function disc(group, mat, z, r, depth, x = 0, y = 0) {
	const geo = new T.CylinderGeometry(r, r, depth, 80).rotateX(pi / 2);
	return mesh(group, geo, mat, x, y, z);
}
function ring(group, mat, z, r, thickness) {
	return mesh(group, new T.TorusGeometry(r, thickness, 8, 96), mat, 0, 0, z);
}
function ridges(group, mat, z, r, length, count) {
	const geo = new T.CylinderGeometry(r, r, length, count * 2, 1, true);
	const p = geo.attributes.position;
	for (let i = 0; i < p.count; i++) {
		if ((i % (count * 2 + 1)) % 2) {
			const k = 1 - 0.014 / r;
			p.setXYZ(i, p.getX(i) * k, p.getY(i), p.getZ(i) * k);
		}
	}
	geo.computeVertexNormals();
	mesh(group, geo.rotateX(pi / 2), mat, 0, 0, z);
}

// Rangefinder body, vulcanized wrap and removable base plate
box(black, 0, 0, 0, 4.58, 2.67, 1.28, 0.19);
box(grip, 0, -0.22, 0, 4.62, 1.9, 1.32, 0.155);
box(finish, 0, 1.045, 0, 4.62, 0.605, 1.32, 0.12);
box(finish, 0, -1.257, 0, 4.62, 0.15, 1.32, 0.065);
box(dark, 0, -1.176, 0, 4.56, 0.02, 1.3, 0.009);
box(grip, -1.862, -0.225, 0.607, 0.76, 1.9, 0.44, 0.18);
box(black, -1.47, -0.225, 0.67, 0.025, 1.86, 0.05, 0.01);
box(black, 0, -0.38, -0.663, 3.26, 1.29, 0.045);
box(dark, 0, 0.42, -0.665, 3.26, 0.23, 0.045);
box(black, 1.69, 1.03, -0.663, 0.81, 0.51, 0.16, 0.07);
box(glass, 1.69, 1.03, -0.747, 0.67, 0.365, 0.025);
for (const side of [-1, 1]) {
	box(chrome, side * 2.321, 0.47, 0, 0.16, 0.23, 0.35, 0.06);
	box(black, side * 2.403, 0.47, 0, 0.01, 0.105, 0.21, 0.005);
	const eye = mesh(
		shell,
		new T.TorusGeometry(0.135, 0.029, 8, 32),
		chrome,
		side * 2.439,
		0.446,
		0,
	);
	eye.rotation.y = pi / 2;
	for (const z of [-0.46, 0.46]) {
		const screw = disc(shell, dark, z, 0.042, 0.013, side * 2.09, 1.34);
		screw.rotation.x = pi / 2;
		box(black, side * 2.09, 1.347, z, 0.065, 0.004, 0.012, 0.001).rotation.y =
			side * 0.6;
	}
}

// Optical windows, orange shutter release, accessory shoe, milled dials
box(black, 1.698, 1.043, 0.665, 0.805, 0.478, 0.08, 0.053);
box(dark, 1.695, 1.043, 0.708, 0.713, 0.402, 0.019);
box(glass, 1.695, 1.043, 0.725, 0.64, 0.336, 0.025);
box(black, 1.07, 1.043, 0.669, 0.231, 0.42, 0.06);
box(white, 1.07, 1.043, 0.705, 0.186, 0.369, 0.022);
for (let i = 0; i < 7; i++)
	box(chrome, 1.07, 0.9 + 0.048 * i, 0.718, 0.176, 0.012, 0.005, 0.002);
box(black, 0.61, 1.041, 0.664, 0.49, 0.315, 0.059);
box(glass, 0.61, 1.041, 0.698, 0.39, 0.219, 0.02);
disc(shell, red, 0.679, 0.091, 0.044, -0.14, 1.056);
disc(shell, black, 0.665, 0.133, 0.06, -1.208, 0.486);
disc(shell, chrome, 0.701, 0.097, 0.024, -1.208, 0.486);
disc(shell, red, 0.722, 0.069, 0.03, -1.208, 0.486);
for (const [x, r, h, mat] of [
	[-1.846, 0.326, 0.176, dark],
	[-0.65, 0.39, 0.201, black],
	[1.728, 0.41, 0.165, finish],
]) {
	const dial = part(`Dial${x}`, x, 1.338, 0);
	dial.rotation.x = -pi / 2;
	disc(dial, black, 0.021, r + 0.014, 0.045);
	disc(dial, mat, h / 2 + 0.041, r, h);
	ridges(dial, mat, h / 2 + 0.04, r + 0.011, h * 0.77, 64);
	disc(dial, mat, h + 0.041, r * 0.92, 0.013);
	if (x < -1) {
		disc(dial, chrome, h + 0.057, r * 0.77, 0.035);
		disc(dial, red, h + 0.102, r * 0.64, 0.071);
	} else {
		disc(dial, dark, h + 0.055, r * 0.36, 0.02);
		for (let i = 0; i < 24; i++) {
			const a = (i * pi) / 12;
			mesh(
				dial,
				new T.BoxGeometry(0.013, i % 3 ? 0.037 : 0.078, 0.006),
				x < 0 ? white : black,
				0.303 * Math.sin(a),
				0.303 * Math.cos(a),
				h + 0.051,
			).rotation.z = -a;
		}
	}
}
box(black, 0.532, 1.355, 0, 0.725, 0.038, 0.703, 0.014);
for (const x of [0.26, 0.804])
	box(chrome, x, 1.386, 0, 0.153, 0.068, 0.7, 0.018);

// Each lens assembly has its own origin so it can slide along the optical axis.
const mount = part("Mount", 0.268, -0.178, 0.65);
disc(mount, black, 0.047, 1.112, 0.112);
disc(mount, chrome, 0.131, 1.079, 0.084);
disc(mount, dark, 0.181, 1.01, 0.069);
disc(mount, black, 0.219, 0.83, 0.04);
disc(mount, glass, 0.243, 0.652, 0.015);
for (let i = 0; i < 6; i++)
	disc(
		mount,
		black,
		0.18,
		0.031,
		0.015,
		0.97 * Math.cos((i * pi) / 3),
		0.97 * Math.sin((i * pi) / 3),
	);
disc(mount, red, 0.184, 0.041, 0.017, 0, 1.028);
const barrel = part("Barrel", 0.268, -0.178, 0.869);
disc(barrel, black, 0.281, 0.969, 0.549);
ring(barrel, dark, 0.025, 0.959, 0.018);
disc(barrel, dark, 0.164, 0.984, 0.224);
ridges(barrel, dark, 0.161, 0.997, 0.194, 128);
ring(barrel, chrome, 0.29, 0.968, 0.01);
disc(barrel, dark, 0.411, 0.951, 0.17);
disc(barrel, black, 0.552, 0.934, 0.04);
disc(barrel, glass, 0.58, 0.65, 0.02);
const focus = part("Focus", 0.268, -0.178, 1.428);
disc(focus, black, 0.201, 0.956, 0.409);
ridges(focus, black, 0.191, 0.971, 0.312, 128);
ring(focus, dark, 0.375, 0.95, 0.016);
disc(focus, dark, 0.431, 0.914, 0.061);
disc(focus, black, 0.47, 0.887, 0.028);
disc(focus, glass, 0.49, 0.57, 0.028);
const optics = part("Optics", 0.268, -0.178, 1.915);
disc(optics, dark, 0.049, 0.875, 0.1);
ring(optics, black, 0.103, 0.852, 0.023);
disc(optics, rubber, 0.111, 0.826, 0.025);
for (let i = 0; i < 5; i++)
	ring(
		optics,
		i % 2 ? black : dark,
		0.132 + i * 0.004,
		0.62 - i * 0.028,
		0.014,
	);
const dome = mesh(
	optics,
	new T.SphereGeometry(0.502, 64, 24),
	material("Coating", 0x1d2231, 0.21, 0.15),
	0,
	0,
	0.131,
);
dome.scale.z = 0.239;

// Batch stationary surfaces by material to reduce draw calls without losing movable groups.
for (const group of camera.children) {
	const batches = new Map();
	for (const obj of group.children) {
		obj.updateMatrix();
		const list = batches.get(obj.material) ?? [];
		list.push(obj.geometry.applyMatrix4(obj.matrix));
		batches.set(obj.material, list);
	}
	group.clear();
	for (const [mat, geos] of batches) {
		const merged = mergeGeometries(geos);
		if (!merged) throw new Error(`Cannot merge ${mat.name}`);
		mesh(group, merged, mat, 0, 0, 0);
	}
}

// GLTFExporter only needs the async Blob reader for binary, texture-free output.
globalThis.FileReader = class {
	async readAsArrayBuffer(blob) {
		this.result = await blob.arrayBuffer();
		this.onloadend();
	}
};
const buffer = await new GLTFExporter().parseAsync(camera, { binary: true });
mkdirSync("models", { recursive: true });
writeFileSync("models/kino.glb", new Uint8Array(buffer));
console.log(buffer.byteLength, "bytes");

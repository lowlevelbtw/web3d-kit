import * as T from "three";
import { box, disc, finish, lathe, mesh, part, pi, surface } from "./core.mjs";

// Unlike an inflated box, the front-view corner radius can exceed the thickness.
function slab(parent, mat, w, h, r, z, d, x = 0, y = 0) {
	const n = 14,
		quarter = pi / 2;
	const bevel = Math.min(0.028, d * 0.42, r * 0.55);
	const sides = [
		[bevel, -d / 2],
		[bevel * 0.23, -d / 2 + bevel * 0.25],
		[0, -d / 2 + bevel],
		[0, d / 2 - bevel],
		[bevel * 0.23, d / 2 - bevel * 0.25],
		[bevel, d / 2],
	];
	const geo = surface(4 * n, sides.length, (i, j) => {
		const q = Math.floor(i / n),
			a = q * quarter + (quarter * (i % n)) / (n - 1);
		const radius = r - sides[j][0];
		return [
			(q === 0 || q === 3 ? 1 : -1) * (w / 2 - r) + radius * Math.cos(a),
			(q < 2 ? 1 : -1) * (h / 2 - r) + radius * Math.sin(a),
			sides[j][1],
		];
	});
	const face = geo.attributes.position;
	const triangles = Array.from(geo.index.array);
	for (const end of [false, true]) {
		const first = end ? face.count - 4 * n : 0;
		for (let i = 0; i < 4 * n; i++)
			geo.attributes.normal.setXYZ(first + i, 0, 0, end ? 1 : -1);
		for (let i = 1; i < 4 * n - 1; i++) {
			const a = first + i,
				b = a + 1;
			triangles.push(first, end ? a : b, end ? b : a);
		}
	}
	geo.setIndex(triangles);
	return mesh(parent, mat, geo, x, y, z);
}

export function phone(scene) {
	const frost = finish("Paint_Pearl", 0xd6d1c6, 0.3, 0.4);
	const rim = finish("Paint_Trim", 0xbcb7ae, 0.79, 0.32);
	const steel = finish("Titanium", 0xbcb9b1, 0.85, 0.26);
	const bright = finish("Polished", 0xefede7, 0.98, 0.17);
	const dark = finish("Gunmetal", 0x35363a, 0.67, 0.28);
	const ink = finish("Gasket", 0x08080b, 0.1, 0.61);
	const glass = finish("Crystal", 0x0b0b0d, 0.1, 0.34);
	const optic = finish("Optical", 0x070817, 0.05, 0.21);
	const blue = finish("Coating", 0x142042, 0.55, 0.24);
	const flash = finish("Flash", 0xfff3da, 0.23, 0.27);
	const pale = finish("Ceramic", 0xe9e0cc, 0.1, 0.46);
	const frame = part(scene, "Frame", [0, 0, 0]);
	slab(frame, steel, 2.272, 4.61, 0.387, 0, 0.208);
	for (const s of [-1, 1]) {
		for (const y of [-1.65, 1.65])
			box(frame, rim, 0.005, 0.043, 0.173, 0, s * 1.136, y, 0);
	}
	for (const [x, y, h] of [
		[1.13, 0.35, 0.595],
		[-1.13, 0.463, 0.363],
		[-1.13, 0.932, 0.363],
		[-1.13, 1.394, 0.243],
	]) {
		box(frame, dark, 0.032, h + 0.024, 0.097, 0.016, x, y, 0);
		box(frame, steel, 0.063, h, 0.089, 0.029, x, y, 0);
	}
	const display = part(scene, "Display", [0, 0, 0.71]);
	const oled = finish("OLED", 0x000000, 0.06, 0.31);
	oled.emissive.setHex(0xffffff);
	slab(display, ink, 2.247, 4.584, 0.369, 0.106, 0.027);
	const panel = slab(display, oled, 2.149, 4.486, 0.326, 0.12, 0.005).geometry;
	const uv = [];
	const pos = panel.attributes.position;
	for (let i = 0; i < pos.count; i++)
		uv.push(0.5 + pos.getX(i) / 2.149, 0.5 - pos.getY(i) / 4.486);
	panel.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
	slab(display, ink, 0.528, 0.148, 0.073, 0.124, 0.003, 0, 2.079);
	disc(display, glass, 0.054, 0.002, 0.179, 2.079, 0.126, 24);
	disc(display, blue, 0.037, 0.003, 0.179, 2.079, 0.128, 24);
	slab(display, pale, 0.62, 0.017, 0.008, 0.125, 0.002, 0, -2.15);
	const back = part(scene, "Frost", [0, 0, -0.42]);
	back.rotation.y = pi;
	slab(back, frost, 2.237, 4.575, 0.364, 0.108, 0.022);
	slab(back, frost, 1.285, 1.325, 0.312, 0.15, 0.097, -0.402, 1.545);
	slab(back, rim, 1.247, 1.287, 0.295, 0.195, 0.015, -0.402, 1.545);
	slab(back, frost, 1.219, 1.259, 0.283, 0.203, 0.008, -0.402, 1.545);
	disc(back, steel, 0.118, 0.015, -0.125, 1.995, 0.208);
	disc(back, pale, 0.105, 0.017, -0.125, 1.995, 0.211);
	disc(back, flash, 0.071, 0.017, -0.125, 1.995, 0.213);
	disc(back, glass, 0.131, 0.017, -0.125, 1.097, 0.211);
	disc(back, dark, 0.108, 0.018, -0.125, 1.097, 0.212);
	disc(back, ink, 0.025, 0.007, 0.078, 1.217, 0.21, 16);

	for (const [x, y, label] of [
		[-0.709, 1.856, "Wide"],
		[-0.709, 1.232, "Tele"],
		[-0.123, 1.547, "Ultra"],
	]) {
		const camera = part(scene, label, [-x * 0.12, 0, -0.79]);
		camera.rotation.y = pi;
		mesh(
			camera,
			rim,
			lathe(
				[
					[0.29, 0.206],
					[0.286, 0.213],
					[0.272, 0.237],
					[0.272, 0.287],
					[0.265, 0.296],
					[0.247, 0.294],
					[0.241, 0.284],
				],
				64,
			),
			x,
			y,
			0,
		);
		mesh(
			camera,
			bright,
			lathe(
				[
					[0.273, 0.278],
					[0.273, 0.29],
					[0.264, 0.297],
					[0.251, 0.297],
					[0.242, 0.291],
				],
				64,
			),
			x,
			y,
			0,
		);
		disc(camera, ink, 0.248, 0.082, x, y, 0.25, 64);
		disc(camera, glass, 0.229, 0.022, x, y, 0.282, 64);
		const r = label === "Wide" ? 0.149 : label === "Ultra" ? 0.126 : 0.138;
		mesh(
			camera,
			optic,
			lathe([
				[r, 0.293],
				[r * 0.82, 0.3],
				[r * 0.65, 0.301],
				[r * 0.34, 0.298],
				[0.0001, 0.297],
			]),
			x,
			y,
			0,
		);
		mesh(
			camera,
			blue,
			lathe([
				[r * 0.85, 0.299],
				[r * 0.72, 0.302],
				[r * 0.65, 0.301],
			]),
			x,
			y,
			0,
		);
		disc(camera, ink, r * 0.44, 0.009, x, y, 0.297, 32);
		const reflection = disc(
			camera,
			blue,
			r * 0.33,
			0.006,
			x - r * 0.36,
			y + r * 0.24,
			0.301,
			24,
		);
		reflection.scale.x = 0.54;
		reflection.rotation.z = -0.58;
		disc(camera, dark, 0.012, 0.005, x - r * 0.37, y + r * 0.295, 0.304, 12);
	}
}

import * as T from "three";
import {
	box,
	disc,
	finish,
	lathe,
	mesh,
	part,
	pi,
	point,
	surface,
	tau,
	tube,
} from "./core.mjs";

// The cross-section of the sprung headband is a rounded strip.
// Its width tapers towards the joints, independently of the padding.
function arc(parent, mat, extent, radius, thickness, width, depth = 0) {
	const path = surface(16, 57, (i, j) => {
		const t = (j / 28 - 1) * extent,
			a = (i * tau) / 16;
		const soft = (v) => Math.sign(v) * Math.sqrt(Math.abs(v));
		const taper = Math.min(1, Math.sqrt(Math.min(j + 0.05, 56.05 - j) / 1.25));
		const edge = thickness * soft(Math.cos(a)) * taper;
		const z =
			depth +
			width * soft(Math.sin(a)) * (1 - 0.3 * Math.abs(Math.sin(t))) * taper;
		return [
			(radius + edge) * Math.sin(t),
			-0.15 + (radius + 0.36 + edge) * Math.cos(t),
			z,
		];
	});
	return mesh(parent, mat, path);
}

export function headphones(scene) {
	const paint = finish("Paint_Pearl", 0xcec9be, 0.69, 0.32);
	const steel = finish("Alloy", 0xbfbcb7, 0.83, 0.24);
	const titanium = finish("Knurl", 0x747475, 0.73, 0.31);
	const black = finish("Rubber", 0x111116, 0.1, 0.62);
	const dark = finish("Housing", 0x2a2a2e, 0.42, 0.33);
	const hide = finish("Nappa", 0x242328, 0.08, 0.73);
	const weave = finish("Weave", 0x35343a, 0.06, 0.85);
	const white = finish("Index", 0xf8eacc, 0.1, 0.41);

	const band = part(scene, "Headband", [0, 0.72, 0]);
	arc(band, steel, 1.574, 1.8, 0.039, 0.258);
	arc(band, dark, 1.26, 1.8, 0.074, 0.327);
	arc(band, hide, 1.12, 1.693, 0.104, 0.297);
	for (const s of [-1, 1]) {
		const label = s > 0 ? "Right" : "Left";
		const tilt = new T.Euler(-0.17, s * 1.44, 0, "YXZ");
		const outer = point(0, 0, 1).applyEuler(tilt);
		const pivot = point(1.8 * s, -0.15, 0);
		const center = pivot.clone().sub(point(0, 1.22, 0.255).applyEuler(tilt));
		const make = (suffix, shift) => {
			const group = part(
				scene,
				label + suffix,
				outer.clone().multiplyScalar(shift).toArray(),
			);
			group.rotation.copy(tilt);
			group.position.copy(center);
			return group;
		};
		const frame = make("Yoke", 0);
		const pad = make("Cushion", -0.48);
		const cup = make("Cup", 0.58);
		// A fork runs around the housing and terminates in two machined pivots.
		const arch = Array.from({ length: 29 }, (_, i) =>
			point(
				0.972 * Math.cos((i * pi) / 28),
				1.072 * Math.sin((i * pi) / 28),
				0.255,
			),
		);
		tube(frame, steel, arch, 0.052, 36, 10);
		for (const side of [-1, 1]) {
			for (const [mat, x, r, d] of [
				[dark, 0.935, 0.125, 0.126],
				[steel, 1.002, 0.098, 0.033],
				[titanium, 1.024, 0.059, 0.018],
			]) {
				disc(frame, mat, r, d, side * x, 0, 0.25, 24).rotation.y = pi / 2;
			}
			box(
				frame,
				black,
				0.01,
				0.013,
				0.07,
				0,
				side * 1.035,
				0,
				0.25,
			).rotation.x = 0.65;
		}
		box(frame, titanium, 0.36, 0.21, 0.19, 0.055, 0, 1.14, 0.255);
		box(frame, dark, 0.394, 0.1, 0.216, 0.042, 0, 1.251, 0.255);
		box(frame, paint, 0.32, 0.047, 0.19, 0.022, 0, 1.183, 0.264);
		const joint = box(
			band,
			dark,
			0.158,
			0.35,
			0.45,
			0.049,
			s * 1.788,
			-0.013,
			0,
		);
		joint.rotation.z = s * 0.079;
		box(band, steel, 0.18, 0.045, 0.452, 0.015, s * 1.777, 0.12, 0).rotation.z =
			s * 0.1;
		for (let k = 0; k < 4; k++) {
			const t = 1.396 - k * 0.028;
			box(
				band,
				titanium,
				0.008,
				0.012,
				0.115,
				0,
				s * 1.84 * Math.sin(t),
				-0.15 + 2.2 * Math.cos(t),
				0,
			).rotation.z = s * (pi / 2 - t);
		}
		const seam = [];
		for (let k = 0; k < 24; k++) {
			const t = (k / 23 - 0.5) * 2.44;
			seam.push(
				point(
					1.8 * Math.sin(t),
					-0.15 + 2.16 * Math.cos(t),
					s * 0.316 * (1 - 0.3 * Math.abs(Math.sin(t))),
				),
			);
		}
		tube(band, weave, seam, 0.014, 32, 6);

		function shell(parent, mat, profile) {
			mesh(parent, mat, lathe(profile, 64)).scale.y = 1.105;
		}
		shell(frame, dark, [
			[0.0001, -0.136],
			[0.765, -0.136],
			[0.862, -0.115],
			[0.892, -0.068],
			[0.902, 0.09],
			[0.888, 0.139],
			[0.843, 0.224],
			[0.001, 0.224],
		]);
		shell(frame, steel, [
			[0.902, 0.075],
			[0.907, 0.083],
			[0.907, 0.113],
			[0.899, 0.125],
			[0.89, 0.126],
		]);
		shell(frame, black, [
			[0.794, -0.159],
			[0.883, -0.146],
			[0.892, -0.127],
			[0.888, -0.104],
			[0.859, -0.097],
		]);
		// Gently gathered cushion. The seam and inner sound fabric remain visible in profile.
		const shape = [
			[0.48, -0.161],
			[0.473, -0.332],
			[0.493, -0.47],
			[0.526, -0.538],
			[0.595, -0.581],
			[0.713, -0.589],
			[0.8, -0.561],
			[0.86, -0.509],
			[0.897, -0.393],
			[0.901, -0.278],
			[0.891, -0.188],
			[0.855, -0.14],
			[0.75, -0.126],
			[0.515, -0.13],
			[0.48, -0.161],
		];
		const padGeo = surface(128, shape.length, (i, j) => {
			const a = (i * tau) / 128,
				[r, z] = shape[j];
			const fold =
				0.007 * Math.sin(54 * a + j * 0.18) +
				0.004 * Math.cos(31 * a - j * 0.1);
			return [
				(r + fold) * Math.cos(a),
				(1.122 * r + fold) * Math.sin(a),
				z + fold * 0.37,
			];
		});
		mesh(pad, hide, padGeo);
		mesh(
			pad,
			weave,
			lathe(
				[
					[0.903, -0.311],
					[0.916, -0.304],
					[0.916, -0.291],
					[0.903, -0.285],
				],
				96,
			),
		).scale.y = 1.122;
		disc(pad, black, 0.577, 0.034, 0, 0, -0.172).scale.y = 1.1;
		for (let n = 0; n < 4; n++) {
			const r = 0.16 + 0.072 * n;
			shell(pad, weave, [
				[r, -0.183],
				[r, -0.201],
				[r + 0.03, -0.201],
				[r + 0.03, -0.183],
			]);
		}
		shell(cup, paint, [
			[0.06, 0.18],
			[0.824, 0.18],
			[0.849, 0.216],
			[0.854, 0.316],
			[0.828, 0.402],
			[0.76, 0.471],
			[0.671, 0.504],
			[0.55, 0.534],
			[0.4, 0.54],
			[0.07, 0.54],
		]);
		shell(cup, titanium, [
			[0.855, 0.278],
			[0.856, 0.29],
			[0.855, 0.301],
		]);
		// Vents follow the ellipse. The dial on the right has an index mark.
		for (let n = -10; n <= 10; n++) {
			const a = n * 0.059;
			box(
				cup,
				black,
				0.048,
				0.027,
				0.1,
				0,
				0.847 * Math.sin(a),
				-0.939 * Math.cos(a),
				0.338,
			).rotation.z = a;
		}
		disc(cup, black, 0.382, 0.06, 0, 0, 0.547);
		disc(cup, steel, 0.356, 0.058, 0, 0, 0.587);
		disc(cup, paint, 0.315, 0.043, 0, 0, 0.613);
		for (let i = 0; i < 54; i++) {
			const a = (tau * i) / 54;
			box(
				cup,
				titanium,
				0.018,
				0.012,
				0.041,
				0,
				0.359 * Math.sin(a),
				0.359 * Math.cos(a),
				0.585,
			).rotation.z = -a;
		}
		if (s > 0) {
			box(cup, dark, 0.019, 0.062, 0.009, 0, 0, 0.267, 0.636);
			for (let i = -4; i <= 4; i++) {
				const a = i * 0.126;
				box(
					cup,
					white,
					0.013,
					i % 2 ? 0.035 : 0.053,
					0.018,
					0,
					0.44 * Math.sin(a),
					0.44 * Math.cos(a),
					0.539,
				).rotation.z = -a;
			}
		}
	}
}

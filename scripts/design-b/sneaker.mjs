import * as T from "three";
import {
	box,
	disc,
	finish,
	mesh,
	part,
	pi,
	point,
	surface,
	tau,
	tube,
} from "./core.mjs";

const mix = (a, b, t) => a + (b - a) * t;
const clamp = (t) => Math.min(1, Math.max(0, t));
function profile(t, values) {
	const u = clamp(t) * (values.length - 1),
		i = Math.floor(u),
		p = u - i;
	const a = values[i],
		b = values[i + 1] ?? a;
	const left = (b - (values[i - 1] ?? a)) * 0.5;
	const right = ((values[i + 2] ?? b) - a) * 0.5;
	return (
		mix(a, b, p * p * (3 - 2 * p)) + p * (1 - p) * ((1 - p) * left - p * right)
	);
}

// t runs from the upturned toe to the heel. q wraps around the last
// from one welt (0) over the instep (0.5) to the opposite welt (1).
const length = 5.82;
const bottom = (t) =>
	profile(
		t,
		[0.39, 0.132, 0.063, 0.06, 0.069, 0.136, 0.21, 0.099, 0.06, 0.063, 0.233],
	);
const welt = (t) =>
	profile(
		t,
		[0.735, 0.566, 0.516, 0.504, 0.539, 0.585, 0.627, 0.667, 0.728, 0.79, 0.89],
	);
const crest = (t) =>
	profile(
		t,
		[
			0.858, 1.013, 1.126, 1.144, 1.341, 1.783, 2.196, 2.052, 1.959, 2.225,
			1.515,
		],
	);
const width = (t) => {
	const base = profile(
		t,
		[
			0.94, 0.941, 0.995, 1.009, 0.945, 0.839, 0.754, 0.752, 0.773, 0.743,
			0.659,
		],
	);
	return base * Math.sqrt(1 - Math.abs(2 * t - 1) ** 9);
};
const opening = (t) =>
	0.5 - 0.224 * Math.sqrt(Math.max(0, 1 - ((t - 0.794) / 0.158) ** 2));
const midline = (t) => 0.086 * Math.sin(tau * t);
function last(t, q, rise = 0) {
	const a = pi * q;
	const h = Math.sin(a);
	const tip = clamp(1 - t * 8),
		heel = clamp(1 - (1 - t) * 12);
	const half = width(t) * (0.933 - 0.045 * h);
	const toeCut = tip * (0.08 + 0.169 * h),
		heelCut = heel * (0.13 + 0.14 * h);
	return point(
		(t - 0.5) * length + toeCut - heelCut + rise * 0.65 * (heel - tip),
		mix(welt(t) - 0.06, crest(t), h ** 0.927) + rise * h,
		midline(t) + (half + rise * Math.min(1, 4 * width(t))) * Math.cos(a),
	);
}

export function sneaker(scene) {
	const foam = finish("Foam", 0xd6d0c6, 0.024, 0.73);
	const rubber = finish("Tread", 0x282927, 0.03, 0.83);
	const woven = finish("Mesh", 0x9e9589, 0.07, 0.82);
	const tape = finish("Paint_Suede", 0x44514c, 0.16, 0.65);
	const lining = finish("Lining", 0x3c403d, 0.04, 0.82);
	const pebble = finish("Saddle", 0x7f7567, 0.08, 0.7);
	const reflective = finish("Reflective", 0xe3e0d8, 0.52, 0.35);
	const thread = finish("Lace", 0xf2efe3, 0.03, 0.69);
	const accent = finish("Pull", 0xf36324, 0.13, 0.53);
	const outsole = part(scene, "Outsole", [0, -0.84, 0]);
	const midsole = part(scene, "Midsole", [0, -0.309, 0]);
	const upper = part(scene, "Upper", [0, 0.297, 0]);
	const laces = part(scene, "Laces", [0, 0.744, 0]);
	const collar = part(scene, "Collar", [0.276, 0.623, 0]);

	function sole(parent, mat, levels) {
		const geo = surface(96, levels.length, (i, j) => {
			const a = (tau * i) / 96,
				t = 0.5 - 0.5 * Math.cos(a),
				[v, r, dy = 0] = levels[j];
			return [
				(t - 0.5) * (length + 0.92 * (r - 1)),
				mix(bottom(t), welt(t), v) + dy,
				midline(t) + Math.sign(Math.sin(a)) * r * width(t),
			];
		});
		mesh(parent, mat, geo);
	}
	sole(outsole, rubber, [
		[0, 0.976, -0.026],
		[0, 0.998],
		[0.128, 1.017],
		[0.167, 0.993],
	]);
	sole(midsole, foam, [
		[0.13, 0.968],
		[0.142, 1.005],
		[0.208, 1.029],
		[0.353, 1.012],
		[0.659, 0.97],
		[0.834, 0.961],
		[0.963, 0.958],
		[1, 0.94],
		[1, 0.767],
	]);
	sole(midsole, pebble, [
		[0.365, 1.007],
		[0.425, 1.013],
		[0.496, 1.008],
		[0.572, 0.978],
	]);
	sole(midsole, tape, [
		[0.838, 0.951],
		[0.895, 0.967],
		[0.975, 0.965],
		[1, 0.938],
		[1.013, 0.877],
	]);
	const along = (i) => 0.5 - 0.49999 * Math.cos((i * pi) / 60);
	for (const [group, mat, v, y, up] of [
		[outsole, rubber, 0, -0.026, false],
		[outsole, rubber, 0.164, 0, true],
		[midsole, foam, 1, 0, true],
		[midsole, foam, 0.14, 0, false],
	]) {
		mesh(
			group,
			mat,
			surface(
				61,
				2,
				(i, j) => {
					const t = along(i);
					return [
						(t - 0.5) * (length - 0.024),
						mix(bottom(t), welt(t), v) + y,
						midline(t) + (j - 0.5) * 1.942 * width(t),
					];
				},
				false,
				up,
			),
		);
	}
	mesh(
		upper,
		lining,
		surface(61, 2, (i, j) => last(along(i), 1 - j), false),
	);
	// Segmented tread follows the contour of the sole.
	for (let i = 0; i < 20; i++) {
		const t = 0.047 + i * 0.047,
			w = width(t) * 0.885;
		const slope = Math.atan2(
			bottom(t + 0.02) - bottom(t - 0.02),
			length * 0.04,
		);
		for (const s of [-1, 1]) {
			const lug = box(
				outsole,
				rubber,
				0.181,
				0.109,
				w,
				0.025,
				(t - 0.5) * length,
				bottom(t) - 0.042,
				midline(t) + s * w * 0.52,
			);
			lug.rotation.set(0, s * 0.184, slope, "ZYX");
		}
	}

	const stations = Array.from({ length: 61 }, (_, i) => along(i));
	// Add samples along the inside of the collar for a clean oval opening.
	for (let i = 0; i <= 20; i++)
		stations.push(0.794 - 0.158 * Math.cos((pi * i) / 20));
	stations.sort((a, b) => a - b);
	for (const s of [-1, 1]) {
		const side = (t, q, r = 0) => last(t, s === 1 ? q : 1 - q, r);
		function stitch(mat, count, path) {
			for (let k = 0; k < count; k++) {
				const a = path(k / count),
					b = path((k + 0.6) / count);
				const thread = box(
					upper,
					mat,
					a.distanceTo(b),
					0.009,
					0.009,
					0,
					...a.clone().lerp(b, 0.5),
				);
				thread.quaternion.setFromUnitVectors(
					point(1, 0, 0),
					b.sub(a).normalize(),
				);
			}
		}
		const uv = [];
		const cloth = surface(
			stations.length,
			19,
			(i, j) => {
				const t = stations[i];
				const q = (j * opening(t)) / 18;
				uv.push(t * 22, q * 10);
				return side(t, q);
			},
			false,
			s === -1,
		);
		cloth.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
		mesh(upper, woven, cloth);
		// A panel follows the shoe, including its curves through the arch.
		function panel(parent, mat, coords, raise, rows = 9) {
			const steps = coords.length * 5;
			const path = (u) =>
				coords[0].map((_, d) =>
					profile(
						u,
						coords.map((c) => c[d]),
					),
				);
			mesh(
				parent,
				mat,
				surface(
					steps + 1,
					rows,
					(i, j) => {
						const [t, a, b] = path(i / steps);
						return side(t, mix(a, b, j / (rows - 1)), raise);
					},
					false,
					s === -1,
				),
			);
		}
		panel(
			upper,
			tape,
			[
				[0, 0.01, 0.5],
				[0.026, 0.015, 0.391],
				[0.074, 0.018, 0.211],
				[0.184, 0.01, 0.117],
				[0.262, 0.005, 0.074],
				[0.326, 0.005, 0.016],
			],
			0.025,
		);
		panel(
			upper,
			pebble,
			[
				[0, 0.02, 0.453],
				[0.042, 0.012, 0.239],
				[0.118, 0.012, 0.125],
				[0.233, 0.012, 0.041],
			],
			0.036,
		);
		panel(
			upper,
			tape,
			[
				[0.53, 0.002, 0.022],
				[0.623, 0.002, 0.099],
				[0.731, 0.003, 0.113],
				[0.81, 0.005, 0.133],
				[0.907, 0.006, 0.226],
				[0.97, 0.01, 0.344],
				[1, 0.025, 0.5],
			],
			0.027,
		);
		panel(
			upper,
			pebble,
			[
				[0.649, 0.044, 0.066],
				[0.75, 0.058, 0.094],
				[0.85, 0.074, 0.127],
				[0.943, 0.083, 0.169],
				[0.999, 0.091, 0.195],
			],
			0.041,
		);
		// Diagonal reinforcements in the quarter flex where the laces pull.
		for (let i = 0; i < 3; i++) {
			const start = 0.289 + i * 0.1,
				end = 0.442 + i * 0.085;
			panel(
				upper,
				tape,
				[
					[start, 0.007, 0.043],
					[start + 0.041, 0.008, 0.09],
					[end - 0.056, 0.095, 0.197],
					[end, 0.211, 0.304],
					[end + 0.028, 0.28, 0.304],
				],
				0.023,
			);
			panel(
				upper,
				reflective,
				[
					[start + 0.016, 0.015, 0.027],
					[start + 0.044, 0.034, 0.054],
					[end - 0.055, 0.148, 0.16],
					[end - 0.004, 0.254, 0.259],
				],
				0.029,
				3,
			);
		}
		panel(
			upper,
			pebble,
			[
				[0.256, 0.02, 0.027],
				[0.306, 0.115, 0.214],
				[0.347, 0.193, 0.332],
				[0.436, 0.229, 0.338],
				[0.542, 0.232, 0.354],
				[0.633, 0.227, 0.409],
				[0.677, 0.219, 0.317],
				[0.765, 0.109, 0.161],
				[0.854, 0.078, 0.094],
			],
			0.037,
		);
		panel(
			upper,
			tape,
			[
				[0.297, 0.159, 0.178],
				[0.362, 0.244, 0.313],
				[0.464, 0.267, 0.331],
				[0.561, 0.271, 0.332],
				[0.631, 0.273, 0.365],
				[0.68, 0.233, 0.283],
				[0.739, 0.16, 0.172],
			],
			0.045,
		);
		stitch(foam, 24, (u) =>
			side(0.362 + u * 0.26, 0.231 + 0.025 * Math.sin(pi * u), 0.049),
		);
		stitch(foam, 32, (u) =>
			side(
				0.654 + u * 0.321,
				profile(u, [0.076, 0.109, 0.139, 0.187, 0.152]),
				0.052,
			),
		);
		stitch(foam, 20, (u) =>
			side(
				0.042 + u * 0.177,
				profile(u, [0.168, 0.135, 0.088, 0.055, 0.032]),
				0.041,
			),
		);
		stitch(lining, 15, (u) =>
			side(0.684 + u * 0.232, opening(0.684 + u * 0.232) - 0.057, 0.011),
		);
		for (let j = 0; j < 5; j++) {
			const dots = 15 - j;
			for (let k = 0; k < dots; k++) {
				const t = 0.111 + j * 0.037 + k * 0.0038;
				const q = 0.224 + k * 0.017;
				const p = side(t, q, 0.006);
				const normal = side(t + 0.0001, q, 0.006)
					.sub(p)
					.cross(side(t, q + 0.0001, 0.006).sub(p))
					.normalize()
					.multiplyScalar(s);
				const hole = disc(upper, lining, 0.014, 0.005, ...p, 7);
				hole.quaternion.setFromUnitVectors(point(0, 0, 1), normal);
			}
		}
		for (let i = 0; i < 6; i++) {
			const t = 0.356 + i * 0.051,
				q = 0.27 + t * 0.06;
			const p = side(t, q, 0.052),
				normal = side(t, q, 0.11).sub(p).normalize();
			const ring = disc(upper, lining, 0.074, 0.021, ...p, 14);
			ring.quaternion.setFromUnitVectors(point(0, 0, 1), normal);
			const cord = [];
			for (let k = 0; k <= 10; k++) {
				const u = k / 10;
				cord.push(
					side(
						t + (i === 5 ? 0 : 0.051 * u),
						mix(q, 1 - q, u),
						0.054 + (s === 1 ? 0.093 : 0.018) * Math.sin(pi * u),
					),
				);
			}
			if (i < 5 || s === 1) tube(laces, thread, cord, 0.042, 21, 8);
		}
		const loop = Array.from({ length: 33 }, (_, i) => {
			const t = 0.794 - 0.158 * Math.cos((pi * i) / 32);
			return side(t, opening(t), 0.018);
		});
		tube(collar, lining, loop, 0.083, 48, 9);
		mesh(
			upper,
			lining,
			surface(
				loop.length,
				4,
				(i, j) => {
					const p = loop[i].clone();
					p.y -= j * 0.28;
					p.z *= 1 - 0.113 * j;
					return p;
				},
				false,
				s === -1,
			),
		);
	}
	// Padded tongue, under the laces, and the soft end of the footbed.
	mesh(
		upper,
		lining,
		surface(
			18,
			33,
			(i, j) => last(0.327 + (0.307 * j) / 32, 0.254 + i * 0.029, 0.016),
			false,
			true,
		),
	);
	const solebed = mesh(
		upper,
		lining,
		new T.SphereGeometry(0.682, 36, 16),
		1.68,
		0.95,
		-0.066,
	);
	solebed.scale.set(1.29, 0.28, 0.84);
	const tab = box(
		collar,
		tape,
		0.155,
		0.477,
		0.638,
		0.079,
		0.763,
		2.146,
		-0.068,
	);
	tab.rotation.z = 0.357;
	box(
		collar,
		accent,
		0.04,
		0.084,
		0.294,
		0.016,
		0.638,
		2.286,
		-0.068,
	).rotation.z = 0.357;
	const pull = [
		point(2.5, 1.346, -0.04),
		point(2.719, 1.727, 0),
		point(2.713, 2.139, 0),
		point(2.584, 2.211, 0),
		point(2.4, 1.6, 0),
	];
	const line = new T.CatmullRomCurve3(pull);
	const strip = surface(16, 29, (i, j) => {
		const p = line.getPoint(j / 28),
			t = line.getTangent(j / 28),
			a = (i * tau) / 16;
		return [
			p.x + t.y * 0.028 * Math.cos(a),
			p.y - t.x * 0.028 * Math.cos(a),
			p.z + 0.13 * Math.sin(a),
		];
	});
	mesh(collar, accent, strip);
}

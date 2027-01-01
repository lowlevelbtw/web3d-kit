import * as T from "three";
import {
	box,
	disc,
	finish,
	mesh,
	panel,
	part,
	ring,
	sides,
	tau,
	tube,
} from "./geometry.mjs";

const paint = finish("Paint", 0x1956cf, 0.61, 0.24);
const carbon = finish("Carbon", 0x11171e, 0.31, 0.32);
const smoked = finish("Canopy", 0x15212e, 0.48, 0.1);
const inlay = finish("Shadow", 0x06080a, 0.05, 0.64);
const rubber = finish("Rubber", 0x1c1d21, 0.05, 0.78);
const alloy = finish("Rim", 0xc2c5c8, 0.92, 0.19);
const brake = finish("Caliper", 0xff6123, 0.38, 0.32);
const steel = finish("Disc", 0x5b5b60, 0.61, 0.46);
const light = finish("Daylight", 0xe7fbff);
light.emissive.setHex(0xd2ecff);
const tail = finish("Taillight", 0xec1822);
tail.emissive.setHex(0xcd0601);

const wheelbase = 2.73;
const floor = 0.132;
const axle = 0.375;
const halfLength = 2.24;
const square = (x) => x * x;
const bulge = (x, center, r) => Math.exp(-square((x - center) / r));
const fender = (z) => bulge(Math.abs(z), wheelbase / 2, 0.59);
const width = (z) => 0.92 + 0.091 * fender(z) - 0.043 * (z / halfLength) ** 6;
const lip = (z) =>
	0.742 +
	0.126 * fender(z) -
	0.18 * (z / halfLength) ** 8 -
	(0.052 * z) / halfLength;
const edgeZ = (x, z) =>
	z -
	0.182 *
		Math.sign(z) *
		x ** 4 *
		Math.max(0, 1 - (halfLength - Math.abs(z)) / 0.4);
function deck(u, z) {
	const w = Math.abs(u);
	const y =
		0.776 -
		0.068 * z -
		0.151 * bulge(z, halfLength, 0.68) -
		0.203 * bulge(z, -halfLength, 0.26);
	const shoulder = lip(z);
	const raised =
		(0.041 * bulge(w, 0.85, 0.16) + 0.032 * bulge(w, 0.61, 0.08)) *
		(1 - 0.8 * bulge(Math.abs(z), halfLength, 0.27));
	return [
		u * width(z),
		T.MathUtils.lerp(y, shoulder, T.MathUtils.smoothstep(w, 0.39, 0.9)) +
			raised -
			0.036 * w ** 12,
		edgeZ(u, z),
	];
}
function arch(z) {
	const a = Math.abs(Math.abs(z) - wheelbase / 2);
	if (a <= 0.398) return axle + Math.sqrt(0.398 ** 2 - a * a);
	return T.MathUtils.lerp(axle, floor, T.MathUtils.smoothstep(a, 0.398, 0.435));
}
function wall(s, t, z) {
	const [x, y, p] = deck(s, z);
	const inset = 0.053 * t * t + 0.034 * bulge(t, 0.55, 0.25) * (1 - fender(z));
	return [
		x - s * (inset - 0.033) * Math.sin(t * 1.72),
		T.MathUtils.lerp(y, arch(z), t),
		p,
	];
}

// Sample longitudinal stations densely at the vertical sides of each wheel opening.
const stations = Array.from(
	{ length: 121 },
	(_, i) => halfLength * (i / 60 - 1),
);
for (const s of sides)
	for (const d of sides)
		for (const a of [0.387, 0.395, 0.398, 0.402, 0.407, 0.414, 0.42, 0.431])
			stations.push((s * wheelbase) / 2 + d * a);
stations.sort((a, b) => a - b);
const at = (v) => stations[Math.round(v * (stations.length - 1))];
function body(parent) {
	panel(
		parent,
		paint,
		44,
		stations.length - 1,
		(u, v) => deck(2 * u - 1, at(v)),
		true,
	);
	for (const s of sides) {
		panel(
			parent,
			paint,
			12,
			stations.length - 1,
			(u, v) => wall(s, u, at(v)),
			s > 0,
		);
		// Return the arch to the inner sill. A narrow lining stays inside the raised shoulder.
		panel(
			parent,
			inlay,
			1,
			stations.length - 1,
			(u, v) => {
				const [x, y, z] = wall(s, 1, at(v));
				return [T.MathUtils.lerp(x, s * 0.75, u), y, z];
			},
			s < 0,
		);
		panel(
			parent,
			inlay,
			1,
			stations.length - 1,
			(u, v) => [
				s * 0.75,
				T.MathUtils.lerp(floor - 0.009, arch(at(v)), u),
				edgeZ(s, at(v)),
			],
			s < 0,
		);
		tube(
			parent,
			carbon,
			stations.map((z) => wall(s, 1, z)),
			0.009,
			200,
		);
		box(parent, carbon, s * 0.904, 0.136, 0, 0.108, 0.082, 1.938, 0.024);
		box(parent, paint, s * 0.947, 0.159, 0, 0.041, 0.024, 1.886, 0.008);
		const seam = [
			[0, 0.833],
			[0.11, 0.859],
			[0.25, 0.863],
			[0.48, 0.862],
			[0.896, 0.76],
			[0.91, 0.53],
			[0.89, -0.41],
			[0.804, -0.58],
			[0.57, -0.621],
			[0.39, -0.635],
			[0.225, -0.666],
			[0.111, -0.712],
			[0, -0.746],
		];
		tube(
			parent,
			carbon,
			seam.map(([t, z]) => {
				const [x, y] = wall(s, t, z);
				return [x + s * 0.002, y, z];
			}),
			0.0043,
			72,
		);
		const [x, y, z] = wall(s, 0.149, -0.45);
		box(parent, carbon, x, y, z, 0.022, 0.035, 0.182, 0.009).rotation.y =
			-s * 0.03;
		tube(
			parent,
			carbon,
			Array.from({ length: 18 }, (_, i) =>
				deck(s * (0.691 - 0.17 * (i / 17) ** 2), 0.87 + i * 0.068),
			),
			0.004,
			26,
		);
		// Sculpted cooling duct behind the door.
		panel(
			parent,
			inlay,
			8,
			12,
			(u, v) => {
				const [x, y, z] = wall(
					s,
					0.299 + 0.556 * v,
					-0.922 + u * (0.238 - 0.124 * v) + 0.083 * v,
				);
				return [x + 0.006 * s, y, z];
			},
			s < 0,
		);
		for (let i = 0; i < 3; i++)
			tube(
				parent,
				carbon,
				[
					[0.32, -0.9 + i * 0.058],
					[0.525, -0.87 + i * 0.05],
					[0.8, -0.822 + i * 0.027],
				].map(([t, z]) => {
					const [x, y] = wall(s, t, z);
					return [x + s * 0.015, y, z];
				}),
				0.011,
				10,
			);
	}
	box(parent, inlay, 0, 0.282, 0, 1.437, 0.316, 3.93, 0.099);
	box(parent, carbon, 0, 0.157, 0, 1.79, 0.074, 1.895, 0.025);
	box(parent, carbon, 0, 0.157, 0, 1.502, 0.073, 4.116);
}

// Curved glasshouse between the two pronounced fender lines.
function canopy(roof) {
	const roofAt = (u, z) => {
		const x =
			u * (0.638 - 0.061 * bulge(z, 1, 0.64) - 0.052 * bulge(z, -1.58, 0.42));
		const h =
			0.479 * bulge(z, -0.339, 1.119) -
			0.135 * bulge(z, 1.16, 0.509) -
			0.173 * bulge(z, -1.75, 0.55);
		const y = 0.762 - 0.057 * z + h - 0.062 * u * u;
		return [x, y, z - 0.188 * u * u * Math.tanh(z * 1.8)];
	};
	const span = (v) => T.MathUtils.lerp(-1.699, 1.08, v);
	panel(roof, smoked, 32, 58, (u, v) => roofAt(u * 2 - 1, span(v)), true);
	panel(
		roof,
		paint,
		26,
		14,
		(u, v) => {
			const [x, y, z] = roofAt(u * 2 - 1, v * 0.648 - 0.812);
			return [x, y + 0.011, z];
		},
		true,
	);
	for (const s of sides) {
		const glass = (t, z) => {
			const [x, y, q] = roofAt(s, z);
			const [bx, by] = deck(s * 0.857, q);
			return [
				T.MathUtils.lerp(x, bx, t),
				T.MathUtils.lerp(y, by - 0.066, t),
				q,
			];
		};
		panel(roof, smoked, 6, 62, (u, v) => glass(u, span(v)), s > 0);
		// Aft sail panel and B-pillar.
		panel(
			roof,
			paint,
			6,
			16,
			(u, v) => {
				const [x, y, q] = glass(
					u,
					T.MathUtils.lerp(-1.67, -0.802 - 0.54 * u, v),
				);
				return [x + 0.008 * s, y + 0.007, q];
			},
			s > 0,
		);
		tube(
			roof,
			carbon,
			[glass(0, -0.586), glass(0.48, -0.621), glass(1, -0.691)],
			0.028,
			12,
		);
		tube(
			roof,
			paint,
			Array.from({ length: 28 }, (_, i) => roofAt(s, span(i / 27))),
			0.027,
			48,
		);
		tube(
			roof,
			carbon,
			[
				[s * 0.735, 0.67, 0.651],
				[s * 0.866, 0.854, 0.633],
				[s * 0.98, 0.861, 0.571],
			],
			0.024,
			14,
		);
		box(roof, paint, s * 0.986, 0.891, 0.569, 0.234, 0.108, 0.138, 0.051);
		box(roof, carbon, s * 0.987, 0.892, 0.51, 0.208, 0.079, 0.029, 0.015);
	}
}

function fascias(parent) {
	for (const s of sides) {
		const front = s > 0;
		const cap = (u, t) => {
			const [, y, z] = deck(u, s * halfLength);
			const [bx] = wall(1, t, s * halfLength);
			return [
				u * bx,
				T.MathUtils.lerp(y, floor, t),
				z + s * 0.034 * (1 - u ** 4) * Math.sin(t * Math.PI),
			];
		};
		panel(parent, paint, 64, 14, (u, v) => cap(2 * u - 1, v), front);
		// Lower diffuser and wrap-around splitter.
		panel(
			parent,
			carbon,
			56,
			1,
			(u, v) => {
				const [x, , z] = cap(2 * u - 1, 1);
				return [x * (1 + 0.018 * v), floor, z + 0.033 * s * v];
			},
			front,
		);
		panel(
			parent,
			carbon,
			56,
			1,
			(u, v) => {
				const [x, , z] = cap(2 * u - 1, 1);
				return [
					x * 1.018,
					floor - 0.042,
					T.MathUtils.lerp(s * (halfLength - 0.367), z + 0.024 * s, v),
				];
			},
			!front,
		);
		panel(
			parent,
			carbon,
			56,
			3,
			(u, v) => {
				const [x, , z] = cap(2 * u - 1, 1);
				return [x * 1.018, floor - 0.042 * v, z + s * (0.033 - 0.009 * v)];
			},
			front,
		);
		const aperture = (mat, min, max, start, end, offset) => {
			panel(
				parent,
				mat,
				50,
				6,
				(u, v) => {
					const t = T.MathUtils.lerp(start, end, v);
					const [x, y, z] = cap(T.MathUtils.lerp(min, max, u), t);
					return [x, y, z + s * offset];
				},
				front,
			);
		};
		box(parent, carbon, 0, 0.12, s * (halfLength - 0.27), 1.712, 0.055, 0.233);
		if (front) {
			aperture(inlay, -0.533, 0.533, 0.42, 0.953, 0.004);
			for (const d of sides) {
				aperture(
					carbon,
					d * 0.714 - 0.198,
					d * 0.714 + 0.198,
					0.061,
					0.272,
					0.005,
				);
				for (const t of [0.108, 0.203])
					aperture(
						light,
						d * 0.723 - 0.157,
						d * 0.723 + 0.157,
						t,
						t + 0.033,
						0.008,
					);
				aperture(
					inlay,
					d * 0.771 - 0.12,
					d * 0.771 + 0.12,
					0.405,
					0.864,
					0.005,
				);
				for (let i = 0; i < 4; i++)
					aperture(
						carbon,
						d * 0.771 - 0.116,
						d * 0.771 + 0.116,
						0.414 + i * 0.12,
						0.455 + i * 0.12,
						0.013,
					);
			}
			for (let i = 0; i < 5; i++)
				aperture(
					carbon,
					-0.531,
					0.531,
					0.445 + i * 0.105,
					0.467 + i * 0.105,
					0.011,
				);
			aperture(steel, -0.032, 0.032, 0.087, 0.165, 0.007);
		} else {
			aperture(carbon, -0.942, 0.942, 0.124, 0.337, 0.007);
			aperture(tail, -0.912, 0.912, 0.158, 0.207, 0.01);
			aperture(inlay, -0.91, 0.91, 0.588, 1, 0.007);
			for (const d of sides) {
				aperture(
					tail,
					d * 0.691 - 0.201,
					d * 0.691 + 0.201,
					0.256,
					0.292,
					0.01,
				);
				for (const m of [0.507, 0.65]) {
					disc(parent, carbon, d * m, 0.256, -2.247, 0.061, 0.136, 28);
					ring(parent, steel, d * m, 0.256, -2.318, 0.054, 0.009, 24);
				}
				for (let i = 0; i < 3; i++)
					box(
						parent,
						carbon,
						d * (0.057 + i * 0.107),
						0.159,
						-2.233,
						0.026,
						0.134,
						0.16,
					);
			}
			tube(
				parent,
				carbon,
				Array.from({ length: 15 }, (_, i) => deck(i / 7 - 1, -2.24)),
				0.026,
				32,
			);
		}
	}
}

function wheel(parent, s, z) {
	const x = 0.847;
	const section = [
		[0.302, -0.124],
		[0.344, -0.128],
		[0.372, -0.099],
		[0.375, -0.063],
		[0.369, -0.059],
		[0.375, -0.053],
		[0.375, 0.053],
		[0.369, 0.059],
		[0.375, 0.063],
		[0.372, 0.099],
		[0.344, 0.128],
		[0.302, 0.124],
		[0.302, -0.124],
	];
	const tire = new T.LatheGeometry(
		section.map(([r, t]) => new T.Vector2(r, t)),
		64,
	);
	mesh(parent, rubber, tire.rotateZ(-Math.PI / 2), s * x, axle, z);
	const plate = (mat, t, r, d, n = 48) => {
		disc(parent, mat, s * (x + t), axle, z, r, d, n).rotation.y = Math.PI / 2;
	};
	const trim = (mat, t, r, d) => {
		ring(parent, mat, s * (x + t), axle, z, r, d, 56).rotation.y = Math.PI / 2;
	};
	plate(inlay, -0.031, 0.31, 0.143);
	plate(steel, 0.048, 0.237, 0.012);
	plate(carbon, 0.056, 0.114, 0.022);
	box(
		parent,
		brake,
		s * (x + 0.07),
		axle + 0.043,
		z - 0.192,
		0.045,
		0.189,
		0.079,
		0.022,
	);
	trim(alloy, 0.109, 0.302, 0.013);
	trim(carbon, 0.125, 0.328, 0.003);
	trim(carbon, 0.124, 0.34, 0.003);
	for (let i = 0; i < 10; i++) {
		const a = (tau * i) / 10;
		const ray = (angle, r) => [
			axle + Math.cos(angle) * r,
			z + Math.sin(angle) * r,
		];
		const [y, q] = ray(a, 0.171);
		box(
			parent,
			alloy,
			s * (x + 0.103),
			y,
			q,
			0.034,
			0.266,
			0.029,
			0.008,
		).rotation.x = a + 0.101;
		for (let p = 0; p < 4; p++) {
			const [hy, hz] = ray(a + (tau / 40) * p, p % 2 ? 0.204 : 0.182);
			disc(parent, inlay, s * (x + 0.056), hy, hz, 0.007, 0.005, 6).rotation.y =
				Math.PI / 2;
		}
		if (i % 2 === 0) {
			const [hy, hz] = ray(a, 0.051);
			disc(parent, alloy, s * (x + 0.132), hy, hz, 0.011, 0.012, 6).rotation.y =
				Math.PI / 2;
		}
	}
	plate(carbon, 0.119, 0.07, 0.022, 24);
	plate(brake, 0.131, 0.026, 0.012, 16);
}

export function car(scene) {
	const shell = part(scene, "Body", 0, 0.28);
	body(shell);
	fascias(shell);
	canopy(part(scene, "Roof", 0, 0.85));
	for (const side of sides)
		for (const end of sides) {
			const label =
				(end === 1 ? "Front" : "Rear") + (side === 1 ? "Left" : "Right");
			wheel(
				part(scene, `Wheel${label}`, 0.64 * side, -0.141, 0.16 * end),
				side,
				(end * wheelbase) / 2,
			);
		}
}

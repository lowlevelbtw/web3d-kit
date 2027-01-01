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
} from "./geometry.mjs";

const steel = finish("Titanium", 0xb9b4ae, 0.87, 0.33);
const rim = finish("Polished", 0xd4d0c9, 0.93, 0.154);
const black = finish("Ceramic", 0x363539, 0.58, 0.38);
const ink = finish("Graphite", 0x17171a, 0.36, 0.53);
const shadow = finish("Recess", 0x070709, 0.13, 0.69);
const lume = finish("Ivory", 0xefdfc8, 0.18, 0.34);
const orange = finish("Signal", 0xf66612, 0.21, 0.31);
const brass = finish("Brass", 0xe0a049, 0.82, 0.24);
const bronze = finish("Barrel", 0x80501e, 0.71, 0.32);
const band = finish("Paint", 0xae3809, 0.06, 0.59);
const edge = finish("PaintInside", 0x591f08, 0.03, 0.71);

function ticks(parent, mat, x, y, z, r, n, w, h, skip = 0) {
	for (let i = 0; i < n; i++) {
		if (skip && !(i % skip)) continue;
		const angle = (i * tau) / n;
		box(
			parent,
			mat,
			x + r * Math.sin(angle),
			y + r * Math.cos(angle),
			z,
			w,
			h,
			0.012,
		).rotation.z = -angle;
	}
}

// Wrap a perforated sheet onto an elliptical wrist. Each perforation has two
// bevels and a through-wall. This makes the holes visible from both sides.
function strap(parent, side) {
	function path(x, t, depth) {
		const a = 0.752 - t * 2.339;
		return [
			x,
			side * (2.41 + depth) * Math.cos(a),
			(2.032 + depth) * Math.sin(a) - 1.554,
		];
	}
	const border = [
		[1, 0.74],
		[1, 1],
		[0.74, 1],
		[-0.74, 1],
		[-1, 1],
		[-1, 0.74],
		[-1, -0.74],
		[-1, -1],
		[-0.74, -1],
		[0.74, -1],
		[1, -1],
		[1, -0.74],
	];
	const rows = 16;
	const pitch = 0.91 / rows;
	const bend = (i) => 0.053 + pitch * i;
	const half = 0.091;
	function cell(row, x, width, empty) {
		const p = bend(row + 0.5);
		const shoulder = width * 0.28;

		const at = (i, face, bevel) => {
			const [dx, dy] = border[i % 12];
			const factor = bevel ? 1.124 : 1;
			const taper = Math.abs(dx * dy) === 1 ? 0.931 : 1;
			return path(
				x + dx * shoulder * factor * taper,
				p + dy * pitch * 0.298 * taper * factor,
				face * (bevel ? half : half - 0.015),
			);
		};
		if (empty) {
			for (const face of sides)
				panel(
					parent,
					band,
					1,
					1,
					(u, v) => path(x + width * (u - 0.5), bend(row + v), face * half),
					side * face < 0,
				);
			return;
		}
		for (const face of sides) {
			panel(
				parent,
				band,
				12,
				2,
				(u, v) => {
					const i = Math.round(u * 12);
					const [dx, dy] = border[i % 12];
					if (v === 0)
						return path(
							x + (dx * width) / 2,
							p + (dy * pitch) / 2,
							face * half,
						);
					return at(i, face, v === 0.5);
				},
				side * face < 0,
			);
		}
		panel(
			parent,
			edge,
			12,
			1,
			(u, v) => at(Math.round(u * 12), 1 - 2 * v, false),
			side < 0,
		);
	}
	for (let j = 0; j < rows; j++) {
		const slots = j > 7 && side < 0;
		if (slots) {
			cell(j, 0, 0.564, false);
			for (const s of sides) cell(j, s * 0.413, 0.262, false);
		} else {
			for (let i = 0; i < 4; i++)
				cell(j, (i - 1.5) * 0.272, 0.272, j === rows - 1 && side > 0);
		}
	}
	// Smooth rolled edges and a short unperforated tongue at each end.
	const profile = [
		[0.544, half],
		[0.694, half],
		[0.733, half - 0.015],
		[0.751, 0.036],
		[0.751, -0.045],
		[0.741, -0.077],
		[0.706, -half],
		[0.544, -half],
	];
	for (const s of sides) {
		for (let row = -1; row <= rows; row++) {
			const a = row < 0 ? 0 : bend(row),
				b = row === rows ? 1 : bend(row + 1);
			const point = (v) => T.MathUtils.lerp(a, b, v);
			const lines = row < 0 || row === rows ? [0, 1] : [0, 0.13, 0.87, 1];
			panel(
				parent,
				band,
				profile.length - 1,
				lines.length - 1,
				(u, v) => {
					const [w, d] = profile[Math.round(u * (profile.length - 1))];
					return path(
						s * w,
						point(lines[Math.round(v * (lines.length - 1))]),
						d,
					);
				},
				s * side < 0,
			);
			if (row < 0 || row === rows)
				panel(
					parent,
					band,
					1,
					1,
					(u, v) => path(1.088 * (u - 0.5), point(v), s * half),
					side * s < 0,
				);
		}
	}
	const [, y, z] = path(0, 0, 0);
	box(parent, band, 0, y, z, 1.497, 0.265, 0.223, 0.078).rotation.x =
		-side * 0.75;
	if (side > 0)
		for (const t of [0.796, 0.87]) {
			const [, cy, cz] = path(0, t, 0);
			box(parent, band, 0, cy, cz, 1.643, 0.347, 0.321, 0.065).rotation.x =
				side * (0.752 - t * 2.339) - Math.PI / 2;
		}
}

function gear(parent, x, y, z, r, teeth) {
	disc(parent, ink, x, y, z, r, 0.051, 36);
	ring(parent, brass, x, y, z + 0.033, r, r * 0.065, 40);
	ticks(parent, brass, x, y, z + 0.033, r * 1.052, teeth, r * 0.114, r * 0.134);
	ticks(parent, brass, x, y, z + 0.035, r * 0.491, 7, r * 0.101, r);
	disc(parent, steel, x, y, z + 0.038, r * 0.201, 0.056, 16);
	disc(parent, orange, x, y, z + 0.068, r * 0.08, 0.023, 16);
}

function movement(parent) {
	disc(parent, black, 0, 0, -0.085, 1.244, 0.076);
	for (const [x, y, r, teeth] of [
		[0.36, 0.29, 0.616, 28],
		[-0.55, 0.57, 0.298, 19],
		[-0.529, -0.26, 0.454, 22],
		[0.313, -0.703, 0.283, 17],
	]) {
		const start = parent.children.length;
		gear(parent, x, y, -0.03, r, teeth);
		for (const original of parent.children.slice(start)) {
			const copy = new T.Mesh(
				original.geometry.clone().rotateY(Math.PI),
				original.material,
			);
			copy.position.set(
				original.position.x,
				original.position.y,
				-0.17 - original.position.z,
			);
			copy.rotation.copy(original.rotation);
			parent.add(copy);
		}
	}
	// The balance wheel and jewel are visible through the opening at six.
	const y = -0.717;
	disc(parent, shadow, 0, y, 0.102, 0.365, 0.064);
	ring(parent, bronze, 0, y, 0.16, 0.324, 0.038, 48);
	gear(parent, -0.109, y + 0.104, 0.138, 0.152, 18);
	gear(parent, 0.106, y - 0.093, 0.138, 0.146, 18);
	ring(parent, brass, 0, y, 0.196, 0.275, 0.027, 48);
	ticks(parent, brass, 0, y, 0.199, 0.292, 24, 0.019, 0.053);
	for (let i = 0; i < 5; i++) {
		const a = (tau * i) / 5;
		box(
			parent,
			brass,
			Math.sin(a) * 0.17,
			y + Math.cos(a) * 0.17,
			0.212,
			0.057,
			0.201,
			0.028,
			0.011,
		).rotation.z = -a;
	}
	box(parent, steel, 0, y, 0.23, 0.641, 0.064, 0.046, 0.017);
	for (const s of sides)
		disc(parent, ink, s * 0.275, y, 0.255, 0.022, 0.011, 12);
	disc(parent, rim, 0, y, 0.248, 0.129, 0.061, 36);
	ring(parent, brass, 0, y, 0.282, 0.096, 0.014, 32);
	disc(
		parent,
		finish("Ruby", 0x9d1f10, 0.51, 0.128),
		0,
		y,
		0.287,
		0.051,
		0.016,
		22,
	);
}

function dialFace(dial) {
	const shape = new T.Shape();
	shape.absarc(0, 0, 1.27, 0, tau, false);
	const opening = new T.Path();
	opening.absarc(0, -0.717, 0.359, 0, tau, true);
	shape.holes.push(opening);
	mesh(
		dial,
		ink,
		new T.ExtrudeGeometry(shape, {
			depth: 0.085,
			curveSegments: 48,
			bevelEnabled: false,
		}),
		0,
		0,
		0.17,
	);
	ring(dial, black, 0, -0.717, 0.257, 0.361, 0.023);
	ring(dial, rim, 0, -0.717, 0.271, 0.351, 0.007);
	ring(dial, black, 0, 0, 0.257, 1.218, 0.046, 96);
	ticks(dial, steel, 0, 0, 0.302, 1.207, 60, 0.012, 0.071, 5);
	for (let i = 0; i < 12; i++) {
		if (i === 6) continue;
		const a = (tau * i) / 12;
		const mark = (mat, z, w, h, d) => {
			box(
				dial,
				mat,
				Math.sin(a) * 1.093,
				Math.cos(a) * 1.093,
				z,
				w,
				h,
				d,
				0.006,
			).rotation.z = -a;
		};
		mark(shadow, 0.268, 0.114, 0.229, 0.027);
		mark(steel, 0.289, 0.094, 0.211, 0.024);
		mark(lume, 0.305, 0.061, 0.178, 0.014);
	}
	for (const s of sides) {
		const x = s * 0.627;
		disc(dial, shadow, x, 0, 0.268, 0.392, 0.019);
		ring(dial, rim, x, 0, 0.286, 0.371, 0.012);
		disc(dial, black, x, 0, 0.282, 0.353, 0.011);
		ticks(dial, lume, x, 0, 0.292, 0.311, 30, 0.012, 0.046, 5);
		ticks(dial, lume, x, 0, 0.292, 0.306, 6, 0.021, 0.065);
		for (let i = 0; i < 6; i++) {
			const angle = (i * tau) / 6;
			const xx = x + 0.241 * Math.sin(angle),
				yy = 0.241 * Math.cos(angle);
			const digit = String((i || 6) * 5);
			for (const [j, number] of [...digit].entries()) {
				const mask = [63, 6, 91, 79, 102, 109][Number(number)];
				const dx = xx + (j - (digit.length - 1) / 2) * 0.042;
				for (const [index, [px, py]] of [
					[0, 1],
					[1, 0.5],
					[1, -0.5],
					[0, -1],
					[-1, -0.5],
					[-1, 0.5],
					[0, 0],
				].entries()) {
					if (!(mask & (1 << index))) continue;
					box(
						dial,
						steel,
						dx + px * 0.013,
						yy + py * 0.023,
						0.296,
						px ? 0.006 : 0.025,
						px ? 0.024 : 0.006,
						0.008,
					);
				}
			}
		}
		disc(dial, steel, x, 0, 0.303, 0.043, 0.029, 16);
		disc(dial, ink, x, 0, 0.322, 0.018, 0.012, 12);
		box(dial, lume, x, 0.109, 0.313, 0.016, 0.218, 0.014);
	}
}

function bezel(parent) {
	const section = [
		[1.251, 0.206],
		[1.512, 0.206],
		[1.555, 0.243],
		[1.555, 0.378],
		[1.515, 0.417],
		[1.308, 0.417],
		[1.266, 0.381],
		[1.232, 0.265],
		[1.251, 0.206],
	];
	const shape = new T.LatheGeometry(
		section.map(([r, z]) => new T.Vector2(r, z)),
		112,
	);
	mesh(parent, black, shape.rotateX(Math.PI / 2));
	ring(parent, steel, 0, 0, 0.406, 1.527, 0.012, 96);
	ring(parent, rim, 0, 0, 0.398, 1.286, 0.009, 96);
	ticks(parent, shadow, 0, 0, 0.421, 1.416, 60, 0.022, 0.071, 5);
	ticks(parent, steel, 0, 0, 0.426, 1.416, 60, 0.011, 0.055, 5);
	for (let i = 1; i < 12; i++) {
		const a = (i * tau) / 12;
		const stamp = (mat, w, h, z) => {
			box(
				parent,
				mat,
				Math.sin(a) * 1.4145,
				Math.cos(a) * 1.4145,
				z,
				w,
				h,
				0.011,
				0.005,
			).rotation.z = -a;
		};
		stamp(steel, 0.056, 0.122, 0.418);
		stamp(shadow, 0.041, 0.108, 0.425);
		stamp(rim, 0.013, 0.081, 0.433);
	}
	for (const [mat, r, z] of [
		[orange, 0.102, 0.426],
		[lume, 0.065, 0.439],
	]) {
		disc(parent, mat, 0, 1.412, z, r, 0.016, 3);
	}
}

function lugs(core, s) {
	for (const x of sides) {
		const outline = new T.Shape();
		outline.moveTo(-0.166, s * 1.063);
		outline.bezierCurveTo(
			-0.149,
			s * 1.721,
			-0.052,
			s * 1.903,
			0.097,
			s * 1.942,
		);
		outline.bezierCurveTo(0.299, s * 2.007, 0.393, s * 1.823, 0.341, s * 1.636);
		outline.lineTo(0.167, s * 1.078);
		outline.closePath();
		const lug = new T.ExtrudeGeometry(outline, {
			depth: 0.173,
			bevelSize: 0.035,
			bevelThickness: 0.035,
			bevelSegments: 3,
			curveSegments: 12,
		});
		mesh(core, steel, lug.rotateY(Math.PI / 2), x * 0.869 - 0.0865, 0, 0);
		disc(core, steel, x * 0.74, s * 1.78, -0.174, 0.061, 0.067, 19).rotation.y =
			Math.PI / 2;
		const pivot = (mat, at, r) => {
			disc(core, mat, x * at, s * 1.786, -0.169, r, 0.023, 24).rotation.y =
				Math.PI / 2;
		};
		pivot(shadow, 0.991, 0.083);
		pivot(steel, 1.003, 0.062);
		pivot(black, 1.016, 0.021);
	}
}

function controls(parent) {
	for (const s of sides) {
		const pusher = (mat, r, d, a) => {
			const pin = disc(
				parent,
				mat,
				a * Math.cos(0.432),
				s * a * Math.sin(0.432),
				0.024,
				r,
				d,
				36,
			);
			pin.rotation.set(0, Math.PI / 2, s * 0.432, "ZXY");
		};
		pusher(black, 0.192, 0.129, 1.564);
		pusher(steel, 0.17, 0.274, 1.734);
		pusher(orange, 0.176, 0.047, 1.78);
		pusher(rim, 0.158, 0.029, 1.873);
		pusher(steel, 0.148, 0.021, 1.891);
	}
	const crown = (mat, x, r, d) => {
		disc(parent, mat, x, 0, 0.015, r, d, 40).rotation.y = Math.PI / 2;
	};
	crown(steel, 1.578, 0.253, 0.096);
	crown(black, 1.741, 0.234, 0.272);
	crown(steel, 1.891, 0.22, 0.047);
	crown(rim, 1.919, 0.177, 0.017);
	crown(steel, 1.931, 0.156, 0.014);
	crown(black, 1.944, 0.032, 0.013);
	for (let i = 0; i < 24; i++) {
		const a = (tau * i) / 24;
		box(
			parent,
			steel,
			1.734,
			Math.sin(a) * 0.233,
			Math.cos(a) * 0.233 + 0.015,
			0.228,
			0.034,
			0.029,
		).rotation.x = -a;
	}
}

export function watch(scene) {
	const core = part(scene, "Case");
	const gears = part(scene, "Movement", 0, 0, 0.692);
	const dial = part(scene, "Dial", 0, 0, 1.139);
	const hands = part(scene, "Hands", 0, 0, 1.845);
	const outer = part(scene, "Bezel", 0, 0, 2.534);
	const straps = part(scene, "Bracelet", 0, 0, -0.96);
	const body = [
		[1.249, -0.165],
		[1.537, -0.165],
		[1.57, -0.126],
		[1.57, 0.114],
		[1.526, 0.169],
		[1.249, 0.169],
		[1.249, -0.165],
	];
	mesh(
		core,
		steel,
		new T.LatheGeometry(
			body.map(([r, z]) => new T.Vector2(r, z)),
			96,
		).rotateX(Math.PI / 2),
	);
	ring(core, ink, 0, 0, 0.19, 1.429, 0.061, 96);
	ring(core, rim, 0, 0, 0.157, 1.533, 0.023, 96);
	ring(core, steel, 0, 0, -0.207, 1.408, 0.138, 96);
	ring(core, black, 0, 0, -0.297, 1.305, 0.033, 96);
	for (const s of sides) {
		strap(straps, s);
		lugs(core, s);
	}
	box(straps, steel, 0, 0, -3.592, 1.617, 0.893, 0.326, 0.107);
	box(straps, black, 0, 0, -3.754, 1.326, 0.624, 0.036, 0.013);
	box(straps, steel, 0, 0, -3.778, 1.302, 0.59, 0.028, 0.012);
	for (const s of sides)
		disc(straps, black, s * 0.813, 0.306, -3.59, 0.047, 0.016, 16).rotation.y =
			Math.PI / 2;
	controls(part(scene, "Crown", 0.55));
	movement(gears);
	dialFace(dial);
	bezel(outer);
	for (const [a, r, z, w] of [
		[-0.879, 0.719, 0.354, 0.106],
		[0.88, 1.044, 0.383, 0.096],
		[-2.646, 1.182, 0.413, 0.026],
	]) {
		const hand = (mat, mid, width, length, level) => {
			box(
				hands,
				mat,
				Math.sin(a) * mid,
				Math.cos(a) * mid,
				level,
				width,
				length,
				0.02,
				0.008,
			).rotation.z = -a;
		};
		if (w > 0.05) {
			hand(steel, r / 2, w, r, z);
			hand(lume, r * 0.587, w * 0.632, r * 0.73, z + 0.014);
		} else hand(orange, 0.432, w, 1.47, z);
	}
	disc(hands, steel, 0, 0, 0.395, 0.094, 0.123, 24);
	disc(hands, orange, 0, 0, 0.46, 0.064, 0.016, 20);
	disc(hands, black, 0, 0, 0.474, 0.033, 0.01, 20);
}

import * as T from "three";
import { box, finish, mesh, panel, part, sides, tube } from "./geometry.mjs";

const limestone = finish("Limestone", 0xe2dbcf, 0.03, 0.82);
const shaded = finish("Soffit", 0x81776b, 0.04, 0.85);
const floor = finish("Travertine", 0xbab1a3, 0.05, 0.69);
const cedar = finish("Paint", 0x99552a, 0.01, 0.54);
const bronze = finish("Bronze", 0x3a302a, 0.58, 0.44);
const slate = finish("Slate", 0x3b4140, 0.16, 0.52);
const dark = finish("Reveal", 0x17181a, 0.17, 0.55);
const lawn = finish("Grass", 0x536447, 0.01, 0.95);
const mirror = finish("TintedPane", 0x254050, 0.47, 0.16);
const bark = finish("Bark", 0x544136, 0.02, 0.99);
const glass = finish("Glazing", 0x477487, 0.29, 0.12);
glass.transparent = true;
glass.opacity = 0.32;
const foliage = [0x34492e, 0x506a40, 0x6e8343].map((color, i) =>
	finish(`Olive${i}`, color, 0.01, 0.94),
);
const warm = finish("Lantern", 0xffb35f);
warm.emissive.setHex(0xff8e35);

function plant(parent, x, y, z, r) {
	for (let i = 0; i < 6; i++) {
		const a = 2.4 * i;
		const m = mesh(
			parent,
			foliage[i % 3],
			new T.IcosahedronGeometry(r * (0.51 + i * 0.04)),
			x + Math.sin(a) * r * 0.47,
			y + i * r * 0.116,
			z + Math.cos(a) * r * 0.445,
		);
		m.rotation.set(a, i, 0.36);
		m.scale.y = 0.66;
	}
}

function olive(parent, x, y, z, h) {
	const nodes = [
		[x, y, z],
		[x + 0.025, y + 0.3 * h, z - 0.057],
		[x - 0.028, y + 0.61 * h, z + 0.05],
	];
	tube(parent, bark, nodes, 0.043, 6);
	for (let i = 0; i < 6; i++) {
		const a = i * 2.39;
		const end = [
			x + h * Math.cos(a) * (0.29 - 0.031 * i),
			y + h * (0.57 + i * 0.073),
			z + h * Math.sin(a) * 0.231,
		];
		tube(parent, bark, [nodes[1], nodes[2], end], 0.028, 5);
		plant(parent, ...end, 0.239 * h);
	}
}

function pool(ground) {
	const x = 1.399,
		z = 2.487;
	const ceramic = finish("Ceramic", 0x00777c, 0.15, 0.41);
	const water = finish("Pool", 0x0098a7, 0.45, 0.094);
	const line = finish("Grout", 0x226e71, 0.22, 0.47);
	water.transparent = true;
	water.opacity = 0.61;
	box(ground, ceramic, x, 0.129, z, 4.15, 0.055, 1.67);
	for (let i = -9; i < 10; i++)
		box(ground, line, x + i * 0.207, 0.158, z, 0.008, 0.001, 1.61);
	for (let i = -3; i <= 3; i++)
		box(ground, line, x, 0.158, z + i * 0.209, 4.117, 0.001, 0.008);
	for (let i = 0; i < 3; i++)
		box(
			ground,
			ceramic,
			-0.57 + i * 0.153,
			0.27 - i * 0.037,
			2.097,
			0.16,
			0.03,
			0.724,
		);
	panel(
		ground,
		water,
		78,
		34,
		(u, v) => [
			x + (u - 0.5) * 4.115,
			0.308 +
				0.008 * Math.sin(21 * u + 61 * v) * Math.cos(34 * v) * Math.sin(36 * u),
			z + (v - 0.5) * 1.643,
		],
		true,
	);
	for (const s of sides) {
		box(ground, limestone, x + s * 2.122, 0.263, z, 0.141, 0.207, 1.904);
		box(ground, limestone, x, 0.263, z + s * 0.883, 4.124, 0.207, 0.126);
	}
}

function terrace(ground) {
	box(ground, slate, 0, -0.194, 0, 9.43, 0.29, 7.55);
	box(ground, lawn, 0, -0.026, 0, 9.419, 0.078, 7.541);
	box(ground, shaded, 0, 0.082, -0.028, 7.92, 0.16, 6.884);
	box(ground, floor, 0, 0.247, -1.069, 8.103, 0.195, 4.892);
	box(ground, floor, -2.41, 0.247, 2.449, 2.891, 0.195, 2.14);
	box(ground, floor, 1.365, 0.247, 1.451, 5.291, 0.195, 0.198);
	box(ground, floor, 3.834, 0.247, 2.451, 0.413, 0.195, 2.139);
	box(ground, floor, 1.403, 0.247, 3.443, 4.553, 0.195, 0.151);
	for (let i = 0; i < 4; i++)
		box(
			ground,
			limestone,
			-3.918 - i * 0.181,
			0.303 - 0.079 * i,
			2.43,
			0.242,
			0.079,
			2.2,
		);
	for (let i = 0; i < 14; i++)
		box(ground, cedar, -3.829 + i * 0.21, 0.349, 2.431, 0.204, 0.018, 2.151);
	for (const x of [-2.921, -2.068]) {
		box(ground, bronze, x, 0.429, 2.468, 0.516, 0.131, 1.369, 0.024);
		box(ground, limestone, x, 0.508, 2.67, 0.517, 0.091, 1.012, 0.029);
		box(
			ground,
			limestone,
			x,
			0.681,
			1.992,
			0.517,
			0.091,
			0.564,
			0.029,
		).rotation.x = 0.581;
		box(ground, floor, x, 0.827, 1.93, 0.431, 0.091, 0.167, 0.034).rotation.x =
			0.581;
	}
	pool(ground);
	olive(ground, -3.99, 0, -2.609, 2.77);
	olive(ground, 4.128, 0, -2.683, 2.19);
	olive(ground, 4.311, 0, 0.124, 1.463);
	for (let i = 0; i < 13; i++) {
		plant(ground, 4.331, 0.159, -2.335 + 0.442 * i, 0.248);
		if (i < 8) plant(ground, -4.231, 0.219, -2.339 + 0.445 * i, 0.327);
	}
	for (let i = 0; i < 9; i++)
		plant(ground, -3.1 + i * 0.686, 0.265, -3.389, 0.409);
}

// Mullions seal each floor independently when the model is taken apart.
function windowWall(parent, x, y, z, w, h, count, alongZ = false) {
	function strip(mat, midpoint, level, width, height, depth) {
		if (alongZ) box(parent, mat, x, level, z + midpoint, depth, height, width);
		else box(parent, mat, x + midpoint, level, z, width, height, depth);
	}
	strip(glass, 0, y, w, h, 0.015);
	for (const s of sides)
		strip(dark, 0, y + s * (h * 0.5 - 0.033), w, 0.065, 0.078);
	for (let i = 0; i <= count; i++)
		strip(dark, w * (i / count - 0.5), y, 0.04, h, 0.067);
}

function interior(room, x, base, z) {
	const y = base;
	box(room, bronze, x, y + 0.084, z, 1.662, 0.168, 0.532, 0.039);
	for (let i = -1; i <= 1; i++)
		box(
			room,
			limestone,
			x + i * 0.508,
			y + 0.185,
			z,
			0.501,
			0.096,
			0.501,
			0.041,
		);
	box(room, limestone, x, y + 0.287, z - 0.224, 1.61, 0.268, 0.179, 0.033);
	box(room, cedar, x, y + 0.134, z + 0.657, 0.926, 0.066, 0.446, 0.019);
	for (const s of sides)
		box(room, dark, x + s * 0.316, y + 0.068, z + 0.655, 0.06, 0.136, 0.307);
	for (let i = -1; i <= 1; i++) {
		const d = 0.43 + i * 0.09;
		box(
			room,
			dark,
			x + 0.316 * i,
			y + 1.451 - d * 0.5,
			z + 0.53,
			0.01,
			d,
			0.01,
		);
		mesh(
			room,
			warm,
			new T.SphereGeometry(0.081, 10, 8),
			x + 0.316 * i,
			y + 1.45 - d,
			z + 0.53,
		);
	}
}

function entrance(parent) {
	box(parent, dark, 0, 0.364, -0.723, 6.864, 0.04, 3.268);
	box(parent, shaded, 0, 1.078, -2.352, 6.861, 1.444, 0.131);
	box(parent, mirror, 1.662, 1.063, -2.436, 2.913, 1.266, 0.061);
	for (let i = 0; i <= 6; i++)
		box(parent, bronze, 0.21 + i * 0.485, 1.061, -2.475, 0.045, 1.299, 0.071);
	for (let i = 0; i < 10; i++)
		box(parent, cedar, -1.172 + i * 0.116, 1.061, -2.455, 0.071, 1.351, 0.071);
	box(parent, bronze, -3.466, 1.113, -0.671, 0.052, 0.668, 2.747);
	box(parent, mirror, -3.489, 1.117, -0.671, 0.024, 0.573, 2.643);
	for (let i = 0; i < 3; i++)
		box(parent, bronze, -3.498, 1.109, -1.334 + i * 0.669, 0.044, 0.616, 0.041);
	box(parent, slate, -2.346, 1.07, -0.637, 2.192, 1.477, 3.28);
	for (let i = 0; i < 16; i++)
		box(parent, cedar, -3.369 + i * 0.128, 1.069, 1.048, 0.077, 1.427, 0.128);
	box(parent, bronze, -0.866, 1.071, 0.779, 0.725, 1.401, 0.141);
	box(parent, cedar, -0.906, 1.078, 0.857, 0.58, 1.334, 0.053);
	box(parent, warm, -0.559, 1.066, 0.857, 0.022, 1.278, 0.015);
	box(parent, bronze, -0.719, 1.027, 0.91, 0.032, 0.444, 0.053);
	box(parent, shaded, -0.436, 1.071, -0.86, 0.181, 1.44, 3.584);
	box(parent, cedar, 0.191, 1.073, -1.199, 1.24, 1.424, 1.986);
	windowWall(parent, 1.584, 1.066, 0.877, 3.86, 1.448, 6);
	windowWall(parent, 3.482, 1.071, -0.744, 3.24, 1.448, 5, true);
	interior(parent, 1.96, 0.384, -0.332);
}

function loft(parent) {
	box(parent, shaded, 0, 1.804, -0.714, 7.731, 0.059, 4.617);
	box(parent, limestone, 0, 1.933, -0.714, 7.845, 0.205, 4.684);
	box(parent, slate, -0.438, 2.713, -2.336, 6.107, 1.451, 0.226);
	box(parent, mirror, -1.716, 2.711, -2.469, 3.02, 1.183, 0.047);
	for (let i = 0; i <= 6; i++)
		box(parent, bronze, -3.223 + i * 0.505, 2.711, -2.494, 0.035, 1.197, 0.052);
	box(parent, mirror, 1.72, 2.71, -2.47, 1.474, 0.7, 0.05);
	for (let i = 0; i < 10; i++)
		box(parent, cedar, -0.12 + i * 0.107, 2.705, -2.501, 0.067, 1.352, 0.082);
	box(parent, cedar, 1.816, 2.71, -0.883, 1.632, 1.416, 2.973);
	box(parent, bronze, 0.892, 2.71, -0.891, 0.259, 1.434, 3.166);
	for (let i = 0; i < 20; i++)
		box(
			parent,
			cedar,
			0.705 + i * 0.119,
			2.738,
			0.976,
			0.059,
			1.425,
			0.198,
		).rotation.y = 0.275;
	for (let i = 0; i < 23; i++)
		box(parent, cedar, 3.098, 2.738, 0.897 - i * 0.151, 0.158, 1.425, 0.068);
	box(parent, limestone, -3.786, 2.717, -0.58, 0.213, 1.49, 4.306);
	box(parent, mirror, -3.901, 2.716, -0.855, 0.065, 0.853, 2.906);
	for (let i = 0; i < 5; i++)
		box(parent, bronze, -3.937, 2.717, -2.313 + 0.724 * i, 0.056, 0.926, 0.041);
	for (let i = 0; i < 9; i++)
		box(parent, cedar, -3.989, 2.706, -0.136 + 0.111 * i, 0.153, 1.425, 0.064);
	box(parent, bronze, -3.57, 2.707, -0.699, 0.133, 1.431, 3.51);
	box(parent, dark, -2.279, 2.729, -2.043, 2.728, 1.379, 0.262);
	box(parent, cedar, -0.627, 2.729, -1.287, 0.926, 1.379, 2.259);
	windowWall(parent, -1.395, 2.713, 0.449, 4.336, 1.416, 7);
	interior(parent, -2.314, 2.046, -0.671);
	windowWall(parent, -1.328, 2.255, 1.451, 4.628, 0.474, 6);
	for (const x of [-3.647, 0.966])
		windowWall(parent, x, 2.255, 0.93, 1.065, 0.474, 2, true);
	for (let i = 0; i < 5; i++)
		plant(parent, 1.348 + i * 0.411, 2.144, 1.315, 0.225);
	box(parent, slate, 2.193, 2.098, 1.303, 2.209, 0.166, 0.429);
}

function roof(parent) {
	box(parent, shaded, -0.361, 3.437, -0.585, 7.046, 0.071, 4.297);
	box(parent, limestone, -0.365, 3.534, -0.59, 7.067, 0.178, 4.325);
	box(parent, floor, -0.374, 3.641, -0.591, 6.676, 0.045, 3.938);
	box(parent, bronze, -1.208, 3.672, -0.785, 2.644, 0.164, 1.339);
	for (let i = 0; i < 4; i++)
		box(parent, slate, -2.168 + i * 0.641, 3.763, -0.785, 0.6, 0.027, 1.267);
	const chimney = finish("Stone", 0xb6aca0, 0.04, 0.79);
	box(parent, chimney, 1.694, 3.784, -1.216, 0.666, 0.316, 0.443);
	box(parent, dark, 1.694, 3.976, -1.216, 0.672, 0.071, 0.444);
	box(parent, slate, 1.694, 4.024, -1.216, 0.742, 0.045, 0.514);
}

export function house(scene) {
	terrace(part(scene, "Terrace", 0, -0.841));
	entrance(part(scene, "Entrance"));
	loft(part(scene, "Loft", 0, 1.071));
	roof(part(scene, "Roof", 0, 2.113));
}

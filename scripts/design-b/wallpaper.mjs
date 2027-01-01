import { crc32, deflateSync } from "node:zlib";

// Caustic bands on a series of overlapping curved glass sheets.
const blend = (a, b, t) =>
	a.map((c, i) => c + (b[i] - c) * Math.max(0, Math.min(1, t)));
function glass(d, hue) {
	let color = blend([3, 7, 24], hue, Math.exp(-d * 5));
	color = blend(color, [14, 25, 80], Math.exp(-d * 23));
	color = blend(color, [252, 252, 255], 0.94 * Math.exp(-d * 70));
	return color;
}
function shade(u, v) {
	const x = u - 0.5,
		y = 2 * v - 1;
	const a = Math.hypot(x - 0.48, y + 0.98) - 0.97;
	const b = Math.hypot(x + 0.39, y - 0.94) - 1.14;
	const c = Math.hypot(x - 0.62, y - 0.7) - 0.86;
	let rgb = glass(Math.abs(a), a > 0 ? [116, 182, 249] : [49, 81, 182]);
	if (b < 0) rgb = blend(rgb, glass(-b, [158, 164, 255]), 0.91);
	if (c < 0) rgb = blend(rgb, glass(-c, [247, 170, 137]), 0.87);
	return rgb;
}
function chunk(type, bytes) {
	const out = Buffer.alloc(bytes.length + 12);
	out.writeUInt32BE(bytes.length, 0);
	out.write(type, 4);
	bytes.copy(out, 8);
	out.writeUInt32BE(crc32(out.subarray(4, -4)), out.length - 4);
	return out;
}
// A single RGB PNG encoded with the left-pixel filter, no canvas dependency.
function image(width, height, pixel) {
	const header = Buffer.alloc(13);
	header.writeUInt32BE(width, 0);
	header.writeUInt32BE(height, 4);
	header[8] = 8;
	header[9] = 2;
	const pixels = Buffer.alloc((width * 3 + 1) * height);
	let offset = 0;
	for (let y = 0; y < height; y++) {
		pixels[offset++] = 1;
		let last = [0, 0, 0];
		for (let x = 0; x < width; x++) {
			const rgb = pixel(x / width, y / height).map(Math.round);
			for (let i = 0; i < 3; i++) pixels[offset++] = rgb[i] - last[i];
			last = rgb;
		}
	}
	return new Blob([
		Buffer.from("89504e470d0a1a0a", "hex"),
		chunk("IHDR", header),
		chunk("IDAT", deflateSync(pixels)),
		chunk("IEND", Buffer.alloc(0)),
	]);
}
function knit(u, v) {
	const tau = Math.PI * 2;
	const x = 4 * tau * u,
		y = 4 * tau * v;
	const rib = 0.5 + 0.5 * Math.cos(x + 0.25 * Math.sin(y));
	const diagonal = Math.sin(y + 1.9 * Math.abs(Math.sin(x * 0.5)));
	const value = 235 - 53 * rib ** 3 + 18 * diagonal;
	return [value, value, value];
}
export function addTexture(writer) {
	return {
		afterParse() {
			const json = writer.json;
			const oled = json.materials.find((m) => m.name === "OLED");
			const knitLayer = json.materials.find((m) => m.name === "Mesh");
			if (!oled && !knitLayer) return;
			if (oled) oled.emissiveTexture = { index: 0 };
			else knitLayer.pbrMetallicRoughness.baseColorTexture = { index: 0 };
			json.textures = [{ source: 0 }];
			const data = oled ? image(512, 1024, shade) : image(64, 64, knit);
			writer.pending.push(
				writer.processBufferViewImage(data).then((bufferView) => {
					json.images = [{ bufferView, mimeType: "image/png" }];
				}),
			);
		},
	};
}

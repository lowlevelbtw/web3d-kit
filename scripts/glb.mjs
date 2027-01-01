import { createHash } from "node:crypto";
import { readFileSync, statSync, writeFileSync } from "node:fs";
import { extname } from "node:path";
import { validateGLB } from "../studio/validate.mjs";

const usage = `Usage:
  node scripts/glb.mjs inspect <input.glb> [--json]
  node scripts/glb.mjs optimize <input.glb> <output.glb> [--json]`;
const align = (n) => Math.ceil(n / 4) * 4;
const bytes = (buffer) =>
	buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength);

function inspect(source, gltf, stats) {
	// Estimate a single render pass with all default-scene primitives visible.
	const pending = [...(gltf.scenes[gltf.scene ?? 0].nodes ?? [])];
	let primitiveInstances = 0;
	let vertices = 0;
	while (pending.length) {
		const node = gltf.nodes[pending.pop()];
		if (node.children) pending.push(...node.children);
		if (node.mesh === undefined) continue;
		for (const part of gltf.meshes[node.mesh].primitives) {
			primitiveInstances++;
			vertices += gltf.accessors[part.attributes.POSITION].count;
		}
	}
	const imageBytes = (gltf.images ?? []).reduce(
		(sum, image) => sum + gltf.bufferViews[image.bufferView].byteLength,
		0,
	);
	const hints = [];
	if (source.length > 8 * 1024 * 1024)
		hints.push("Check download time on a slow mobile connection.");
	if (imageBytes > source.length / 2)
		hints.push(
			"Images dominate the file. Review their dimensions and compression.",
		);
	if (primitiveInstances > 100)
		hints.push("Try batching static parts that share a material.");
	if (stats.triangles > 200000)
		hints.push(
			"Check fine detail at your target screen size. Consider a simpler distant mesh.",
		);
	return {
		...stats,
		bytes: source.length,
		imageBytes,
		primitiveInstances,
		vertices,
		hints,
	};
}

function pack(gltf, binary) {
	// Keep bufferView indices, accessor offsets and stride unchanged. Different
	// views may share a byte range only after an exact byte comparison.
	const offsets = new Map();
	const parts = [];
	let length = 0;
	for (const view of gltf.bufferViews) {
		const start = view.byteOffset ?? 0;
		const data = binary.subarray(start, start + view.byteLength);
		const key = createHash("sha256").update(data).digest("hex");
		const match = offsets.get(key);
		if (match && data.equals(match.data)) {
			view.byteOffset = match.offset;
			continue;
		}
		const offset = align(length);
		if (offset > length) parts.push(Buffer.alloc(offset - length));
		parts.push(data);
		if (offset || view.byteOffset !== undefined) view.byteOffset = offset;
		offsets.set(key, { offset, data });
		length = offset + data.length;
	}
	gltf.buffers[0].byteLength = length;
	const json = Buffer.from(JSON.stringify(gltf));
	const out = Buffer.alloc(28 + align(json.length) + align(length));
	out.write("glTF");
	out.writeUInt32LE(2, 4);
	out.writeUInt32LE(out.length, 8);
	out.writeUInt32LE(align(json.length), 12);
	out.write("JSON", 16);
	json.copy(out, 20);
	const binHeader = 20 + align(json.length);
	out.fill(0x20, 20 + json.length, binHeader);
	out.writeUInt32LE(align(length), binHeader);
	out.write("BIN\0", binHeader + 4);
	let position = binHeader + 8;
	for (const data of parts) position += data.copy(out, position);
	return out;
}

function run() {
	const args = process.argv.slice(2);
	if (args.length === 1 && ["-h", "--help"].includes(args[0])) {
		console.log(usage);
		return;
	}
	const json = args.at(-1) === "--json";
	if (json) args.pop();
	const [action, input, output] = args;
	const expected = action === "inspect" ? 2 : action === "optimize" ? 3 : -1;
	if (args.length !== expected) throw new Error(usage);
	if (args.slice(1).some((name) => extname(name).toLowerCase() !== ".glb"))
		throw new Error("Use .glb filenames.");
	const file = statSync(input);
	if (!file.isFile() || file.size > 32 * 1024 * 1024)
		throw new Error("Expected a regular GLB file up to 32 MiB.");
	const source = readFileSync(input);
	// Studio validation guarantees one self-contained JSON + BIN pair.
	const stats = validateGLB(bytes(source));
	const binHeader = 20 + source.readUInt32LE(12);
	const gltf = JSON.parse(
		source.subarray(20, binHeader).toString("utf8"),
		(_key, value) => {
			// Refuse to rewrite numeric metadata outside JavaScript's safe range.
			if (
				output &&
				typeof value === "number" &&
				(!Number.isFinite(value) ||
					(Number.isInteger(value) && !Number.isSafeInteger(value)))
			)
				throw new Error(
					"Numeric metadata outside the safe range. Cannot optimize.",
				);
			return value;
		},
	);
	const report = inspect(source, gltf, stats);
	if (output) {
		const packed = pack(gltf, source.subarray(binHeader + 8));
		const result = packed.length < source.length ? packed : source;
		if (result === packed) validateGLB(bytes(packed));
		writeFileSync(output, result, { flag: "wx" });
		report.outputBytes = result.length;
		report.savedBytes = source.length - result.length;
	}
	if (json) {
		console.log(JSON.stringify(report));
		return;
	}
	console.log(`GLB: ${report.bytes} bytes (${report.imageBytes} bytes of embedded images)
Scene: ${report.triangles} triangles, ${report.vertices} vertices, ${report.primitiveInstances} primitive instances
Asset: ${report.meshes} meshes, ${report.materials} materials, ${report.textures} textures, ${report.animations} animations`);
	for (const hint of report.hints) console.log(`Tip: ${hint}`);
	if (output)
		console.log(
			`Output: ${report.outputBytes} bytes. Saved ${report.savedBytes} bytes.`,
		);
}

try {
	run();
} catch (error) {
	console.error(
		error.code === "EEXIST"
			? "Output already exists. Choose a new filename."
			: error.message,
	);
	process.exitCode = 1;
}

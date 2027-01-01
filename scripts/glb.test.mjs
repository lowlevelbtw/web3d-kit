import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
	existsSync,
	mkdtempSync,
	readFileSync,
	rmSync,
	writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const cli = fileURLToPath(new URL("./glb.mjs", import.meta.url));
const cube = fileURLToPath(new URL("../fixtures/cube.glb", import.meta.url));
const kino = fileURLToPath(new URL("../models/kino.glb", import.meta.url));

function inTemp(t) {
	const dir = mkdtempSync(join(tmpdir(), "web3d-glb-"));
	t.after(() => rmSync(dir, { recursive: true, force: true }));
	return (name) => join(dir, name);
}

function run(...args) {
	const result = spawnSync(process.execPath, [cli, ...args], {
		encoding: "utf8",
	});
	if (result.error) throw result.error;
	return result;
}

function report(...args) {
	const result = run(...args, "--json");
	assert.equal(result.status, 0, result.stderr);
	return JSON.parse(result.stdout);
}

function split(data) {
	const end = 20 + data.readUInt32LE(12);
	return {
		gltf: JSON.parse(data.subarray(20, end)),
		bin: data.subarray(end + 8),
	};
}

function comparePayloads(original, changed) {
	const unpack = (data) => {
		const { gltf, bin } = split(data);
		const views = gltf.bufferViews.map((v) => {
			const start = v.byteOffset ?? 0;
			delete v.byteOffset;
			return bin.subarray(start, start + v.byteLength);
		});
		delete gltf.buffers[0].byteLength;
		return { gltf, views };
	};
	assert.deepEqual(unpack(changed), unpack(original));
}

test("inspect counts geometry and reports useful CLI output", () => {
	const data = report("inspect", cube);
	assert.equal(data.triangles, 12);
	assert.equal(data.primitiveInstances, 1);
	assert.equal(data.vertices, 24);
	assert.equal(data.bytes, readFileSync(cube).length);
	assert.match(run("inspect", cube).stdout, /12 triangles/);
	assert.match(run("optimize", cube).stderr, /Usage/);
});

test("real camera preserves each buffer view and structure after repacking", (t) => {
	const file = inTemp(t);
	const before = readFileSync(kino);
	const output = file("Kino 35.glb");
	const info = report("optimize", kino, output);
	const after = readFileSync(output);
	assert.equal(info.savedBytes, before.length - after.length);
	assert.equal(info.outputBytes, after.length);
	assert.ok(info.savedBytes >= 0);
	comparePayloads(before, after);
	assert.equal(report("inspect", output).triangles, info.triangles);
	assert.equal(report("optimize", output, file("again.glb")).savedBytes, 0);
});

test("duplicate geometry is shared and instances are still counted", (t) => {
	const file = inTemp(t);
	const data = readFileSync(cube);
	const { gltf, bin } = split(data);
	const offset = gltf.bufferViews.length;
	gltf.bufferViews.push(
		...gltf.bufferViews.map((v) => ({
			...v,
			byteOffset: (v.byteOffset ?? 0) + bin.length,
		})),
	);
	gltf.buffers[0].byteLength *= 2;
	const n = gltf.accessors.length;
	gltf.accessors.push(
		...gltf.accessors.map((a) => ({ ...a, bufferView: a.bufferView + offset })),
	);
	const copy = structuredClone(gltf.meshes[0]);
	for (const p of copy.primitives) {
		for (const name in p.attributes) p.attributes[name] += n;
		p.indices += n;
	}
	gltf.meshes.push(copy);
	gltf.nodes.push({ mesh: 1, translation: [5, 0, 0] });
	gltf.scenes[0].nodes.push(1);
	const json = Buffer.from(JSON.stringify(gltf));
	const padded = Buffer.alloc(Math.ceil(json.length / 4) * 4, 0x20);
	json.copy(padded);
	const input = Buffer.concat([
		data.subarray(0, 20),
		padded,
		Buffer.from("0000BIN\0"),
		bin,
		bin,
	]);
	input.writeUInt32LE(input.length, 8);
	input.writeUInt32LE(padded.length, 12);
	input.writeUInt32LE(bin.length * 2, 20 + padded.length);
	writeFileSync(file("pair.glb"), input);
	const info = report("optimize", file("pair.glb"), file("shared.glb"));
	assert.ok(info.savedBytes >= bin.length - 32);
	assert.equal(info.triangles, 24);
	assert.equal(info.primitiveInstances, 2);
	comparePayloads(input, readFileSync(file("shared.glb")));
});

test("refuses invalid inputs and never overwrites existing destinations", (t) => {
	const file = inTemp(t);
	const existing = file("existing.glb");
	const original = readFileSync(cube);
	writeFileSync(existing, original);
	for (const input of [kino, existing]) {
		const result = run("optimize", input, existing);
		assert.notEqual(result.status, 0);
		assert.match(result.stderr, /already exists/);
		assert.deepEqual(readFileSync(existing), original);
	}
	writeFileSync(file("broken.glb"), original.subarray(0, 32));
	assert.notEqual(
		run("optimize", file("broken.glb"), file("out.glb")).status,
		0,
	);
	assert.equal(existsSync(file("out.glb")), false);
	assert.notEqual(run("optimize", existing, file("wrong.js")).status, 0);
	assert.equal(existsSync(file("wrong.js")), false);
});

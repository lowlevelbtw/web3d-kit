import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
	copyFileSync,
	existsSync,
	mkdirSync,
	mkdtempSync,
	readdirSync,
	readFileSync,
	rmSync,
	writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { sources } from "../packages/create-web3d-kit/template.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const cli = join(root, "packages/create-web3d-kit/cli.mjs");
function setup(t) {
	const dir = mkdtempSync(join(tmpdir(), "web3d-cli-"));
	t.after(() => rmSync(dir, { recursive: true, force: true }));
	function run(...args) {
		const result = spawnSync(process.execPath, [cli, ...args], {
			cwd: dir,
			encoding: "utf8",
		});
		if (result.error) throw result.error;
		return result;
	}
	return { dir, run };
}

test("offline creator writes a standalone project with its original model bytes", (t) => {
	const { dir, run } = setup(t);
	const result = run("test-site");
	assert.equal(result.status, 0, result.stderr);
	const project = join(dir, "test-site");
	const read = (name) => readFileSync(join(project, name));
	const pkg = JSON.parse(read("package.json"));
	const lock = JSON.parse(read("package-lock.json"));
	assert.equal(pkg.name, "test-site");
	assert.equal(lock.name, pkg.name);
	assert.equal(lock.packages[""].name, pkg.name);
	assert.equal(lock.packages[""].version, pkg.version);
	assert.equal(pkg.private, true);
	assert.deepEqual(pkg.dependencies, lock.packages[""].dependencies);
	assert.equal(pkg.scripts.create, undefined);
	assert.doesNotMatch(pkg.scripts.test, /cli\.test/);
	assert.equal(new Set(sources).size, sources.length);
	for (const path of sources) {
		if (path === "package.json" || path === "package-lock.json") continue;
		assert.deepEqual(read(path), readFileSync(join(root, path)), path);
	}
	for (const path of [
		".git",
		".github",
		"packages",
		"node_modules",
		"dist",
		".env",
		"scripts/cli.test.mjs",
	]) {
		assert.equal(existsSync(join(project, path)), false, path);
	}
	assert.match(read(".gitignore").toString(), /node_modules/);
	assert.match(read("README.md").toString(), /npm run dev/);
});

test("creator never overwrites a directory or a file", (t) => {
	const { dir, run } = setup(t);
	const name = "my-web3d-site";
	mkdirSync(join(dir, name));
	writeFileSync(join(dir, "occupied"), "preserve");
	for (const result of [run(), run("occupied")]) {
		assert.equal(result.status, 1);
		assert.match(result.stderr, /already exists/i);
	}
	assert.deepEqual(readdirSync(join(dir, name)), []);
	assert.equal(readFileSync(join(dir, "occupied"), "utf8"), "preserve");
});

test("packaged CLI uses the bundled files and ignores extra snapshot paths", (t) => {
	const { dir } = setup(t);
	const packed = join(dir, "package");
	mkdirSync(join(packed, "dist"), { recursive: true });
	for (const name of [
		"cli.mjs",
		"template.mjs",
		"STARTER.md",
		"package.json",
	]) {
		copyFileSync(
			join(root, "packages/create-web3d-kit", name),
			join(packed, name),
		);
	}
	const snapshot = { "../outside": "MQ==", ".env": "Mg==" };
	for (const name of sources) {
		snapshot[name] = readFileSync(join(root, name)).toString("base64");
	}
	writeFileSync(join(packed, "dist/snapshot.json"), JSON.stringify(snapshot));
	const result = spawnSync(process.execPath, [join(packed, "cli.mjs")], {
		cwd: dir,
		encoding: "utf8",
	});
	assert.equal(result.status, 0, result.stderr);
	const project = join(dir, "my-web3d-site");
	assert.equal(existsSync(join(dir, "outside")), false);
	assert.equal(existsSync(join(project, ".env")), false);
	assert.deepEqual(
		readFileSync(join(project, "models/kino.glb")),
		readFileSync(join(root, "models/kino.glb")),
	);
});

test("help, version and invalid inputs create nothing", (t) => {
	const { dir, run } = setup(t);
	assert.match(run("--help").stdout, /Usage:/);
	assert.match(run("--version").stdout, /^\d+\.\d+\.\d+/);
	for (const args of [
		["--force"],
		["test", "extra"],
		["bad name"],
		["con"],
		["node_modules"],
	]) {
		assert.equal(run(...args).status, 1);
	}
	assert.deepEqual(readdirSync(dir), []);
});

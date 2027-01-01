const { once } = require("node:events");
const { readFile } = require("node:fs/promises");
const { createServer } = require("node:http");
const { extname } = require("node:path");
const { test, expect } = require("@playwright/test");

// Serve only unpacked bytes at a fresh origin. Nested paths catch absolute URLs;
// no archive-supplied filenames are ever written to disk.
async function serveExport(files) {
	const types = {
		".html": "text/html; charset=utf-8",
		".mjs": "text/javascript",
		".js": "text/javascript",
		".css": "text/css",
		".json": "application/json",
		".glb": "model/gltf-binary",
	};
	const server = createServer((request, response) => {
		const path = new URL(request.url, "http://localhost").pathname;
		const name = path.slice("/product/".length) || "index.html";
		if (!path.startsWith("/product/") || !Object.hasOwn(files, name)) {
			response.writeHead(404).end();
			return;
		}
		response
			.writeHead(200, {
				"Content-Type": types[extname(name)] || "text/plain",
				"X-Content-Type-Options": "nosniff",
			})
			.end(files[name]);
	});
	server.listen(0, "127.0.0.1");
	await once(server, "listening");
	return server;
}

test("a local GLB and its custom materials survive export to an independent website", async ({
	page,
	baseURL,
}) => {
	test.setTimeout(90000);
	const errors = [];
	let allowed = baseURL;
	page.on("pageerror", (e) => errors.push(e.message));
	page.on("console", (m) => {
		if (m.type() === "error") errors.push(m.text());
	});
	page.on("response", (r) => {
		if (r.status() >= 400) errors.push(r.url());
	});
	await page.route(/^https?:/, (route) => {
		const req = route.request();
		if (req.method() === "GET" && req.url().startsWith(allowed))
			return route.continue();
		errors.push(`${req.method()} ${req.url()}`);
		return route.abort();
	});
	await page.goto("studio/");
	const ready = page.locator("body[data-ready]");
	const canvas = page.locator("canvas");
	await expect(ready).toBeVisible({ timeout: 15000 });
	await expect(canvas).toBeVisible();
	const file = page.locator("#file");
	const cube = await readFile("fixtures/cube.glb");
	await file.setInputFiles({
		name: "private-draft.glb",
		mimeType: "model/gltf-binary",
		buffer: cube,
	});
	await expect(ready).toHaveAttribute("data-source", "local", {
		timeout: 15000,
	});
	const title = "Slate <b>Black</b> & Lens";
	await page.locator("#title").fill(title);
	await page.locator("#mobile").click();
	await expect(page.locator("#mobile")).toHaveAttribute("aria-pressed", "true");
	await page.locator("#desktop").click();
	await expect(page.locator("#desktop")).toHaveAttribute(
		"aria-pressed",
		"true",
	);
	expect(
		await page.evaluate(
			() => document.documentElement.scrollWidth <= innerWidth,
		),
	).toBe(true);
	const before = await canvas.screenshot();
	await page.locator("#color").fill("#235ea1");
	await expect(page.locator("#tint")).toBeChecked();
	await page.locator("#roughness").press("End");
	await page.locator("#light").press("End");
	await expect
		.poll(async () => !(await canvas.screenshot()).equals(before))
		.toBe(true);
	await page.locator("#scroll").check();
	await expect(page.locator("#scroll")).toBeChecked();
	const pending = page.waitForEvent("download");
	await page.locator("#export").click();
	const zip = await pending;
	expect(zip.suggestedFilename()).toMatch(/\.zip$/);
	const { unzipSync } = await import("three/addons/libs/fflate.module.js");
	const files = unzipSync(await readFile(await zip.path()));
	expect(Buffer.from(files["model.glb"]).equals(cube)).toBe(true);
	expect(files.LICENSE.length).toBeGreaterThan(0);
	expect(files["THIRD_PARTY.md"].length).toBeGreaterThan(0);
	const settings = JSON.parse(Buffer.from(files["settings.json"]).toString());
	expect(settings).toMatchObject({
		color: "#235ea1",
		light: 3,
		roughness: 1,
		tint: true,
		scroll: true,
	});
	for (const name of ["index.html", "settings.json"]) {
		expect(Buffer.from(files[name]).toString()).not.toContain("private-draft");
	}
	const server = await serveExport(files);
	try {
		allowed = `http://127.0.0.1:${server.address().port}/product/`;
		await page.goto(allowed);
		await expect(ready).toBeVisible({ timeout: 15000 });
		await expect(page.locator("h1")).toHaveText(title);
		await expect(page.locator("h1 b")).toHaveCount(0);
		await expect(canvas).toBeVisible();
		const playerFrame = await canvas.screenshot();
		const angle = page.locator("#angle");
		await angle.press("Home");
		await expect
			.poll(async () => !(await canvas.screenshot()).equals(playerFrame))
			.toBe(true);
		expect(errors).toEqual([]);
	} finally {
		server.close();
		server.closeAllConnections();
	}
});

test("an invalid drop cannot overwrite the last working model", async ({
	page,
}) => {
	await page.goto("studio/");
	await expect(page.locator("body[data-ready]")).toBeVisible({
		timeout: 15000,
	});
	await page.evaluate(() => {
		const transfer = new DataTransfer();
		transfer.items.add(
			new File(["invalid"], "broken.glb", { type: "model/gltf-binary" }),
		);
		window.dispatchEvent(
			new DragEvent("drop", {
				bubbles: true,
				cancelable: true,
				dataTransfer: transfer,
			}),
		);
	});
	await expect(page.locator("#status[data-error]")).toHaveText(/\S/);
	await expect(page.locator("#export")).toBeEnabled();
	await expect(page.locator("canvas")).toBeVisible();
	await page.locator("#light").press("End");
	await page.locator("#reset").click();
	await expect(page.locator("#light")).toHaveValue("1");
});

test("Studio explains a missing WebGL context without offering a broken export", async ({
	page,
}) => {
	await page.addInitScript(() => {
		const get = HTMLCanvasElement.prototype.getContext;
		HTMLCanvasElement.prototype.getContext = function (type, ...args) {
			return type === "webgl2" ? null : get.call(this, type, ...args);
		};
	});
	await page.goto("studio/");
	await expect(page.locator("#status")).toContainText("WebGL 2");
	await expect(page.locator("#export")).toBeDisabled();
	await expect(page.locator("#import")).toBeDisabled();
	await expect(page.locator("#reset")).toBeDisabled();
});

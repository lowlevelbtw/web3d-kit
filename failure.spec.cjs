const { test, expect } = require("@playwright/test");

test("an unavailable loader leaves both pages usable", async ({ page }) => {
	await page.route("**/vendor/loaders/GLTFLoader.js", (route) => route.abort());
	await page.goto("./");
	await expect(page.locator("#status")).toContainText("3D unavailable");
	await page.locator("#guide").click();
	await page.getByRole("link", { name: /Open the minimal/ }).click();
	await expect(page.locator("#status")).toContainText("needs WebGL");
	await expect(page.getByRole("slider")).toBeDisabled();
});

test("camera controls wait for the model and handle loading failure", async ({
	page,
}) => {
	let release;
	const hold = new Promise((resolve) => {
		release = resolve;
	});
	await page.route("**/models/kino.glb", async (route) => {
		await hold;
		await route.abort();
	});
	await page.goto("./", { waitUntil: "commit" });
	try {
		await expect(page.locator("fieldset button:disabled")).toHaveCount(6);
	} finally {
		release();
	}
	await expect(page.locator("#status")).toContainText("3D unavailable");
	await expect(page.locator(".poster")).toBeVisible();
});

test("context loss disables the viewer and restoration redraws", async ({
	page,
}) => {
	await page.goto("example/");
	const slider = page.getByRole("slider");
	await expect(slider).toBeEnabled({ timeout: 15000 });
	const canvas = page.locator("canvas");
	const before = await canvas.screenshot();
	await canvas.evaluate((el) =>
		el.dispatchEvent(new Event("webglcontextlost", { cancelable: true })),
	);
	await expect(slider).toBeDisabled();
	await expect(page.locator("#status")).toContainText("paused");
	await canvas.evaluate((el) =>
		el.dispatchEvent(new Event("webglcontextrestored")),
	);
	await expect(slider).toBeEnabled();
	await expect(page.locator("#status")).toBeEmpty();
	expect((await canvas.screenshot()).equals(before)).toBe(true);
});

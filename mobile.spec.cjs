const { test, expect } = require("@playwright/test");

// A real touch sequence lets Chromium decide when to cancel pointer input.
test("vertical swipes preserve orbit and rotating a phone preserves the chapter", async ({
	page,
}) => {
	await page.emulateMedia({ reducedMotion: "reduce" });
	await page.goto("./");
	await expect(page.locator("[data-ready]")).toBeVisible({ timeout: 15000 });
	const canvas = page.locator("canvas");
	const initial = await canvas.screenshot();
	const cdp = await page.context().newCDPSession(page);
	const touch = (type, y) =>
		cdp.send("Input.dispatchTouchEvent", {
			type,
			touchPoints: type === "touchEnd" ? [] : [{ x: 170, y }],
		});
	await touch("touchStart", 400);
	for (let i = 1; i <= 5; i++) await touch("touchMove", 400 - i * 20);
	await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0);
	await expect(page.locator("h1")).toHaveText("Kino 35");
	expect((await canvas.screenshot()).equals(initial)).toBe(true);
	await touch("touchEnd");
	await page.locator('nav [href="#lens"]').tap();
	await expect(page.locator("h1")).toHaveText("35 mm");
	await page.setViewportSize({ width: 568, height: 320 });
	await expect(page.locator(".tools")).toBeInViewport({ ratio: 1 });
	await expect.poll(() => page.evaluate(() => scrollY)).toBe(320);
	await expect(page.locator("h1")).toHaveText("35 mm");
	await page.locator('nav [href="#assembly"]').tap();
	await expect(page.locator("h1")).toHaveText("Inside");
	await page.setViewportSize({ width: 390, height: 844 });
	await expect.poll(() => page.evaluate(() => scrollY)).toBe(1688);
	await expect(page.locator("h1")).toHaveText("Inside");
});

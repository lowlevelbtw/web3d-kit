import assert from "node:assert/strict";
import test from "node:test";
import { pageHTML, siteRoot } from "./pages.mjs";

const html = '<meta name="robots" content="noindex">';
test("local noindex and per-page canonical URLs", () => {
	assert.equal(pageHTML(html, siteRoot(), ""), html);
	const root = siteRoot("https://example.org/a$&b/");
	for (const path of ["", "example/", "studio/", "gallery/"])
		assert.equal(
			pageHTML(html, root, path),
			`<link rel="canonical" href="https://example.org/a$&amp;b/${path}">`,
		);
});
test("invalid site addresses do not echo their input", () => {
	for (const value of [
		"https://user:marker@example.org:bad/",
		"https://marker@example.org/",
		"https://example.org/?marker",
		"http://example.org/marker/",
		"https://example.org/marker",
	]) {
		assert.throws(
			() => siteRoot(value),
			(error) =>
				error.message.startsWith("SITE_URL") &&
				!String(error).includes("marker"),
		);
	}
});

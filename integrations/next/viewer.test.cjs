const { test } = require("node:test");
const assert = require("node:assert/strict");
const { createElement } = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
const { Web3DViewer } = require("./generated/test/Web3DViewer.js");

function render(src, title = "Watch & strap") {
	return renderToStaticMarkup(createElement(Web3DViewer, { src, title }));
}

test("the embed renders on the server with a descriptive title", () => {
	const html = render("/product/index.html");
	assert.match(html, /^<iframe /);
	assert.match(html, /title="Watch &amp; strap"/);
	assert.match(html, /loading="lazy"/);
	assert.match(html, /src="\/product\/index.html"/);
	assert.match(render("/kit/gallery/?model=watch"), /model=watch/);
	assert.throws(() => render("/product/index.html", " "), /descriptive/);
});

test("rejects external, malformed and traversal paths", () => {
	for (const src of [
		"//example.org",
		"/\\example.org",
		"/\texample.org",
		"https://example.org",
		"data:text/plain,test",
		"/product/../other",
		"/product/%2e%2e/other",
	]) {
		assert.throws(() => render(src), /local viewer/);
	}
});

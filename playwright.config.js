const port = process.env.TEST_PORT || "4174";
const baseURL = `http://127.0.0.1:${port}/web3d-starter/`;
const headless = !(process.platform === "linux" && process.env.CI);

module.exports = {
	testMatch: "**/*.spec.cjs",
	testIgnore: "**/mobile.spec.cjs",
	forbidOnly: !!process.env.CI,
	use: { baseURL },
	webServer: {
		command: "node scripts/serve.mjs",
		url: baseURL,
		env: { PORT: port },
	},
	projects: [
		{
			name: "Chromium",
			use: {
				browserName: "chromium",
				channel: "chromium",
				viewport: { width: 1440, height: 900 },
			},
		},
		{
			name: "Mobile",
			testIgnore: [],
			use: {
				browserName: "chromium",
				channel: "chromium",
				viewport: { width: 390, height: 844 },
				isMobile: true,
				hasTouch: true,
			},
		},
		{
			name: "Firefox",
			use: { browserName: "firefox", headless },
		},
		{
			name: "WebKit",
			use: { browserName: "webkit", headless },
		},
	],
	workers: 1,
	reporter: "list",
};

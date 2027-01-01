import {
	copyFileSync,
	existsSync,
	mkdirSync,
	readFileSync,
	writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = fileURLToPath(new URL(".", import.meta.url));
const generated = join(here, "generated");
mkdirSync(generated, { recursive: true });
copyFileSync(
	join(here, "../react/Web3DViewer.tsx"),
	join(generated, "Web3DViewer.tsx"),
);

// Next.js serves files in public/ verbatim. Never write into the user's export.
const custom = existsSync(join(here, "public/product/index.html"));
if (!custom) {
	const dist = join(here, "../../dist");
	const exporter = join(dist, "studio/export.mjs");
	if (!existsSync(exporter)) {
		throw new Error(
			"Build Web3D Kit at the repository root or extract a Studio site to public/product/ first.",
		);
	}
	const { PLAYER_FILES } = await import("../../studio/export.mjs");
	const sample = join(here, "public/web3d-sample");
	for (const [out, source] of Object.entries({
		...PLAYER_FILES,
		"model.glb": "models/kino.glb",
	})) {
		const target = join(sample, out);
		mkdirSync(dirname(target), { recursive: true });
		copyFileSync(join(dist, source), target);
	}
	const index = join(sample, "index.html");
	writeFileSync(
		index,
		readFileSync(index, "utf8").replaceAll("Web3D model", "Kino 35"),
	);
	writeFileSync(join(sample, "settings.json"), "{}\n");
}

const site = custom ? "/product/index.html" : "/web3d-sample/index.html";
const title = custom
	? "Interactive product preview"
	: "Kino 35 interactive camera";
writeFileSync(
	join(generated, "site.ts"),
	`export const src = ${JSON.stringify(site)};\nexport const title = ${JSON.stringify(title)};\n`,
);

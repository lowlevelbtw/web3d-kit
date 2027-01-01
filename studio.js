import * as T from "three";
import { RoomEnvironment } from "./vendor/environments/RoomEnvironment.js";
import { GLTFLoader } from "./vendor/loaders/GLTFLoader.js";

function texture(w, h, paint) {
	const sheet = document.createElement("canvas");
	sheet.width = w;
	sheet.height = h;
	paint(sheet.getContext("2d"));
	const map = new T.CanvasTexture(sheet);
	map.colorSpace = T.SRGBColorSpace;
	map.anisotropy = 4;
	return map;
}

function lettering(parent, map, width, height, x, y, z) {
	const label = new T.Mesh(
		new T.PlaneGeometry(width, height),
		new T.MeshBasicMaterial({
			map,
			transparent: true,
			depthWrite: false,
			toneMapped: false,
		}),
	);
	label.position.set(x, y, z);
	parent.add(label);
	return label;
}

function engrave(model) {
	const makeName = (ink) =>
		texture(768, 160, (c) => {
			c.fillStyle = ink;
			c.font = "900 132px Arial";
			c.fillText("KINO", 8, 130);
			c.font = "68px Arial";
			c.fillText("35", 400, 130);
			c.fillRect(633, 52, 8, 80);
			c.fillRect(651, 52, 8, 80);
			c.fillRect(669, 52, 8, 80);
		});
	const word = lettering(
		model.getObjectByName("Body"),
		makeName("#151515"),
		1.73,
		0.36,
		-1.162,
		1.049,
		0.668,
	);
	const light = makeName("#f7f5e9"),
		dark = word.material.map;
	const print = texture(1024, 1024, (c) => {
		c.translate(512, 512);
		c.fillStyle = "#efede4";
		c.textAlign = "center";
		c.textBaseline = "middle";
		c.font = "bold 43px Arial";
		const arc = (text, angle, step) => {
			c.save();
			c.rotate(angle - (step * (text.length - 1)) / 2);
			for (const char of text) {
				c.fillText(char, 0, -427);
				c.rotate(step);
			}
			c.restore();
		};
		arc("K I N O    O P T I C S", 0, 0.078);
		arc("1 : 2   /   3 5   m m", Math.PI, 0.08);
		arc("Ø 4 9", Math.PI * 0.5, 0.08);
		c.fillStyle = "#ff5525";
		c.beginPath();
		c.arc(-427, 0, 13, 0, Math.PI * 2);
		c.fill();
	});
	lettering(model.getObjectByName("Optics"), print, 1.723, 1.723, 0, 0, 0.128);
	return (graphite) => {
		word.material.map = graphite ? light : dark;
	};
}

function lensTexture() {
	return texture(512, 512, (c) => {
		const g = c.createRadialGradient(270, 235, 7, 256, 256, 258);
		for (const [stop, color] of [
			[0, "#020211"],
			[0.26, "#030512"],
			[0.29, "#232043"],
			[0.34, "#11111c"],
			[0.41, "#332848"],
			[0.52, "#0a1019"],
			[0.72, "#1e443d"],
			[0.77, "#213a45"],
			[0.9, "#171121"],
			[1, "#07080d"],
		])
			g.addColorStop(stop, color);
		c.fillStyle = g;
		c.fillRect(0, 0, 512, 512);
		for (const [x, y, rx, ry, color] of [
			[168, 149, 61, 23, "#afc5ff55"],
			[196, 171, 24, 8, "#9cbdff55"],
			[322, 321, 54, 11, "#ba65f544"],
			[274, 230, 11, 7, "#ffffff9a"],
		]) {
			c.fillStyle = color;
			c.beginPath();
			c.ellipse(x, y, rx, ry, -0.57, 0, Math.PI * 2);
			c.fill();
		}
	});
}

function grain() {
	const data = new Uint8Array(256 * 256);
	let seed = 35;
	for (let i = 0; i < data.length; i++) {
		seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
		data[i] = seed >>> 24;
	}
	const map = new T.DataTexture(data, 256, 256, T.RedFormat);
	map.wrapS = map.wrapT = T.RepeatWrapping;
	map.repeat.set(2.5, 1.4);
	map.minFilter = T.LinearMipmapLinearFilter;
	map.magFilter = T.LinearFilter;
	map.generateMipmaps = true;
	map.needsUpdate = true;
	return map;
}

export async function createStudio(canvas) {
	const context = canvas.getContext("webgl2", { alpha: true, antialias: true });
	if (!context) throw new Error("No WebGL 2");
	const { scene: model } = await new GLTFLoader().loadAsync(
		"./models/kino.glb",
	);
	const renderer = new T.WebGLRenderer({
		canvas,
		context,
		alpha: true,
		antialias: true,
	});
	renderer.toneMapping = T.ACESFilmicToneMapping;
	renderer.toneMappingExposure = 0.97;
	const scene = new T.Scene();
	const eye = new T.PerspectiveCamera(26, 1, 0.1, 60);
	const room = new RoomEnvironment();
	const pmrem = new T.PMREMGenerator(renderer);
	const studio = pmrem.fromScene(room, 0.035);
	scene.environment = studio.texture;
	room.dispose();
	pmrem.dispose();
	const key = new T.DirectionalLight(0xfff7ed, 2.08);
	key.position.set(-4, 6, 5);
	const edge = new T.DirectionalLight(0xe1eaff, 2.6);
	edge.position.set(3, 3, -4);
	scene.add(model, key, edge);
	const surfaces = new Map();
	model.traverse((obj) => {
		if (obj.isMesh) surfaces.set(obj.material.name, obj.material);
	});
	const grip = surfaces.get("Grip");
	grip.bumpMap = grain();
	grip.bumpScale = 0.47;
	grip.envMapIntensity = 0.42;
	surfaces.get("Rubber").envMapIntensity = 0.36;
	surfaces.get("Glass").envMapIntensity = 0.36;
	surfaces.get("Finish").envMapIntensity = 0.75;
	const coating = surfaces.get("Coating");
	coating.color.set(0x161425);
	coating.envMapIntensity = 0.31;
	coating.emissive.set(0xffffff);
	coating.emissiveMap = lensTexture();
	model.getObjectByName("Optics").traverse((obj) => {
		if (obj.material !== coating) return;
		const { position, uv } = obj.geometry.attributes;
		for (let i = 0; i < position.count; i++)
			uv.setXY(i, 0.5 + position.getX(i), 0.5 + position.getY(i));
	});
	const setInk = engrave(model);
	// A cylindrical scale follows the moving lens barrel.
	const scale = texture(2048, 96, (c) => {
		c.fillStyle = "#f5f1e8";
		c.textAlign = "center";
		c.font = "bold 32px Arial";
		for (let i = 0; i < 32; i++) {
			const x = i * 64 + 32;
			c.fillText(["2", "2.8", "4", "5.6", "8", "11", "16", "22"][i % 8], x, 87);
			c.fillRect(x - 2, 8, 4, 28);
			c.fillRect(x + 30, 12, 2, 13);
		}
	});
	const collar = new T.Mesh(
		new T.CylinderGeometry(0.971, 0.971, 0.213, 96, 1, true),
		new T.MeshBasicMaterial({
			map: scale,
			transparent: true,
			depthWrite: false,
		}),
	);
	collar.rotation.x = Math.PI / 2;
	collar.position.z = 0.415;
	model.getObjectByName("Barrel").add(collar);
	const groups = ["Barrel", "Focus", "Optics"].map((name) =>
		model.getObjectByName(name),
	);
	const home = groups.map((obj) => obj.position.z);
	const pose = {
		yaw: -0.435,
		pitch: -0.31,
		roll: 0.144,
		span: 6.26,
		depth: 0.18,
		spread: 0,
	};
	const tour = gsap
		.timeline({ paused: true, defaults: { duration: 1, ease: "power1.inOut" } })
		.to(pose, {
			yaw: 0.086,
			pitch: -0.055,
			roll: -0.05,
			span: 5.18,
			depth: 1.1,
		})
		.to(pose, {
			yaw: -1.12,
			pitch: -0.24,
			roll: -0.13,
			span: 7.84,
			depth: 1.62,
			spread: 1,
		});
	function draw({ step, yaw, pitch, zoom, color }) {
		const width = canvas.clientWidth,
			height = canvas.clientHeight;
		if (!width || !height) return;
		const dpr = Math.min(
			devicePixelRatio,
			2,
			Math.sqrt(1950000 / (width * height)),
		);
		if (
			canvas.width !== Math.floor(width * dpr) ||
			canvas.height !== Math.floor(height * dpr)
		) {
			renderer.setPixelRatio(dpr);
			renderer.setSize(width, height, false);
		}
		tour.time(step);
		surfaces.get("Finish").color.set(color);
		setInk(color === "#39393b");
		groups.forEach((obj, i) => {
			obj.position.z = home[i] + pose.spread * (i + 1) * 0.88;
		});
		eye.aspect = width / height;
		const distance =
			(pose.span * Math.max(1 / eye.aspect, 0.77)) /
			zoom /
			(2 * Math.tan((eye.fov * Math.PI) / 360));
		const target = new T.Vector3(0, -0.08, pose.depth);
		eye.position
			.set(0, 0, distance)
			.applyEuler(new T.Euler(pose.pitch + pitch, pose.yaw + yaw, 0, "YXZ"))
			.add(target);
		eye.lookAt(target);
		eye.rotateZ(-pose.roll);
		eye.updateProjectionMatrix();
		renderer.render(scene, eye);
	}
	return draw;
}

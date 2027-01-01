// Coordinates in model space, Y up, positive Z toward the viewer.
import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

export const tau = Math.PI * 2;
export const sides = [-1, 1];

export function finish(name, color, metalness = 0.12, roughness = 0.46) {
	return new T.MeshStandardMaterial({ name, color, metalness, roughness });
}

export function part(scene, name, x = 0, y = 0, z = 0) {
	const parent = new T.Group();
	parent.name = name;
	parent.userData.explode = [x, y, z];
	scene.add(parent);
	return parent;
}

export function mesh(parent, material, geometry, x = 0, y = 0, z = 0) {
	const m = new T.Mesh(geometry, material);
	m.position.set(x, y, z);
	parent.add(m);
	return m;
}

export function box(parent, mat, x, y, z, w, h, d, r = 0) {
	return mesh(
		parent,
		mat,
		r ? new RoundedBoxGeometry(w, h, d, 1, r) : new T.BoxGeometry(w, h, d),
		x,
		y,
		z,
	);
}

export function disc(parent, mat, x, y, z, r, d, n = 64) {
	return mesh(
		parent,
		mat,
		new T.CylinderGeometry(r, r, d, n).rotateX(Math.PI / 2),
		x,
		y,
		z,
	);
}

export function ring(parent, mat, x, y, z, r, t, n = 64) {
	return mesh(parent, mat, new T.TorusGeometry(r, t, 6, n), x, y, z);
}

export function tube(parent, mat, points, r, segments, closed = false) {
	const curve = new T.CatmullRomCurve3(
		points.map((p) => new T.Vector3(...p)),
		closed,
	);
	return mesh(parent, mat, new T.TubeGeometry(curve, segments, r, 5, closed));
}

// Parametric surface, sampled on a grid. Flip triangle winding on mirrored panels.
export function panel(parent, mat, nu, nv, point, reverse = false) {
	const vertices = [],
		indices = [];
	for (let j = 0; j <= nv; j++) {
		for (let i = 0; i <= nu; i++) {
			vertices.push(...point(i / nu, j / nv));
			if (i * j === 0) continue;
			const d = j * (nu + 1) + i,
				c = d - 1,
				b = d - nu - 1,
				a = b - 1;
			if (reverse) indices.push(a, d, b, a, c, d);
			else indices.push(a, b, d, a, d, c);
		}
	}
	const geometry = new T.BufferGeometry();
	geometry.setIndex(indices);
	geometry.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
	geometry.computeVertexNormals();
	return mesh(parent, mat, geometry);
}

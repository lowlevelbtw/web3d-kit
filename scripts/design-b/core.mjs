import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
export const pi = Math.PI;
export const tau = 2 * pi;
export const point = (x, y, z) => new T.Vector3(x, y, z);

export function finish(name, color, metalness, roughness) {
	return new T.MeshStandardMaterial({ name, color, metalness, roughness });
}
export function part(scene, name, explode) {
	const group = new T.Group();
	group.name = name;
	group.userData.explode = explode;
	scene.add(group);
	return group;
}
export function mesh(parent, material, geometry, x = 0, y = 0, z = 0) {
	const item = new T.Mesh(geometry, material);
	item.position.set(x, y, z);
	parent.add(item);
	return item;
}

export function box(parent, material, w, h, d, r, ...xyz) {
	return mesh(
		parent,
		material,
		r ? new RoundedBoxGeometry(w, h, d, 1, r) : new T.BoxGeometry(w, h, d),
		...xyz,
	);
}

// Walk the perimeter of each section, then connect adjacent sections.
export function surface(cols, rows, at, closed = true, inside = false) {
	const positions = [],
		indices = [];
	for (let j = 0; j < rows; j++) {
		for (let i = 0; i < cols; i++) {
			const a = j * cols + i,
				b = j * cols + ((i + 1) % cols);
			positions.push(...at(i, j));
			if (j + 1 < rows && (closed || i + 1 < cols)) {
				indices.push(a, b, a + cols, a + cols, b, b + cols);
			}
		}
	}
	if (inside) indices.reverse();
	const geometry = new T.BufferGeometry();
	geometry.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
	geometry.setIndex(indices);
	geometry.computeVertexNormals();
	return geometry;
}

// Body of revolution around local Z. Each section is [radius, depth].
export function lathe(profile, steps = 48) {
	return surface(steps, profile.length, (i, j) => {
		const [r, z] = profile[j],
			a = (i * tau) / steps;
		return [r * Math.cos(a), r * Math.sin(a), z];
	});
}

export function disc(parent, mat, r, d, x, y, z, steps = 48) {
	return mesh(
		parent,
		mat,
		new T.CylinderGeometry(r, r, d, steps).rotateX(pi / 2),
		x,
		y,
		z,
	);
}

export function tube(
	parent,
	mat,
	points,
	radius,
	steps = points.length * 2,
	sides = 6,
	closed = false,
) {
	const line = new T.CatmullRomCurve3(points, closed);
	return mesh(
		parent,
		mat,
		new T.TubeGeometry(line, steps, radius, sides, closed),
	);
}

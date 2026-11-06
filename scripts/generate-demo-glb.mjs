/**
 * Generates original, unbranded demo geometry for a GLB viewer.
 * This is NOT a Honda vehicle or an officially licensed model.
 * Requires three; produces a standalone binary glTF 2.0 file.
 */
import { mkdir, writeFile } from 'node:fs/promises';
import * as THREE from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';

// GLTFExporter uses browser FileReader, even for texture-free meshes.
globalThis.FileReader ??= class {
  result = null;
  onloadend = null;
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then((arrayBuffer) => {
      this.result = arrayBuffer;
      queueMicrotask(() => this.onloadend?.());
    });
  }
};

const car = new THREE.Group();
car.name = 'Original generic concept car — demonstration only';
const paint = new THREE.MeshStandardMaterial({ color: 0xb91c1c, metalness: 0.6, roughness: 0.28 });
const glass = new THREE.MeshStandardMaterial({ color: 0x1c354f, metalness: 0.15, roughness: 0.16 });
const tires = new THREE.MeshStandardMaterial({ color: 0x111318, roughness: 0.96 });
const rims = new THREE.MeshStandardMaterial({ color: 0xb8c2cc, metalness: 0.75, roughness: 0.28 });
const chrome = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.35, roughness: 0.25 });
const lights = new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0x99885b, emissiveIntensity: 0.4 });
const redLight = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0x9f1239, emissiveIntensity: 0.35 });

function box(name, w, h, length, x, y, z, material) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, length), material);
  mesh.name = name;
  mesh.position.set(x, y, z);
  car.add(mesh);
  return mesh;
}

box('Body shell', 4.65, 0.62, 1.98, 0, 0.95, 0, paint);
box('Upper cabin', 2.35, 0.72, 1.71, -0.18, 1.58, 0, glass);
box('Cabin roof', 2.23, 0.12, 1.73, -0.18, 1.99, 0, paint);
box('Front fascia', 0.12, 0.32, 1.84, 2.35, 0.9, 0, tires);
box('Front splitter', 0.45, 0.12, 2.03, 2.33, 0.55, 0, tires);
box('Rear diffuser', 0.38, 0.19, 1.90, -2.26, 0.58, 0, tires);
for (const side of [-1, 1]) {
  box('Front lamp', 0.095, 0.19, 0.4, 2.41, 1.15, side * 0.67, lights);
  box('Rear lamp', 0.095, 0.17, 0.47, -2.39, 1.16, side * 0.66, redLight);
  for (const x of [-1.43, 1.45]) {
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.47, 0.47, 0.24, 28), tires);
    wheel.name = 'Tire';
    wheel.rotation.x = Math.PI / 2;
    wheel.position.set(x, 0.46, side * 1.02);
    car.add(wheel);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.26, 12), rims);
    rim.name = 'Wheel rim';
    rim.rotation.x = Math.PI / 2;
    rim.position.copy(wheel.position);
    rim.position.z += side * 0.01;
    car.add(rim);
  }
  box('Side sill', 2.8, 0.15, 0.10, 0, 0.63, side * 1.01, tires);
}
box('Front emblem-free accent', 0.09, 0.08, 0.65, 2.42, 1.16, 0, chrome);
await mkdir('public/models', { recursive: true });
const exporter = new GLTFExporter();
const glb = await exporter.parseAsync(car, { binary: true, onlyVisible: true });
await writeFile('public/models/generic-concept-car.glb', Buffer.from(glb));
console.log('Original generic-concept-car.glb written:', Buffer.byteLength(glb), 'bytes');

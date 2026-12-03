import * as THREE from "three";

/** Frees GPU memory for an object tree (geometries + materials). */
export const disposeObject = (root: THREE.Object3D): void => {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    mesh.geometry?.dispose();
    const material = mesh.material as THREE.Material | Array<THREE.Material> | undefined;
    if (Array.isArray(material)) material.forEach((m) => m.dispose());
    else material?.dispose();
  });
};

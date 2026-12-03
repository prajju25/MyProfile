import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { CSS2DRenderer } from "three/examples/jsm/renderers/CSS2DRenderer.js";
import { StageNode } from "../../model/learnTypes";
import { toWorld } from "./coords";
import { disposeObject } from "./dispose";

// Renderer, camera, lights, floor and orbit controls for the 3D stage.

const VIEW_HEIGHT = 11;
// Straight from the front, raised ~35°: rows read left→right and nodes placed behind each other stay apart.
const CAMERA_HOME = new THREE.Vector3(0, 9, 13);
const TARGET = new THREE.Vector3(0, 0, 0.3);

export type SceneKit = {
  scene: THREE.Scene;
  render: () => void;
  resetView: () => void;
  dispose: () => void;
};

/** Creates the scene inside `host`. Throws if WebGL isn't available. */
export const createSceneKit = (host: HTMLElement, nodes: Array<StageNode>, interactive: boolean): SceneKit => {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);
  host.appendChild(renderer.domElement);

  const labels = new CSS2DRenderer();
  labels.domElement.className = "st3-overlay";
  host.appendChild(labels.domElement);

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x070914, 26, 48);
  scene.add(new THREE.HemisphereLight(0x9fd8ff, 0x0a0c18, 0.9));
  const sun = new THREE.DirectionalLight(0xffffff, 1.3);
  sun.position.set(6, 12, 8);
  scene.add(sun);

  const grid = new THREE.GridHelper(40, 40, 0x1f3a5a, 0x152238);
  const gridMat = grid.material as THREE.Material;
  gridMat.transparent = true;
  gridMat.opacity = 0.55;
  grid.position.y = -0.09;
  scene.add(grid);

  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 200);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enablePan = false;
  controls.enableDamping = true;
  controls.minPolarAngle = 0.35;
  controls.maxPolarAngle = 1.25;
  if (!interactive) {
    // On phones the page scrolls — don't let the diagram swallow vertical swipes.
    controls.enabled = false;
    renderer.domElement.style.touchAction = "pan-y";
  }

  // Zoom so every node (and its label) fills the view, whatever the canvas size.
  const fit = () => {
    const w = host.clientWidth || 1;
    const h = host.clientHeight || 1;
    renderer.setSize(w, h);
    labels.setSize(w, h);
    const aspect = w / h;
    camera.left = (-VIEW_HEIGHT * aspect) / 2;
    camera.right = (VIEW_HEIGHT * aspect) / 2;
    camera.top = VIEW_HEIGHT / 2;
    camera.bottom = -VIEW_HEIGHT / 2;
    camera.updateMatrixWorld();

    const bounds = new THREE.Box2();
    nodes.forEach((n) => {
      [0, 2.2].forEach((y) => {
        const p = toWorld(n).setY(y).applyMatrix4(camera.matrixWorldInverse);
        bounds.expandByPoint(new THREE.Vector2(p.x - 1.1, p.y - 0.6));
        bounds.expandByPoint(new THREE.Vector2(p.x + 1.1, p.y + 0.6));
      });
    });
    // The camera stays aimed at the canvas centre, so size the view by the farthest
    // node on each side — a lesson whose nodes sit left of centre must still fit.
    const halfX = Math.max(-bounds.min.x, bounds.max.x);
    const halfY = Math.max(-bounds.min.y, bounds.max.y);
    const zoom = Math.min((VIEW_HEIGHT * aspect) / (2 * halfX), VIEW_HEIGHT / (2 * halfY)) * 0.94;
    camera.zoom = zoom;
    controls.minZoom = zoom * 0.6;
    controls.maxZoom = zoom * 2.6;
    camera.updateProjectionMatrix();
  };

  const resetView = () => {
    camera.position.copy(CAMERA_HOME);
    controls.target.copy(TARGET);
    camera.lookAt(TARGET);
    fit();
    controls.update();
  };
  resetView();

  const resize = new ResizeObserver(fit);
  resize.observe(host);

  return {
    scene,
    resetView,
    render: () => {
      controls.update();
      renderer.render(scene, camera);
      labels.render(scene, camera);
    },
    dispose: () => {
      resize.disconnect();
      controls.dispose();
      disposeObject(scene);
      renderer.dispose();
      host.replaceChildren();
    },
  };
};

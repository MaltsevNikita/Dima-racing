import * as THREE from 'three';

export function createScene(container) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x87CEEB);
  scene.fog = new THREE.Fog(0x87CEEB, 150, 400);

  const ambient = new THREE.AmbientLight(0x404060, 0.6);
  scene.add(ambient);

  const sun = new THREE.DirectionalLight(0xffeedd, 1.2);
  sun.position.set(50, 80, 30);
  scene.add(sun);

  const fill = new THREE.DirectionalLight(0x8888ff, 0.3);
  fill.position.set(-30, 40, -50);
  scene.add(fill);

  const camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.1, 400);
  camera.position.set(0, 20, -30);

  const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: "low-power", failIfMajorPerformanceCaveat: false });
  renderer.setPixelRatio(1);
  container.appendChild(renderer.domElement);

  function updateSize() {
    const w = window.visualViewport ? window.visualViewport.width : window.innerWidth;
    const h = window.visualViewport ? window.visualViewport.height : window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }

  updateSize();
  window.addEventListener('resize', updateSize);
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', updateSize);
  }

  return { scene, camera, renderer };
}

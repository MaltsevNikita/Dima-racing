import * as THREE from 'three';

export class NameLabels {
  constructor(camera, renderer) {
    this.camera = camera;
    this.renderer = renderer;
    this.labels = [];
    this.container = document.createElement('div');
    this.container.id = 'name-labels';
    this.container.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:2;overflow:hidden;';
    document.body.appendChild(this.container);
  }

  add(car, name) {
    const el = document.createElement('div');
    el.textContent = name;
    el.style.cssText = 'position:absolute;color:#fff;font-size:14px;font-weight:bold;text-shadow:0 0 6px rgba(0,0,0,0.9);white-space:nowrap;transform:translate(-50%,-100%);padding:2px 8px;';
    this.container.appendChild(el);
    this.labels.push({ car, el });
  }

  update() {
    const w = this.renderer.domElement.width;
    const h = this.renderer.domElement.height;
    const vec = new THREE.Vector3();

    for (const { car, el } of this.labels) {
      const pos = car.position.clone();
      pos.y += 1.5;
      vec.copy(pos).project(this.camera);

      const x = (vec.x * 0.5 + 0.5) * w;
      const y = (-vec.y * 0.5 + 0.5) * h;

      if (vec.z < 1) {
        el.style.display = 'block';
        el.style.left = x + 'px';
        el.style.top = y + 'px';
      } else {
        el.style.display = 'none';
      }
    }
  }

  destroy() {
    for (const { el } of this.labels) {
      el.remove();
    }
    this.labels = [];
    this.container.remove();
  }
}

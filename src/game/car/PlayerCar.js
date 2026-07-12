import * as THREE from 'three';
import { Car } from './Car.js';

export class PlayerCar extends Car {
  constructor() {
    super();
    this.isPlayer = true;
    this.keys = { up: false, down: false, left: false, right: false };
    this.touch = { up: false, down: false, left: false, right: false };
    this._bindKeys();
  }

  setTouch(key, pressed) {
    this.touch[key] = pressed;
  }

  _bindKeys() {
    const opts = { passive: false };
    const onDown = (e) => {
      if (e.key.startsWith('Arrow')) e.preventDefault();
      switch (e.key) {
        case 'ArrowUp': this.keys.up = true; break;
        case 'ArrowDown': this.keys.down = true; break;
        case 'ArrowLeft': this.keys.left = true; break;
        case 'ArrowRight': this.keys.right = true; break;
      }
    };
    const onUp = (e) => {
      if (e.key.startsWith('Arrow')) e.preventDefault();
      switch (e.key) {
        case 'ArrowUp': this.keys.up = false; break;
        case 'ArrowDown': this.keys.down = false; break;
        case 'ArrowLeft': this.keys.left = false; break;
        case 'ArrowRight': this.keys.right = false; break;
      }
    };
    window.addEventListener('keydown', onDown, opts);
    window.addEventListener('keyup', onUp, opts);
    this._cleanup = () => {
      window.removeEventListener('keydown', onDown, opts);
      window.removeEventListener('keyup', onUp, opts);
    };
  }

  destroy() {
    if (this._cleanup) this._cleanup();
  }

  update(dt) {
    this.accelInput = (this.keys.up || this.touch.up) ? 1 : 0;
    this.brakeInput = (this.keys.down || this.touch.down) ? 1 : 0;
    this.steerInput = ((this.keys.left || this.touch.left) ? -1 : 0) + ((this.keys.right || this.touch.right) ? 1 : 0);
    super.update(dt);
  }

  updateCamera(camera, dt) {
    const fwd = new THREE.Vector3(Math.cos(this.angle), 0, Math.sin(this.angle));
    const behind = fwd.clone().negate();

    const targetPos = this.position.clone().add(
      new THREE.Vector3(behind.x * 14, 8, behind.z * 14)
    );
    const targetLook = this.position.clone().add(
      new THREE.Vector3(fwd.x * 10, 2, fwd.z * 10)
    );

    camera.position.lerp(targetPos, dt * 3);
    camera.lookAt(targetLook);
  }
}

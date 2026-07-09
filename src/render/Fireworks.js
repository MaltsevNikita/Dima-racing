import * as THREE from 'three';

export class Fireworks {
  constructor(scene) {
    this.scene = scene;
    this.particles = [];
    this.active = false;
    this.timer = 0;
    this._burstCount = 0;
    this.maxBursts = 12;

    const mat = new THREE.PointsMaterial({
      size: 0.6,
      vertexColors: true,
      transparent: true,
      opacity: 1,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute([], 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute([], 3));
    this.mesh = new THREE.Points(geo, mat);
    this.scene.add(this.mesh);
  }

  start() {
    this.active = true;
    this.timer = 0;
    this._burstCount = 0;
    this.particles = [];
  }

  stop() {
    this.active = false;
    this.particles = [];
  }

  _burst() {
    this._burstCount++;
    const cx = (Math.random() - 0.5) * 80;
    const cz = (Math.random() - 0.5) * 80;
    const hue = Math.random();
    const count = 40 + Math.floor(Math.random() * 30);

    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI;
      const speed = 5 + Math.random() * 15;
      const c = new THREE.Color().setHSL(hue + (Math.random() - 0.5) * 0.2, 1, 0.5 + Math.random() * 0.3);

      this.particles.push({
        x: cx, y: 0, z: cz,
        vx: Math.sin(phi) * Math.cos(theta) * speed,
        vy: Math.sin(phi) * Math.sin(theta) * speed + 8,
        vz: Math.cos(phi) * speed,
        r: c.r, g: c.g, b: c.b,
        life: 1,
        decay: 0.3 + Math.random() * 0.4,
      });
    }
  }

  update(dt) {
    if (!this.active) return;

    this.timer += dt;
    if (this.timer > 0.4 && this._burstCount < this.maxBursts) {
      this._burst();
      this.timer = 0;
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      p.vy -= 9.8 * dt;
      p.life -= p.decay * dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
      }
    }

    const positions = [];
    const colors = [];
    for (const p of this.particles) {
      positions.push(p.x, p.y, p.z);
      colors.push(p.r * p.life, p.g * p.life, p.b * p.life);
    }

    this.mesh.geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    this.mesh.geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    this.mesh.material.opacity = Math.min(1, this.particles.length / 60);
  }

  destroy() {
    this.scene.remove(this.mesh);
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
  }
}

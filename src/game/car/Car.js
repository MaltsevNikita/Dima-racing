import * as THREE from 'three';
import { clamp } from '../../utils/math.js';

let nextId = 0;

export class Car {
  constructor() {
    this.id = `car_${nextId++}`;
    this.isPlayer = false;
    this.finished = false;

    this.maxSpeed = 40;
    this.acceleration = 25;
    this.braking = 35;
    this.turnSpeed = 2.5;
    this.friction = 0.4;
    this.maxReverse = 10;

    this.position = new THREE.Vector3(0, 0, 0);
    this.angle = 0;
    this.velocity = 0;

    this.accelInput = 0;
    this.brakeInput = 0;
    this.steerInput = 0;

    this.mesh = new THREE.Group();
    this.mesh.position.copy(this.position);

    this.penaltyTimer = 0;
    this._collisionCooldown = 0;
  }

  applyCollision(cdr) {
    if (this._collisionCooldown > 0) return;
    this.velocity *= cdr;
    this.penaltyTimer = 5;
    this._collisionCooldown = 0.5;
  }

  setPosition(x, y, z, angle) {
    this.position.set(x, y, z);
    this.angle = angle;
    this.velocity = 0;
    this.mesh.position.copy(this.position);
    this.mesh.rotation.y = Math.PI / 2 - angle;
  }

  update(dt) {
    if (this.finished) {
      this.velocity *= 0.95;
    }

    if (this.accelInput > 0) {
      this.velocity += this.acceleration * this.accelInput * dt;
    }
    if (this.brakeInput > 0) {
      this.velocity -= this.braking * this.brakeInput * dt;
    }

    this.velocity *= (1 - this.friction * dt);

    let effectiveMax = this.maxSpeed;
    if (this.penaltyTimer > 0) {
      this.penaltyTimer -= dt;
      const recovery = 1 - Math.min(this.penaltyTimer / 5, 1);
      effectiveMax = this.maxSpeed * (0.7 + 0.3 * recovery);
    }
    this._collisionCooldown = Math.max(0, this._collisionCooldown - dt);
    this.velocity = clamp(this.velocity, -this.maxReverse, effectiveMax);

    const speedRatio = Math.abs(this.velocity) / this.maxSpeed;
    const turnAmount = this.steerInput * this.turnSpeed * (speedRatio + 0.3) * dt;
    this.angle += turnAmount;

    this.position.x += Math.cos(this.angle) * this.velocity * dt;
    this.position.z += Math.sin(this.angle) * this.velocity * dt;

    this.mesh.position.copy(this.position);
    this.mesh.rotation.y = Math.PI / 2 - this.angle;
  }
}

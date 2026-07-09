import * as THREE from 'three';
import { Car } from './Car.js';
import { lerp } from '../../utils/math.js';

const SPEED_FACTORS = [0.78, 0.64, 0.50, 0.40];
const AI_NAMES = ['Мирон', 'Никита', 'Коля', 'Марта'];

export class AICar extends Car {
  constructor(track, index) {
    super();
    this.isPlayer = false;
    this.track = track;
    this.index = index;
    this.name = AI_NAMES[index] || `AI_${index + 1}`;
    this.maxSpeed *= SPEED_FACTORS[index] || 0.6;
    this.turnSpeed *= 1.2;

    this.lookAhead = 0.02 + index * 0.005;
    this.lateralOffset = (index - 1) * 0.8;
    this.currentTargetT = 0;
    this.dither = 0;
  }

  update(dt) {
    const progress = this.track.getClosestProgress(this.position);
    const targetT = (progress + this.lookAhead) % 1;

    const currentPt = this.track.getTrackPoint(progress);
    const targetPt = this.track.getTrackPoint(targetT);

    const dx = targetPt.pos.x - this.position.x;
    const dz = targetPt.pos.z - this.position.z;
    const targetAngle = Math.atan2(dz, dx);

    let angleDiff = targetAngle - this.angle;
    while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
    while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;

    this.steerInput = clamp(angleDiff * 2, -1, 1);

    const turnSharpness = Math.abs(angleDiff);
    const speedFactor = Math.max(0.3, 1 - turnSharpness * 1.5);

    this.accelInput = speedFactor;
    this.brakeInput = 0;

    if (speedFactor < 0.5 && this.velocity > this.maxSpeed * 0.6) {
      this.brakeInput = 0.3;
    }

    this.dither += dt * 0.5;
    this.steerInput += Math.sin(this.dither + this.index) * 0.05;

    super.update(dt);
  }
}

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

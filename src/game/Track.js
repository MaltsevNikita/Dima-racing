import * as THREE from 'three';

const NUM_CONTROL_POINTS = 10;
const TRACK_RADIUS = 110;
const AMPLITUDE = 40;
export const TRACK_HALF_WIDTH = 6;

export class Track {
  constructor() {
    this.controlPoints = this._generateControlPoints();
    this.curve = new THREE.CatmullRomCurve3(this.controlPoints, true, 'catmullrom', 0.5);
    this.totalLength = this.curve.getLength();
    this.numWaypoints = 30;
    this.waypoints = this._generateWaypoints();
  }

  _generateControlPoints() {
    const pts = [];
    for (let i = 0; i < NUM_CONTROL_POINTS; i++) {
      const angle = (i / NUM_CONTROL_POINTS) * Math.PI * 2;
      const r = TRACK_RADIUS + (Math.sin(i * 2.7) * 0.5 + Math.sin(i * 1.3) * 0.3) * AMPLITUDE;
      const x = Math.cos(angle) * r;
      const z = Math.sin(angle) * r;
      pts.push(new THREE.Vector3(x, 0, z));
    }
    return pts;
  }

  _generateWaypoints() {
    const wp = [];
    for (let i = 0; i < this.numWaypoints; i++) {
      const t = i / this.numWaypoints;
      const pt = this.curve.getPoint(t);
      wp.push({ x: pt.x, z: pt.z });
    }
    return wp;
  }

  getTrackPoint(t) {
    t = ((t % 1) + 1) % 1;
    const pos = this.curve.getPoint(t);
    const tangent = this.curve.getTangent(t);
    const normal = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize();
    return { pos, tangent, normal };
  }

  getClosestProgress(point) {
    const segments = 100;
    let closestT = 0;
    let closestDist = Infinity;

    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const pt = this.curve.getPoint(t);
      const d = point.distanceToSquared(pt);
      if (d < closestDist) {
        closestDist = d;
        closestT = t;
      }
    }

    for (let iter = 0; iter < 8; iter++) {
      const step = 1 / segments / Math.pow(2, iter + 1);
      const pt = this.curve.getPoint(closestT);
      let d = point.distanceToSquared(pt);

      const ptF = this.curve.getPoint(closestT + step);
      const dF = point.distanceToSquared(ptF);
      if (dF < d) { closestT += step; d = dF; }

      const ptB = this.curve.getPoint(closestT - step);
      const dB = point.distanceToSquared(ptB);
      if (dB < d) { closestT -= step; }
    }

    return ((closestT % 1) + 1) % 1;
  }

  getPositionAlongTrack(t, lateralOffset) {
    const { pos, tangent, normal } = this.getTrackPoint(t);
    const lat = new THREE.Vector3().copy(normal).multiplyScalar(lateralOffset);
    return new THREE.Vector3().copy(pos).add(lat);
  }

  getLateralOffset(point) {
    const t = this.getClosestProgress(point);
    const { pos, normal } = this.getTrackPoint(t);
    const toCar = new THREE.Vector3().copy(point).sub(pos);
    return toCar.dot(normal);
  }

  constrainToTrack(car, halfWidth, lastConstrained) {
    const progress = this.getClosestProgress(car.position);
    const lateralOffset = this.getLateralOffset(car.position);
    const absOffset = Math.abs(lateralOffset);

    if (absOffset > halfWidth) {
      if (!lastConstrained) {
        if (car.isPlayer && car._collisionCooldown <= 0) {
          car.applyCollision(0.89);
        }
      }
      const { pos, tangent, normal } = this.getTrackPoint(progress);
      const clamped = new THREE.Vector3().copy(normal).multiplyScalar(Math.sign(lateralOffset) * halfWidth);
      car.position.copy(pos).add(clamped);

      const trackAngle = Math.atan2(tangent.z, tangent.x);
      car.angle = trackAngle;
      car.mesh.position.copy(car.position);
      car.mesh.rotation.y = Math.PI / 2 - car.angle;
      return true;
    }
    return false;
  }
}

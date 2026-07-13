import * as THREE from 'three';

const CAR_COLORS = [0x2196F3, 0xf44336, 0xFFEB3B, 0x4CAF50, 0xFF9800];

export class CarAppearance {
  static create(car, index) {
    const group = new THREE.Group();

    if (index === 0) {
      CarAppearance._createPoliceCar(group, car);
    } else {
      CarAppearance._createNormalCar(group, index);
    }

    const wheelMat = new THREE.MeshLambertMaterial({ color: 0x222222 });
    const wheelGeo = new THREE.CylinderGeometry(0.3, 0.3, 0.2, 8);
    const wheelPositions = [
      [-0.9, 0.15, 1.2], [0.9, 0.15, 1.2],
      [-0.9, 0.15, -1.2], [0.9, 0.15, -1.2],
    ];
    for (const pos of wheelPositions) {
      const wheel = new THREE.Mesh(wheelGeo, wheelMat);
      wheel.position.set(pos[0], pos[1], pos[2]);
      wheel.rotation.x = Math.PI / 2;
      group.add(wheel);
    }

    const headlightMat = new THREE.MeshLambertMaterial({ color: 0xFFFF88, emissive: 0xFFFF44, emissiveIntensity: 0.3 });
    for (const side of [-1, 1]) {
      const light = new THREE.Mesh(new THREE.SphereGeometry(0.12, 6, 6), headlightMat);
      light.position.set(side * 0.5, 0.3, 1.85);
      group.add(light);
    }

    const taillightMat = new THREE.MeshLambertMaterial({ color: 0xff0000, emissive: 0xff0000, emissiveIntensity: 0.3 });
    for (const side of [-1, 1]) {
      const light = new THREE.Mesh(new THREE.SphereGeometry(0.12, 6, 6), taillightMat);
      light.position.set(side * 0.5, 0.3, -1.85);
      group.add(light);
    }

    car.mesh.add(group);
  }

  static _createNormalCar(group, index) {
    const color = CAR_COLORS[index % CAR_COLORS.length];

    const bodyMat = new THREE.MeshLambertMaterial({ color });
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.6, 3.6), bodyMat);
    body.position.y = 0.5;
    group.add(body);

    const cabinMat = new THREE.MeshLambertMaterial({
      color: 0x666666,
      transparent: true,
      opacity: 0.7,
    });
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.5, 1.6), cabinMat);
    cabin.position.set(0, 0.9, -0.2);
    group.add(cabin);
  }

  static _createPoliceCar(group, car) {
    const bodyMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.6, 3.6), bodyMat);
    body.position.y = 0.5;
    group.add(body);

    const stripeMat = new THREE.MeshLambertMaterial({ color: 0x222222 });
    const stripeL = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.35, 3.2), stripeMat);
    stripeL.position.set(-0.92, 0.5, 0);
    group.add(stripeL);
    const stripeR = stripeL.clone();
    stripeR.position.set(0.92, 0.5, 0);
    group.add(stripeR);

    const cabinMat = new THREE.MeshLambertMaterial({
      color: 0x222222,
      transparent: true,
      opacity: 0.85,
    });
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.5, 1.6), cabinMat);
    cabin.position.set(0, 0.9, -0.2);
    group.add(cabin);

    const lightbarMat = new THREE.MeshLambertMaterial({ color: 0x333333 });
    const lightbar = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.15, 1.2), lightbarMat);
    lightbar.position.set(0, 1.1, -0.2);
    group.add(lightbar);

    car._policeLights = [];

    for (const zOff of [-0.35, -0.05]) {
      const mat = new THREE.MeshLambertMaterial({
        color: 0xff0000,
        emissive: 0xff0000,
        emissiveIntensity: 1,
      });
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.18, 0.25), mat);
      mesh.position.set(0, 1.22, -0.2 + zOff);
      group.add(mesh);
      car._policeLights.push({ mesh, type: 'red' });
    }

    for (const zOff of [0.05, 0.35]) {
      const mat = new THREE.MeshLambertMaterial({
        color: 0x0044ff,
        emissive: 0x0044ff,
        emissiveIntensity: 1,
      });
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.18, 0.25), mat);
      mesh.position.set(0, 1.22, -0.2 + zOff);
      group.add(mesh);
      car._policeLights.push({ mesh, type: 'blue' });
    }
  }
}

export function animatePoliceLights(car, time) {
  if (!car._policeLights) return;
  const phase = (time / 300) % 2;
  const redOn = phase < 1;
  for (const light of car._policeLights) {
    const on = (light.type === 'red') === redOn;
    light.mesh.material.emissiveIntensity = on ? 1 : 0.05;
  }
}

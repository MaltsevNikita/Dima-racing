import * as THREE from 'three';

const CAR_COLORS = [0x2196F3, 0xf44336, 0xFFEB3B, 0x4CAF50, 0xFF9800];

export class CarAppearance {
  static create(car, index) {
    const group = new THREE.Group();
    const color = CAR_COLORS[index % CAR_COLORS.length];

    const bodyGeo = new THREE.BoxGeometry(1.8, 0.6, 3.6);
    const bodyMat = new THREE.MeshLambertMaterial({ color });
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    body.position.y = 0.5;
    group.add(body);

    const cabinGeo = new THREE.BoxGeometry(1.4, 0.5, 1.6);
    const cabinMat = new THREE.MeshLambertMaterial({
      color: index === 0 ? 0x42A5F5 : 0x666666,
      transparent: true,
      opacity: 0.7,
    });
    const cabin = new THREE.Mesh(cabinGeo, cabinMat);
    cabin.position.set(0, 0.9, -0.2);
    group.add(cabin);

    const wheelMat = new THREE.MeshLambertMaterial({ color: 0x222222 });
    const wheelGeo = new THREE.CylinderGeometry(0.3, 0.3, 0.2, 8);
    const positions = [
      [-0.9, 0.15, 1.2], [0.9, 0.15, 1.2],
      [-0.9, 0.15, -1.2], [0.9, 0.15, -1.2],
    ];
    for (const pos of positions) {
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
}

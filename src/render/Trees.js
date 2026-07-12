import * as THREE from 'three';

const TREE_TYPES = ['pine', 'round', 'tall', 'bushy'];
const TREE_COLORS = [0x2E7D32, 0x388E3C, 0x43A047, 0x4CAF50, 0x558B2F];

function randomColor() {
  return TREE_COLORS[Math.floor(Math.random() * TREE_COLORS.length)];
}

function createPine() {
  const group = new THREE.Group();
  const trunkMat = new THREE.MeshLambertMaterial({ color: 0x5D4037 });
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.2, 1.2, 6), trunkMat);
  trunk.position.y = 0.6;
  group.add(trunk);

  const green = randomColor();
  const mat = new THREE.MeshLambertMaterial({ color: green });
  const layers = 3;
  for (let i = 0; i < layers; i++) {
    const r = 1.2 - i * 0.3;
    const h = 1.0 - i * 0.15;
    const cone = new THREE.Mesh(new THREE.ConeGeometry(r, h, 6), mat);
    cone.position.y = 1.2 + i * 0.7;
    group.add(cone);
  }
  return group;
}

function createRound() {
  const group = new THREE.Group();
  const trunkMat = new THREE.MeshLambertMaterial({ color: 0x6D4C41 });
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.2, 1.5, 6), trunkMat);
  trunk.position.y = 0.75;
  group.add(trunk);

  const green = randomColor();
  const mat = new THREE.MeshLambertMaterial({ color: green });
  const crown = new THREE.Mesh(new THREE.SphereGeometry(1.2, 7, 7), mat);
  crown.position.y = 2.0 + Math.random() * 0.3;
  crown.scale.y = 0.8 + Math.random() * 0.2;
  group.add(crown);

  return group;
}

function createTall() {
  const group = new THREE.Group();
  const trunkMat = new THREE.MeshLambertMaterial({ color: 0x4E342E });
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 2.5, 6), trunkMat);
  trunk.position.y = 1.25;
  group.add(trunk);

  const green = randomColor();
  const mat = new THREE.MeshLambertMaterial({ color: green });
  const crown = new THREE.Mesh(new THREE.ConeGeometry(0.6, 0.8, 6), mat);
  crown.position.y = 2.9;
  group.add(crown);

  const mat2 = new THREE.MeshLambertMaterial({ color: 0x66BB6A });
  const crown2 = new THREE.Mesh(new THREE.ConeGeometry(0.4, 0.5, 6), mat2);
  crown2.position.y = 3.5;
  group.add(crown2);

  return group;
}

function createBushy() {
  const group = new THREE.Group();
  const trunkMat = new THREE.MeshLambertMaterial({ color: 0x5D4037 });
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 0.8, 6), trunkMat);
  trunk.position.y = 0.4;
  group.add(trunk);

  const colors = [randomColor(), randomColor(), randomColor()];
  const offsets = [
    [0, 0.8, 0],
    [-0.5, 0.5, 0.4],
    [0.5, 0.6, -0.3],
    [-0.3, 0.4, -0.5],
    [0.4, 0.5, 0.5],
  ];
  for (let i = 0; i < 5; i++) {
    const mat = new THREE.MeshLambertMaterial({ color: colors[i % colors.length] });
    const s = 0.4 + Math.random() * 0.3;
    const ball = new THREE.Mesh(new THREE.SphereGeometry(s, 6, 6), mat);
    ball.position.set(offsets[i][0], offsets[i][1], offsets[i][2]);
    group.add(ball);
  }
  return group;
}

const creators = { pine: createPine, round: createRound, tall: createTall, bushy: createBushy };

export class Trees {
  constructor(scene, track) {
    this.scene = scene;
    this.track = track;
    this.group = new THREE.Group();
    this._placeTrees();
    scene.add(this.group);
  }

  _placeTrees() {
    const count = 30;
    const sideOffset = 10 + Math.random() * 4;

    for (let i = 0; i < count; i++) {
      const t = i / count;
      const side = Math.random() < 0.5 ? -1 : 1;
      const offset = side * (sideOffset + Math.random() * 8);
      const pos = this.track.getPositionAlongTrack(t, offset);
      pos.y = 0;

      const type = TREE_TYPES[Math.floor(Math.random() * TREE_TYPES.length)];
      const tree = creators[type]();
      const scale = 0.6 + Math.random() * 0.6;
      tree.scale.set(scale, scale, scale);
      tree.position.copy(pos);
      tree.rotation.y = Math.random() * Math.PI * 2;

      this.group.add(tree);
    }
  }
}

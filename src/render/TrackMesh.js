import * as THREE from 'three';

const ROAD_WIDTH = 12;
const ROAD_SEGMENTS = 100;
const CURB_SPACING = 2.5;
const CURB_SIZE = 0.6;

export class TrackMesh {
  constructor(scene, track) {
    this.scene = scene;
    this.track = track;
    this.group = new THREE.Group();
    this._buildRoad();
    this._buildCurbs();
    this._buildGround();
    this._buildStartLine();
    scene.add(this.group);
  }

  _buildRoad() {
    const vertices = [];
    const uvs = [];
    const indices = [];
    const step = 1 / ROAD_SEGMENTS;

    for (let i = 0; i <= ROAD_SEGMENTS; i++) {
      const t = i * step;
      const { pos, normal } = this.track.getTrackPoint(t);

      const left = new THREE.Vector3().copy(normal).multiplyScalar(-ROAD_WIDTH / 2);
      const right = new THREE.Vector3().copy(normal).multiplyScalar(ROAD_WIDTH / 2);

      const vl = new THREE.Vector3().copy(pos).add(left);
      const vr = new THREE.Vector3().copy(pos).add(right);

      vertices.push(vl.x, 0.01, vl.z);
      vertices.push(vr.x, 0.01, vr.z);
      uvs.push(0, i * 2, 1, i * 2);

      if (i < ROAD_SEGMENTS) {
        const a = i * 2, b = i * 2 + 1;
        const c = (i + 1) * 2, d = (i + 1) * 2 + 1;
        indices.push(a, c, b, b, c, d);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();

    const mat = new THREE.MeshLambertMaterial({
      color: 0x666666,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.receiveShadow = true;
    this.group.add(mesh);
  }

  _buildCurbs() {
    const step = 1 / ROAD_SEGMENTS;
    const colors = [0xff3333, 0xffffff];

    for (let i = 0; i <= ROAD_SEGMENTS; i += CURB_SPACING / ROAD_SEGMENTS * ROAD_SEGMENTS / 10) {
      const t = i * step;
      const { pos, normal } = this.track.getTrackPoint(t);

      const color = colors[Math.floor(i / (ROAD_SEGMENTS / 10)) % 2];

      for (const side of [-1, 1]) {
        const offset = normal.clone().multiplyScalar(side * (ROAD_WIDTH / 2 + CURB_SIZE / 2));
        const cp = new THREE.Vector3().copy(pos).add(offset);

        const geo = new THREE.BoxGeometry(CURB_SIZE, 0.4, CURB_SIZE * 2);
        const mat = new THREE.MeshLambertMaterial({ color });
        const curb = new THREE.Mesh(geo, mat);
        curb.position.copy(cp);
        curb.position.y = 0.2;
        curb.lookAt(pos.x + normal.x, 0, pos.z + normal.z);
        this.group.add(curb);
      }
    }
  }

  _buildGround() {
    const size = 500;
    const geo = new THREE.PlaneGeometry(size, size);
    const mat = new THREE.MeshLambertMaterial({ color: 0x4CAF50 });
    const ground = new THREE.Mesh(geo, mat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.1;
    this.group.add(ground);
  }

  _buildStartLine() {
    const pt = this.track.getTrackPoint(0);
    const { pos, normal } = this.track.getTrackPoint(0);

    const mat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    for (let i = -5; i <= 5; i++) {
      if (i === 0) continue;
      const geo = new THREE.PlaneGeometry(0.4, 0.8);
      const strip = new THREE.Mesh(geo, mat);
      const offset = normal.clone().multiplyScalar(i * 0.5);
      strip.position.copy(pos).add(offset);
      strip.position.y = 0.02;
      strip.lookAt(pos.x + normal.x, 0, pos.z + normal.z);
      strip.rotateX(Math.PI / 2);
      this.group.add(strip);
    }
  }
}

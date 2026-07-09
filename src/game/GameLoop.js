import * as THREE from 'three';
import { createScene } from '../render/Scene.js';
import { Track, TRACK_HALF_WIDTH } from './Track.js';
import { RaceManager } from './race/RaceManager.js';
import { PlayerCar } from './car/PlayerCar.js';
import { AICar } from './car/AICar.js';
import { TrackMesh } from '../render/TrackMesh.js';
import { CarAppearance } from '../render/CarAppearance.js';
import { HUD } from '../render/HUD.js';
import { Fireworks } from '../render/Fireworks.js';
import { Trees } from '../render/Trees.js';

export class GameLoop {
  constructor(container, totalLaps = 5) {
    const { scene, camera, renderer } = createScene(container);
    this.scene = scene;
    this.camera = camera;
    this.renderer = renderer;

    this.track = new Track();
    this.trackMesh = new TrackMesh(scene, this.track);
    this.trees = new Trees(scene, this.track);

    this.playerCar = new PlayerCar();
    const startPt = this.track.getTrackPoint(0);
    const startAngle = Math.atan2(startPt.tangent.z, startPt.tangent.x);
    const playerPos = this.track.getPositionAlongTrack(0, 1.5);
    this.playerCar.setPosition(playerPos.x, 0, playerPos.z, startAngle);
    CarAppearance.create(this.playerCar, 0);

    this.aiCars = [];
    for (let i = 0; i < 4; i++) {
      const ai = new AICar(this.track, i);
      const lateralOffset = (i - 1) * 1.2;
      const pos = this.track.getPositionAlongTrack(0, lateralOffset);
      const distBehind = -(i + 1) * 2.5;
      const behindPt = this.track.getTrackPoint(0.01);
      ai.setPosition(pos.x + behindPt.tangent.x * distBehind, 0, pos.z + behindPt.tangent.z * distBehind, startAngle);
      CarAppearance.create(ai, i + 1);
      this.aiCars.push(ai);
    }

    this.cars = [this.playerCar, ...this.aiCars];
    for (const car of this.cars) {
      this.scene.add(car.mesh);
    }

    this.raceManager = new RaceManager(this.track, this.cars, totalLaps);
    this.hud = new HUD();
    this.fireworks = new Fireworks(scene);

    this.lastTime = performance.now();
    this.running = true;
    this.raceStarted = false;
    this.fireworksStarted = false;

    this._lastConstrained = new Array(this.cars.length).fill(false);

    document.getElementById('hud').classList.remove('hidden');
    this._startCountdown();
  }

  _startCountdown() {
    this.hud.showCountdown('3');
    setTimeout(() => this.hud.showCountdown('2'), 1000);
    setTimeout(() => this.hud.showCountdown('1'), 2000);
    setTimeout(() => {
      this.hud.showCountdown('GO!');
      this.raceManager.start();
      this.raceStarted = true;
    }, 3000);
  }

  start() {
    this._loop();
  }

  _loop() {
    if (!this.running) return;

    const now = performance.now();
    const dt = Math.min((now - this.lastTime) / 1000, 0.05);
    this.lastTime = now;

    this._update(dt);
    this.renderer.render(this.scene, this.camera);

    requestAnimationFrame(() => this._loop());
  }

  _update(dt) {
    const raceFinished = this.raceManager.isRaceFinished();

    if (!raceFinished) {
      for (let i = 0; i < this.cars.length; i++) {
        const car = this.cars[i];
        car.update(dt);
        const constrained = this.track.constrainToTrack(car, TRACK_HALF_WIDTH, this._lastConstrained[i]);
        this._lastConstrained[i] = constrained;
      }

      for (let i = 1; i < this.cars.length; i++) {
        const ai = this.cars[i];
        const dist = this.playerCar.position.distanceTo(ai.position);
        if (dist < 2.5) {
          this.playerCar.applyCollision(0.89);
          break;
        }
      }
    }

    if (this.raceStarted) {
      this.raceManager.update(dt);
    }

    if (this.raceManager.isRaceFinished()) {
      if (!this.fireworksStarted) {
        this.fireworks.start();
        this.fireworksStarted = true;
      }
      this.fireworks.update(dt);
    }

    this.playerCar.updateCamera(this.camera, dt);
    this.hud.update(this.raceManager);
  }

  stop() {
    this.running = false;
    this.playerCar.destroy();
  }
}

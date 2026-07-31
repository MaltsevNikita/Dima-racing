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
import { LearnPopup } from '../render/LearnPopup.js';
import { animatePoliceLights } from '../render/CarAppearance.js';
import { NameLabels } from '../render/NameLabels.js';
import { EngineSound } from '../render/EngineSound.js';

export class GameLoop {
  constructor(container, totalLaps = 5, options = {}) {
    const playerName = options.playerName || 'Dima';
    this.learnDelay = options.learnDelay || 15;
    const { scene, camera, renderer } = createScene(container);
    this.scene = scene;
    this.camera = camera;
    this.renderer = renderer;

    this.track = new Track();
    this.trackMesh = new TrackMesh(scene, this.track);
    this.trees = new Trees(scene, this.track);

    this.playerCar = new PlayerCar();
    this._bindTouchControls();
    const startPt = this.track.getTrackPoint(-0.02);
    const startAngle = Math.atan2(startPt.tangent.z, startPt.tangent.x);
    const playerPos = this.track.getPositionAlongTrack(-0.025, 0);
    this.playerCar.setPosition(playerPos.x, 0, playerPos.z, startAngle);
    CarAppearance.create(this.playerCar, 0);

    this.aiCars = [];
    const grid = [
      { t: -0.025, lat: -1.8 },
      { t: -0.025, lat:  1.8 },
      { t: -0.015, lat: -1.2 },
      { t: -0.015, lat:  1.2 },
    ];
    for (let i = 0; i < 4; i++) {
      const ai = new AICar(this.track, i);
      const { t, lat } = grid[i];
      const pos = this.track.getPositionAlongTrack(t, lat);
      ai.setPosition(pos.x, 0, pos.z, startAngle);
      CarAppearance.create(ai, i + 1);
      this.aiCars.push(ai);
    }

    this.cars = [this.playerCar, ...this.aiCars];
    for (const car of this.cars) {
      this.scene.add(car.mesh);
    }

    this.raceManager = new RaceManager(this.track, this.cars, totalLaps, playerName);
    this.hud = new HUD(playerName);
    this.fireworks = new Fireworks(scene);
    this.learnPopup = new LearnPopup(() => this._resumeFromLearn());
    this.nameLabels = new NameLabels(camera, renderer);
    this.engineSound = new EngineSound();

    this.nameLabels.add(this.playerCar, playerName);
    for (const ai of this.aiCars) {
      this.nameLabels.add(ai, ai.name);
    }

    this.lastTime = performance.now();
    this.running = true;
    this.raceStarted = false;
    this.fireworksStarted = false;
    this.learningPaused = false;
    this._learnTimer = 0;

    this._lastConstrained = new Array(this.cars.length).fill(false);

    document.getElementById('hud').classList.remove('hidden');
    this._bindKeyboard();
    this._startCountdown();
  }

  _bindKeyboard() {
    document.addEventListener('keydown', (e) => {
      if (e.key === 'm' || e.key === 'М') { // Latin and Cyrillic M
        const muted = this.engineSound.toggleMute();
        this.hud.setMuted(muted);
      }
    });
  }

  _bindTouchControls() {
    const touchEl = document.getElementById('touch-controls');
    const hintEl = document.getElementById('controls-hint');
    const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    if (isTouchDevice) {
      touchEl.classList.add('active');
      hintEl.textContent = 'касайтесь экрана';
    } else {
      hintEl.textContent = '↑↓← → — управление';
    }

    const btnMap = {
      'btn-left': 'left',
      'btn-right': 'right',
      'btn-gas': 'up',
      'btn-brake': 'down',
    };

    const onStart = (key, e) => {
      e.preventDefault();
      this.playerCar.setTouch(key, true);
      const btn = e.currentTarget;
      btn.classList.add('pressed');
    };
    const onEnd = (key, e) => {
      e.preventDefault();
      this.playerCar.setTouch(key, false);
      const btn = e.currentTarget;
      btn.classList.remove('pressed');
    };

    for (const [id, key] of Object.entries(btnMap)) {
      const btn = document.getElementById(id);
      btn.addEventListener('touchstart', onStart.bind(null, key), { passive: false });
      btn.addEventListener('touchend', onEnd.bind(null, key), { passive: false });
      btn.addEventListener('touchcancel', onEnd.bind(null, key), { passive: false });
      btn.addEventListener('mousedown', onStart.bind(null, key));
      btn.addEventListener('mouseup', onEnd.bind(null, key));
      btn.addEventListener('mouseleave', onEnd.bind(null, key));
    }
  }

  _startCountdown() {
    this.hud.showCountdown('3');
    setTimeout(() => this.hud.showCountdown('2'), 1000);
    setTimeout(() => this.hud.showCountdown('1'), 2000);
    setTimeout(() => {
      this.hud.showCountdown('GO!');
      this.raceManager.start();
      this.raceStarted = true;
      this.engineSound.start();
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

  _resumeFromLearn() {
    this.learningPaused = false;
    this._learnTimer = 0;
    const hintEl = document.getElementById('controls-hint');
    const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    hintEl.textContent = isTouchDevice ? 'касайтесь экрана' : '↑↓← → — управление';
    this.hud.update(this.raceManager);
    this.engineSound.unmute();
  }

  _update(dt) {
    const raceFinished = this.raceManager.isRaceFinished();

    if (this.raceStarted && !raceFinished && !this.learningPaused) {
      this._learnTimer += dt;
      if (this._learnTimer >= this.learnDelay) {
        this.learningPaused = true;
        this.learnPopup.show();
        this.engineSound.mute();
      }
    }

    if (this.raceStarted && !raceFinished && !this.learningPaused) {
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

      this.raceManager.update(dt);
      animatePoliceLights(this.playerCar, performance.now());
    }

    if (this.raceManager.isRaceFinished()) {
      if (!this.fireworksStarted) {
        this.fireworks.start();
        this.fireworksStarted = true;
      }
      this.fireworks.update(dt);
    }

    this.playerCar.updateCamera(this.camera, dt);
    this.nameLabels.update();
    this.hud.update(this.raceManager);
    if (this.raceStarted && !this.learningPaused) {
      this.engineSound.update(this.playerCar.velocity, this.playerCar.maxSpeed);
    }
  }

  stop() {
    this.running = false;
    this.playerCar.destroy();
    this.nameLabels.destroy();
    this.engineSound.stop();
  }
}

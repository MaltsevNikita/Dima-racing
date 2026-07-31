import { StartFinish } from './StartFinish.js';

export class RaceManager {
  constructor(track, cars, totalLaps = 5, playerName = 'Dima') {
    this.track = track;
    this.cars = cars;
    this.startFinish = new StartFinish(track);
    this.totalLaps = totalLaps;
    this.playerName = playerName;
    this.raceState = 'ready';
    this.elapsed = 0;
    this.finishOrder = [];
    this.positions = [];
    this.winner = null;

    for (const car of cars) {
      const progress = this.track.getClosestProgress(car.position);
      this.startFinish.registerCar(car.id, progress);
    }
  }

  start() {
    this.raceState = 'racing';
    this.elapsed = 0;
    this.finishOrder = [];
    this.winner = null;
  }

  update(dt) {
    if (this.raceState !== 'racing') return;

    this.elapsed += dt;

    for (const car of this.cars) {
      const progress = this.track.getClosestProgress(car.position);
      const laps = this.startFinish.update(car.id, car.position, progress);

      if (laps >= this.totalLaps && !car.finished) {
        car.finished = true;
        this.finishOrder.push(car);
        if (this.finishOrder.length === 1) {
          this.winner = car;
          this.raceState = 'finished';
        }
      }
    }

    this._updatePositions();
  }

  getWinnerName() {
    if (!this.winner) return '';
    return this.winner.isPlayer ? this.playerName : (this.winner.name || this.winner.id);
  }

  _updatePositions() {
    const entries = this.cars.map(car => {
      const laps = this.startFinish.getLaps(car.id);
      const progress = this.track.getClosestProgress(car.position);
      return { car, laps, progress };
    });

    entries.sort((a, b) => {
      if (a.laps !== b.laps) return b.laps - a.laps;
      return b.progress - a.progress;
    });

    this.positions = entries;
  }

  getPlayerPosition() {
    for (let i = 0; i < this.positions.length; i++) {
      if (this.positions[i].car.isPlayer) return i + 1;
    }
    return 0;
  }

  getPlayerLaps() {
    for (const car of this.cars) {
      if (car.isPlayer) return this.startFinish.getLaps(car.id);
    }
    return 0;
  }

  getFormattedTime() {
    const totalSec = this.elapsed;
    const min = Math.floor(totalSec / 60);
    const sec = Math.floor(totalSec % 60);
    const tenth = Math.floor((totalSec % 1) * 10);
    return `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}.${tenth}`;
  }

  isRaceFinished() {
    return this.raceState === 'finished';
  }

  isRacing() {
    return this.raceState === 'racing';
  }
}

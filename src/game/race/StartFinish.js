export class StartFinish {
  constructor(track) {
    this.track = track;
    this.t0 = 0;
    this.prevT = new Map();
    this.laps = new Map();
    this.crossed = new Map();
    this._getLine();
  }

  _getLine() {
    const pt = this.track.getTrackPoint(0);
    this.linePos = pt.pos.clone();
    this.lineNormal = pt.normal.clone();
    this.lineTangent = pt.tangent.clone();
  }

  registerCar(carId, initialProgress = 0) {
    this.prevT.set(carId, initialProgress);
    this.laps.set(carId, 0);
    this.crossed.set(carId, false);
  }

  update(carId, worldPos, progress) {
    const prev = this.prevT.get(carId);
    if (prev === undefined) return 0;

    if (this._checkCrossing(prev, progress)) {
      if (progress < 0.5 && prev > 0.5) {
        const laps = this.laps.get(carId) + 1;
        this.laps.set(carId, laps);
        this.crossed.set(carId, true);
      }
    }

    this.prevT.set(carId, progress);
    return this.laps.get(carId);
  }

  _checkCrossing(prev, current) {
    return (prev > 0.8 && current < 0.2) || (prev < 0.2 && current > 0.8);
  }

  getLaps(carId) {
    return this.laps.get(carId) || 0;
  }

  reset() {
    this.prevT.clear();
    this.laps.clear();
    this.crossed.clear();
  }
}

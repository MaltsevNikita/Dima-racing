export class HUD {
  constructor(playerName = 'Dima') {
    this.playerName = playerName;
    this.timerEl = document.getElementById('timer');
    this.lapCounterEl = document.getElementById('lap-counter');
    this.positionsEl = document.getElementById('positions');
    this.messageEl = document.getElementById('race-message');
    this.muteIndicatorEl = document.getElementById('mute-indicator');
    this.messageTimeout = null;
  }

  setMuted(muted) {
    this.muteIndicatorEl.textContent = muted ? '🔇' : '🔊';
  }

  update(raceManager) {
    if (!raceManager) return;

    this.timerEl.textContent = raceManager.getFormattedTime();

    const total = raceManager.totalLaps;
    const laps = raceManager.getPlayerLaps();
    this.lapCounterEl.textContent = `Lap ${Math.min(laps, total)}/${total}`;

    this._updatePositions(raceManager);
    this._checkMessages(raceManager);
  }

  _updatePositions(raceManager) {
    const entries = raceManager.positions;
    let html = '';

    for (let i = 0; i < entries.length; i++) {
      const entry = entries[i];
      const car = entry.car;
      const name = car.isPlayer ? this.playerName : car.name || car.id;
      const laps = entry.laps;
      const cls = `pos-${i + 1}`;
      const total = raceManager.totalLaps;
      const lapsText = laps >= total ? 'FIN' : `${laps}/${total}`;

      html += `<div class="pos-entry ${cls}">
        <span class="pos-number">${i + 1}</span>
        <span class="pos-name">${name}</span>
        <span class="pos-laps">${lapsText}</span>
      </div>`;
    }

    this.positionsEl.innerHTML = html;
  }

  _checkMessages(raceManager) {
    if (raceManager.isRaceFinished()) {
      const name = raceManager.getWinnerName();
      this.messageEl.innerHTML = `🏆 ${name} WINS! 🏆`;
      this.messageEl.classList.add('show');
      this.messageEl.style.fontSize = '56px';
    } else if (raceManager.isRacing()) {
      this._hideMessage();
    }
  }

  _showMessage(text) {
    this.messageEl.innerHTML = text;
    this.messageEl.classList.add('show');
  }

  _hideMessage() {
    this.messageEl.classList.remove('show');
  }

  showCountdown(text) {
    this._showMessage(text);
    setTimeout(() => this._hideMessage(), 1000);
  }
}

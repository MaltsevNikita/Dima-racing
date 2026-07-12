export class LearnPopup {
  constructor(onCorrect) {
    this.el = document.getElementById('learn-popup');
    this.questionEl = document.getElementById('learn-question');
    this.displayEl = document.getElementById('learn-display');
    this.feedbackEl = document.getElementById('learn-feedback');
    this._answer = 0;
    this._onCorrect = onCorrect;
    this._active = false;
    this._input = '';

    document.querySelectorAll('.learn-num[data-num]').forEach(btn => {
      btn.addEventListener('click', () => this._append(btn.dataset.num));
      btn.addEventListener('touchstart', (e) => { e.preventDefault(); this._append(btn.dataset.num); }, { passive: false });
    });
    document.getElementById('learn-bksp').addEventListener('click', () => this._backspace());
    document.getElementById('learn-bksp').addEventListener('touchstart', (e) => { e.preventDefault(); this._backspace(); }, { passive: false });
    document.getElementById('learn-ok').addEventListener('click', () => this._check());
    document.getElementById('learn-ok').addEventListener('touchstart', (e) => { e.preventDefault(); this._check(); }, { passive: false });
  }

  _generate() {
    const a = 1 + Math.floor(Math.random() * 10);
    const b = 1 + Math.floor(Math.random() * 10);
    if (Math.random() < 0.5) {
      this._answer = a + b;
      this.questionEl.textContent = `${a} + ${b} = ?`;
    } else {
      const max = Math.max(a, b);
      const min = Math.min(a, b);
      this._answer = max - min;
      this.questionEl.textContent = `${max} - ${min} = ?`;
    }
  }

  _updateDisplay() {
    this.displayEl.textContent = this._input || '?';
  }

  _append(digit) {
    if (this._input.length < 3) {
      this._input += digit;
      this._updateDisplay();
    }
  }

  _backspace() {
    this._input = this._input.slice(0, -1);
    this._updateDisplay();
  }

  show() {
    this._generate();
    this._input = '';
    this._updateDisplay();
    this.feedbackEl.textContent = '';
    this.feedbackEl.className = 'learn-feedback';
    this.el.classList.remove('hidden');
    this._active = true;
  }

  hide() {
    this.el.classList.add('hidden');
    this._active = false;
  }

  _check() {
    const val = parseInt(this._input, 10);
    if (isNaN(val)) return;

    if (val === this._answer) {
      this.feedbackEl.textContent = 'Правильно! Молодец!';
      this.feedbackEl.className = 'learn-feedback learn-correct';
      setTimeout(() => {
        this.hide();
        if (this._onCorrect) this._onCorrect();
      }, 800);
    } else {
      this.feedbackEl.textContent = 'Неправильно, попробуй ещё!';
      this.feedbackEl.className = 'learn-feedback learn-wrong';
      this._input = '';
      this._updateDisplay();
    }
  }

  isActive() {
    return this._active;
  }
}

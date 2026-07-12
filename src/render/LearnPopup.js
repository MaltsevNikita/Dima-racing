export class LearnPopup {
  constructor(onCorrect) {
    this.el = document.getElementById('learn-popup');
    this.questionEl = document.getElementById('learn-question');
    this.inputEl = document.getElementById('learn-answer');
    this.submitEl = document.getElementById('learn-submit');
    this.feedbackEl = document.getElementById('learn-feedback');
    this._answer = 0;
    this._onCorrect = onCorrect;
    this._active = false;

    this.submitEl.addEventListener('click', () => this._check());
    this.inputEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') this._check();
    });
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

  show() {
    this._generate();
    this.inputEl.value = '';
    this.feedbackEl.textContent = '';
    this.feedbackEl.className = 'learn-feedback';
    this.el.classList.remove('hidden');
    this.inputEl.focus();
    this._active = true;
  }

  hide() {
    this.el.classList.add('hidden');
    this._active = false;
  }

  _check() {
    const val = parseInt(this.inputEl.value, 10);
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
      this.inputEl.value = '';
      this.inputEl.focus();
    }
  }

  isActive() {
    return this._active;
  }
}

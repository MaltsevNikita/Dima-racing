import { GameLoop } from './game/GameLoop.js';

const overlay = document.getElementById('lap-selector');
const buttons = overlay.querySelectorAll('button[data-laps]');

const settingsPopup = document.getElementById('settings-popup');
const settingsBtn = document.getElementById('settings-btn');
const settingsSave = document.getElementById('settings-save');
const nameInput = document.getElementById('settings-name');
const delayInput = document.getElementById('settings-delay');

let playerName = 'Dima';
let learnDelay = 15;

settingsBtn.addEventListener('click', () => {
  nameInput.value = playerName;
  delayInput.value = learnDelay;
  settingsPopup.classList.remove('hidden');
});

settingsSave.addEventListener('click', () => {
  playerName = nameInput.value.trim() || 'Dima';
  learnDelay = Math.max(1, Math.min(60, parseInt(delayInput.value, 10) || 15));
  settingsPopup.classList.add('hidden');
});

for (const btn of buttons) {
  btn.addEventListener('click', () => {
    const laps = parseInt(btn.dataset.laps, 10);
    overlay.classList.add('hidden');
    settingsPopup.classList.add('hidden');
    const game = new GameLoop(document.body, laps, { playerName, learnDelay });
    game.start();
  });
}

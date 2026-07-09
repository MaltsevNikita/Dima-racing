import { GameLoop } from './game/GameLoop.js';

const overlay = document.getElementById('lap-selector');
const buttons = overlay.querySelectorAll('button');

for (const btn of buttons) {
  btn.addEventListener('click', () => {
    const laps = parseInt(btn.dataset.laps, 10);
    overlay.classList.add('hidden');
    const game = new GameLoop(document.body, laps);
    game.start();
  });
}

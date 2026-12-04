// MUSTAFATA: Chrome & Claw — UI Controller & Input Wiring

import { audio } from './audio.js';
import { BeatEmUpEngine } from './engine.js';

const canvas = document.getElementById('gameCanvas');
const crtOverlay = document.getElementById('crtOverlay');
const btnCrt = document.getElementById('btnCrt');
const btnSound = document.getElementById('btnSound');
const btnPause = document.getElementById('btnPause');

const screens = {
  title: document.getElementById('screenTitle'),
  select: document.getElementById('screenSelect'),
  pause: document.getElementById('screenPause'),
  gameover: document.getElementById('screenGameOver'),
  victory: document.getElementById('screenVictory'),
};

const heroCards = Array.from(document.querySelectorAll('.hero-card'));
const heroOrder = ['tariq', 'vega', 'knox'];
let selectedHeroIdx = 0;
let activeScreen = 'title';
let continueCountdownTimer = null;
let continueSeconds = 9;

function showScreen(name) {
  activeScreen = name;
  Object.entries(screens).forEach(([k, el]) => {
    el.classList.toggle('active', k === name);
  });
}

function updateHeroSelection(idx) {
  selectedHeroIdx = (idx + heroOrder.length) % heroOrder.length;
  heroCards.forEach((card, i) => {
    card.classList.toggle('selected', i === selectedHeroIdx);
  });
  audio.play('select');
}

function stopContinueTimer() {
  if (continueCountdownTimer) {
    clearInterval(continueCountdownTimer);
    continueCountdownTimer = null;
  }
}

const engine = new BeatEmUpEngine(canvas, {
  onGameOver(score, credits) {
    document.getElementById('gameOverScore').textContent = `SCORE: ${String(score).padStart(6, '0')}`;
    document.getElementById('creditsLeft').textContent = String(credits);
    const btnContinue = document.getElementById('btnContinue');
    const countEl = document.getElementById('continueCount');
    const titleEl = document.getElementById('gameOverTitle');

    stopContinueTimer();

    if (credits > 0) {
      btnContinue.style.display = 'inline-block';
      titleEl.textContent = 'CONTINUE?';
      continueSeconds = 9;
      countEl.textContent = String(continueSeconds);
      countEl.style.display = 'block';
      continueCountdownTimer = setInterval(() => {
        continueSeconds--;
        countEl.textContent = String(Math.max(0, continueSeconds));
        if (continueSeconds <= 0) {
          stopContinueTimer();
          titleEl.textContent = 'GAME OVER';
          btnContinue.style.display = 'none';
          countEl.style.display = 'none';
        }
      }, 1000);
    } else {
      btnContinue.style.display = 'none';
      countEl.style.display = 'none';
      titleEl.textContent = 'GAME OVER';
    }
    showScreen('gameover');
  },
  onVictory(score) {
    document.getElementById('victoryScore').textContent = `FINAL SCORE: ${String(score).padStart(6, '0')}`;
    showScreen('victory');
  },
});

// Preload all generated arcade artwork
const assetsReady = engine.preloadAssets();

// Header controls
btnCrt.addEventListener('click', () => {
  const on = crtOverlay.classList.toggle('hidden');
  btnCrt.classList.toggle('active', !on);
  btnCrt.textContent = on ? 'CRT: OFF' : 'CRT: ON';
});

btnSound.addEventListener('click', () => {
  const next = !audio.enabled;
  audio.setEnabled(next);
  btnSound.classList.toggle('active', next);
  btnSound.textContent = next ? 'SFX/BGM: ON' : 'SFX/BGM: OFF';
});

btnPause.addEventListener('click', togglePause);

function togglePause() {
  if (activeScreen === 'playing') {
    engine.setPaused(true);
    showScreen('pause');
  } else if (activeScreen === 'pause') {
    showScreen('playing');
    engine.setPaused(false);
  }
}

// Title -> Character Select
document.getElementById('btnStartGame').addEventListener('click', () => {
  audio.init();
  audio.play('coin');
  showScreen('select');
});

// Character Select interactions
heroCards.forEach((card, i) => {
  card.addEventListener('click', () => updateHeroSelection(i));
  card.addEventListener('dblclick', startSelectedHero);
});

document.getElementById('btnBackTitle').addEventListener('click', () => {
  audio.play('select');
  showScreen('title');
});

document.getElementById('btnConfirmHero').addEventListener('click', startSelectedHero);

let startingGame = false;
async function startSelectedHero() {
  if (startingGame || activeScreen !== 'select') return;
  startingGame = true;
  audio.init();
  audio.play('coin');
  // Wait for sprites so fighters are never invisible on slow connections.
  await assetsReady;
  startingGame = false;
  if (activeScreen !== 'select') return;
  showScreen('playing');
  engine.startNewGame(heroOrder[selectedHeroIdx]);
}

// Pause modal
document.getElementById('btnResume').addEventListener('click', () => {
  showScreen('playing');
  engine.setPaused(false);
});

document.getElementById('btnRestartStage').addEventListener('click', () => {
  showScreen('playing');
  engine.loadStage(engine.stageIndex, true);
  audio.clearBgm();
  audio.suspendedTrack = engine.stage.bgm;
  engine.setPaused(false);
});

document.getElementById('btnQuitTitle').addEventListener('click', () => {
  engine.stop();
  showScreen('title');
});

// Continue / Game Over modal
document.getElementById('btnContinue').addEventListener('click', () => {
  stopContinueTimer();
  if (engine.useContinue()) {
    showScreen('playing');
  }
});

document.getElementById('btnGameOverTitle').addEventListener('click', () => {
  stopContinueTimer();
  engine.stop();
  showScreen('title');
});

// Victory modal
document.getElementById('btnPlayAgain').addEventListener('click', () => {
  audio.play('coin');
  showScreen('select');
});

document.getElementById('btnVictoryTitle').addEventListener('click', () => {
  engine.stop();
  showScreen('title');
});

// Keyboard events
const GAME_KEYS = new Set([
  'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight',
  'KeyW', 'KeyA', 'KeyS', 'KeyD',
  'KeyJ', 'KeyK', 'KeyL', 'KeyU', 'KeyI', 'KeyE',
  'KeyZ', 'KeyX', 'KeyC', 'KeyV', 'Space',
  'ShiftLeft', 'ShiftRight',
]);

window.addEventListener('keydown', (e) => {
  if (GAME_KEYS.has(e.code)) {
    e.preventDefault();
  }

  // Ignore OS key auto-repeat outside gameplay so held keys can't skip menus.
  if (e.repeat && activeScreen !== 'playing') return;

  if (e.code === 'KeyP' || e.code === 'Escape') {
    if (activeScreen === 'playing' || activeScreen === 'pause') {
      togglePause();
      return;
    }
  }

  if (activeScreen === 'title') {
    if (e.code === 'Enter' || e.code === 'Space') {
      audio.init();
      audio.play('coin');
      showScreen('select');
    }
    return;
  }

  if (activeScreen === 'select') {
    if (e.code === 'ArrowRight' || e.code === 'KeyD') updateHeroSelection(selectedHeroIdx + 1);
    else if (e.code === 'ArrowLeft' || e.code === 'KeyA') updateHeroSelection(selectedHeroIdx - 1);
    else if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyJ' || e.code === 'KeyZ') {
      startSelectedHero();
    }
    return;
  }

  if (activeScreen === 'playing') {
    engine.onKeyDown(e.code);
  }
});

window.addEventListener('keyup', (e) => {
  engine.onKeyUp(e.code);
});

// Prevent stuck keys when the tab/window loses focus.
window.addEventListener('blur', () => engine.releaseAllKeys());
document.addEventListener('visibilitychange', () => {
  if (document.hidden && activeScreen === 'playing') togglePause();
});

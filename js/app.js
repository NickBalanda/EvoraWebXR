// Templo Romano de Évora — WebAR com <model-viewer>
// Android: WebXR (mensagem própria para procurar superfície) / iPhone: AR Quick Look / PC: visualizador 3D.

const viewer = document.getElementById('viewer');
const intro = document.getElementById('intro');
const introAR = document.getElementById('intro-ar');
const introDesktop = document.getElementById('intro-desktop');
const introChecking = document.getElementById('intro-checking');
const startARButton = document.getElementById('start-ar');
const arButton = document.getElementById('ar-button');
const controls = document.getElementById('controls');
const scaleLabel = document.getElementById('scale-label');
const arHint = document.getElementById('ar-hint');
const progress = viewer.querySelector('.progress');
const progressBar = viewer.querySelector('.progress__bar');

const ROTATE_STEP = 15;      // graus por clique
const SCALE_STEP = 1.25;     // multiplicador por clique
const SCALE_MIN = 0.5;
const SCALE_MAX = 5;

let yaw = 0;
let scale = 1;
let canAR = false;

// ---------- Deteção de AR ----------
async function detectAR() {
  await customElements.whenDefined('model-viewer');
  // canActivateAR é calculado de forma assíncrona (verificação WebXR); damos-lhe algum tempo.
  for (let i = 0; i < 20 && !viewer.canActivateAR; i++) {
    await new Promise((r) => setTimeout(r, 100));
  }
  return viewer.canActivateAR;
}

function showIntroFor(arCapable) {
  canAR = arCapable;
  introChecking.hidden = true;
  introAR.hidden = !arCapable;
  introDesktop.hidden = arCapable;
  if (!arCapable) renderQR();
}

function renderQR() {
  const url = location.href.split('#')[0];
  document.getElementById('page-url').textContent = url;
  const box = document.getElementById('qr');
  if (typeof window.qrcode !== 'function') {
    box.hidden = true; // biblioteca não carregou (offline): fica só o URL
    return;
  }
  const qr = window.qrcode(0, 'M');
  qr.addData(url);
  qr.make();
  box.innerHTML = qr.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
}

function closeIntro() {
  intro.classList.add('is-hidden');
  intro.addEventListener('transitionend', () => { intro.hidden = true; }, { once: true });
  controls.hidden = false;
  arButton.hidden = !canAR;
}

// ---------- Botões do ecrã inicial ----------
startARButton.addEventListener('click', async () => {
  closeIntro();
  try {
    await viewer.activateAR();
  } catch (err) {
    console.error(err);
    showHint('Não foi possível iniciar a realidade aumentada. Pode explorar o templo em 3D.', 5000);
  }
});

document.querySelectorAll('[data-action="explore-3d"]').forEach((b) =>
  b.addEventListener('click', closeIntro)
);

// ---------- Controlos 3D (rodar / escalar) ----------
function applyTransform() {
  viewer.orientation = `0deg 0deg ${yaw}deg`;
  viewer.scale = `${scale} ${scale} ${scale}`;
  scaleLabel.textContent = `×${scale.toFixed(1)}`;
}

controls.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-action]');
  if (!btn) return;
  switch (btn.dataset.action) {
    case 'rotate-left':  yaw = (yaw - ROTATE_STEP) % 360; break;
    case 'rotate-right': yaw = (yaw + ROTATE_STEP) % 360; break;
    case 'scale-up':     scale = Math.min(SCALE_MAX, +(scale * SCALE_STEP).toFixed(2)); break;
    case 'scale-down':   scale = Math.max(SCALE_MIN, +(scale / SCALE_STEP).toFixed(2)); break;
    case 'reset':
      yaw = 0; scale = 1;
      viewer.cameraOrbit = '30deg 72deg auto';
      viewer.fieldOfView = 'auto';
      break;
  }
  applyTransform();
});

// Atalhos de teclado no PC: ← → rodar, + − escala
window.addEventListener('keydown', (e) => {
  if (!intro.hidden) return;
  const map = { ArrowLeft: 'rotate-left', ArrowRight: 'rotate-right', '+': 'scale-up', '=': 'scale-up', '-': 'scale-down' };
  const action = map[e.key];
  if (action) controls.querySelector(`[data-action="${action}"]`).click();
});

// ---------- Mensagens durante a AR ----------
let hintTimer;
function showHint(html, ms = 0) {
  clearTimeout(hintTimer);
  arHint.innerHTML = html;
  arHint.classList.remove('is-fading');
  arHint.hidden = false;
  if (ms) {
    hintTimer = setTimeout(() => {
      arHint.classList.add('is-fading');
      setTimeout(() => { arHint.hidden = true; }, 400);
    }, ms);
  }
}
function hideHint() {
  clearTimeout(hintTimer);
  arHint.hidden = true;
}

viewer.addEventListener('ar-status', (e) => {
  switch (e.detail.status) {
    case 'session-started':
      hideHint(); // o slot "ar-prompt" mostra a mensagem de procurar superfície
      break;
    case 'object-placed':
      showHint('Templo colocado! <strong>Torça com dois dedos</strong> para rodar e <strong>afaste os dedos</strong> para aumentar. Arraste com um dedo para mover.', 6000);
      break;
    case 'failed':
      showHint('A realidade aumentada não está disponível neste dispositivo. Pode explorar o templo em 3D.', 6000);
      break;
    case 'not-presenting':
      hideHint();
      break;
  }
});

viewer.addEventListener('ar-tracking', (e) => {
  if (e.detail.status === 'not-tracking') {
    showHint('Superfície perdida — aponte de novo para o chão ou uma mesa e mova o telemóvel devagar.');
  } else {
    hideHint();
  }
});

// ---------- Progresso de carregamento ----------
viewer.addEventListener('progress', (e) => {
  const p = e.detail.totalProgress;
  progressBar.style.width = `${Math.round(p * 100)}%`;
  progress.classList.toggle('is-done', p >= 1);
});

viewer.addEventListener('error', (e) => {
  console.error('Erro ao carregar o modelo', e.detail);
});

// ---------- Arranque ----------
detectAR().then(showIntroFor);

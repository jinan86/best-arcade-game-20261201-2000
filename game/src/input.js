// NOVA HARVEST — keyboard and mouse input. The game reads one small
// snapshot per frame: which way the pilot steers, where the mouse is,
// and which buttons were just pressed. Nothing here knows about the
// game state; main.js decides what a press means.

export function createInput(canvas) {
  const keys = new Set();
  const state = {
    left: false,
    right: false,
    mouseX: null, // canvas pixels, or null while the mouse never moved
    mouseDown: false,
    clicked: false, // consumed by main.js once per frame
    confirmPressed: false, // Enter / Space / R, consumed once per frame
  };

  const STEER_LEFT = new Set(['ArrowLeft', 'KeyA']);
  const STEER_RIGHT = new Set(['ArrowRight', 'KeyD']);
  const CONFIRM = new Set(['Enter', 'Space', 'KeyR']);

  function pressKey(code) {
    if (STEER_LEFT.has(code)) state.left = true;
    if (STEER_RIGHT.has(code)) state.right = true;
    if (CONFIRM.has(code)) state.confirmPressed = true;
  }

  function releaseKey(code) {
    if (STEER_LEFT.has(code)) state.left = false;
    if (STEER_RIGHT.has(code)) state.right = false;
  }

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    keys.add(event.code);
    pressKey(event.code);
    if (STEER_LEFT.has(event.code) || STEER_RIGHT.has(event.code) || CONFIRM.has(event.code)) {
      event.preventDefault();
    }
  });
  window.addEventListener('keyup', (event) => {
    keys.delete(event.code);
    releaseKey(event.code);
  });
  window.addEventListener('blur', () => {
    keys.clear();
    state.left = false;
    state.right = false;
  });

  canvas.addEventListener('pointermove', (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * canvas.width;
    state.mouseX = Math.max(0, Math.min(canvas.width, x));
  });
  canvas.addEventListener('pointerdown', (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * canvas.width;
    state.mouseX = Math.max(0, Math.min(canvas.width, x));
    state.mouseDown = true;
    state.clicked = true;
    event.preventDefault();
  });
  window.addEventListener('pointerup', () => {
    state.mouseDown = false;
  });

  return {
    state,
    consumeClick() {
      const was = state.clicked;
      state.clicked = false;
      return was;
    },
    consumeConfirm() {
      const was = state.confirmPressed;
      state.confirmPressed = false;
      return was;
    },
  };
}

const KEYS = {
  ArrowUp: 'up', KeyW: 'up',
  ArrowDown: 'down', KeyS: 'down',
  ArrowLeft: 'left', KeyA: 'left',
  ArrowRight: 'right', KeyD: 'right',
  Space: 'hide',
  ShiftLeft: 'dash', ShiftRight: 'dash',
  KeyF: 'lure', KeyE: 'lure',
  KeyG: 'frenzy',
  KeyX: 'soar', KeyC: 'soar',
  KeyV: 'cackle',
  KeyT: 'spin', KeyJ: 'spin',
  KeyN: 'glide',
  KeyK: 'fan', KeyL: 'fan',
  KeyZ: 'volley',
  KeyY: 'feast', KeyI: 'feast',
  KeyU: 'rally', KeyO: 'rally',
  KeyB: 'gust',
  KeyH: 'halo',
  KeyP: 'pause', Escape: 'pause',
  KeyR: 'restart',
  KeyM: 'mute',
  Enter: 'start'
};

const STICKY = new Set(['up', 'down', 'left', 'right', 'hide']);
const BLOCKED = new Set(['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']);

export function makeControls(canvas, locate) {
  const pressed = new Set();
  const heldKeys = new Set();
  const pointer = { x: 0, y: 0, uiX: -1, uiY: -1, down: false, clicked: false };
  let tapQueued = false;

  function tap(action) {
    pressed.add(action);
  }

  function hold(action, on) {
    if (on) {
      heldKeys.add(action);
      pressed.add(action);
    } else {
      heldKeys.delete(action);
    }
  }

  function keyDown(event) {
    const action = KEYS[event.code];
    if (!action) return;
    if (BLOCKED.has(event.code)) event.preventDefault();
    if (!event.repeat) tap(action);
    heldKeys.add(action);
  }

  function keyUp(event) {
    const action = KEYS[event.code];
    if (action) heldKeys.delete(action);
  }

  function pointerDown(event) {
    const spot = locate(event);
    pointer.x = spot.x;
    pointer.y = spot.y;
    pointer.uiX = spot.uiX;
    pointer.uiY = spot.uiY;
    pointer.down = true;
    pointer.clicked = true;
    tapQueued = true;
    if (canvas.setPointerCapture && event.pointerId !== undefined) {
      try {
        canvas.setPointerCapture(event.pointerId);
      } catch {
        pointer.down = false;
      }
    }
    event.preventDefault();
  }

  function pointerMove(event) {
    if (!pointer.down) return;
    const spot = locate(event);
    pointer.x = spot.x;
    pointer.y = spot.y;
    pointer.uiX = spot.uiX;
    pointer.uiY = spot.uiY;
    event.preventDefault();
  }

  function pointerUp(event) {
    pointer.down = false;
    if (event && event.pointerId !== undefined && canvas.releasePointerCapture) {
      try {
        canvas.releasePointerCapture(event.pointerId);
      } catch {
        pointer.down = false;
      }
    }
    if (event) event.preventDefault();
  }

  window.addEventListener('keydown', keyDown, { passive: false });
  window.addEventListener('keyup', keyUp);
  canvas.addEventListener('pointerdown', pointerDown, { passive: false });
  canvas.addEventListener('pointermove', pointerMove, { passive: false });
  window.addEventListener('pointerup', pointerUp, { passive: false });
  window.addEventListener('pointercancel', pointerUp, { passive: false });
  window.addEventListener('blur', () => heldKeys.clear());

  return {
    pointer,
    sticky: STICKY,
    tap,
    hold,
    take(action) {
      if (!pressed.has(action)) return false;
      pressed.delete(action);
      return true;
    },
    takeTap() {
      if (!tapQueued) return false;
      tapQueued = false;
      return true;
    },
    held(action) {
      return heldKeys.has(action);
    },
    queued() {
      return [...pressed];
    },
    flush() {
      pressed.clear();
      tapQueued = false;
      pointer.clicked = false;
    }
  };
}

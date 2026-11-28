const BINDINGS = {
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

const SCROLL_KEYS = new Set(['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']);

export function makeControls(canvas, locate) {
  const latched = new Set();
  const heldKeys = new Set();
  const pointer = { x: 0, y: 0, uiX: -1, uiY: -1, down: false, clicked: false };
  let tapsWaiting = 0;
  let fingerAction = null;

  function press(action) {
    latched.add(action);
  }

  function hold(action, on) {
    if (on) {
      heldKeys.add(action);
      latched.add(action);
    } else {
      heldKeys.delete(action);
    }
  }

  function onKeyDown(event) {
    const action = BINDINGS[event.code];
    if (!action) return;
    if (SCROLL_KEYS.has(event.code)) event.preventDefault();
    if (!event.repeat) press(action);
    heldKeys.add(action);
  }

  function onKeyUp(event) {
    const action = BINDINGS[event.code];
    if (action) heldKeys.delete(action);
  }

  function onPointerDown(event) {
    const spot = locate(event);
    pointer.x = spot.x;
    pointer.y = spot.y;
    pointer.uiX = spot.uiX;
    pointer.uiY = spot.uiY;
    pointer.down = true;
    pointer.clicked = true;
    tapsWaiting += 1;
    if (canvas.setPointerCapture && event.pointerId !== undefined) {
      try {
        canvas.setPointerCapture(event.pointerId);
      } catch {
        pointer.down = false;
      }
    }
    event.preventDefault();
  }

  function onPointerMove(event) {
    if (!pointer.down) return;
    const spot = locate(event);
    pointer.x = spot.x;
    pointer.y = spot.y;
    pointer.uiX = spot.uiX;
    pointer.uiY = spot.uiY;
    event.preventDefault();
  }

  function onPointerUp(event) {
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

  window.addEventListener('keydown', onKeyDown, { passive: false });
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointerDown, { passive: false });
  canvas.addEventListener('pointermove', onPointerMove, { passive: false });
  window.addEventListener('pointerup', onPointerUp, { passive: false });
  window.addEventListener('pointercancel', onPointerUp, { passive: false });
  window.addEventListener('blur', () => heldKeys.clear());

  return {
    pointer,
    press,
    hold,
    setFinger(action) {
      fingerAction = action;
    },
    finger() {
      return fingerAction;
    },
    held(action) {
      return heldKeys.has(action);
    },
    take(action) {
      if (!latched.has(action)) return false;
      latched.delete(action);
      return true;
    },
    takeTap() {
      if (tapsWaiting <= 0) return false;
      tapsWaiting -= 1;
      return true;
    },
    queued() {
      return [...latched];
    },
    flush() {
      latched.clear();
      tapsWaiting = 0;
      pointer.clicked = false;
    }
  };
}

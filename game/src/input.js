const KEYS = {
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
  ArrowUp: 'up',
  KeyW: 'up',
  ArrowDown: 'down',
  KeyS: 'down',
  Space: 'veil',
  KeyH: 'veil',
  ShiftLeft: 'burst',
  ShiftRight: 'burst',
  KeyF: 'lure',
  KeyE: 'lure',
  KeyG: 'frenzy',
  KeyQ: 'frenzy',
  KeyX: 'soar',
  KeyC: 'soar',
  KeyV: 'cackle',
  KeyB: 'cackle',
  KeyT: 'husk',
  KeyJ: 'husk',
  KeyN: 'glide',
  KeyK: 'fan',
  KeyL: 'fan',
  KeyZ: 'volley',
  KeyY: 'feast',
  KeyI: 'feast',
  KeyU: 'rally',
  KeyO: 'rally',
  Enter: 'start',
  NumpadEnter: 'start',
  Escape: 'pause',
  KeyP: 'pause',
  KeyR: 'restart',
  KeyM: 'mute'
};

const HOLDABLE = new Set(['left', 'right', 'up', 'down', 'veil']);
const SWALLOW = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space']);

export function createControls(surface, toScene) {
  const pointer = { x: 0, y: 0, uiX: 0, uiY: 0, down: false, clicked: false, released: false };
  const downKeys = new Set();
  const taps = new Set();

  const locate = (event) => {
    const point = toScene(event);
    pointer.x = point.x;
    pointer.y = point.y;
    pointer.uiX = point.uiX;
    pointer.uiY = point.uiY;
  };

  const keyDown = (event) => {
    const action = KEYS[event.code];
    if (!action) return;
    if (SWALLOW.has(event.code)) event.preventDefault();
    const repeated = downKeys.has(action);
    downKeys.add(action);
    if (!repeated || !HOLDABLE.has(action)) taps.add(action);
  };

  const keyUp = (event) => {
    const action = KEYS[event.code];
    if (action) downKeys.delete(action);
  };

  const pointerDown = (event) => {
    locate(event);
    pointer.down = true;
    pointer.clicked = true;
    if (surface.setPointerCapture) surface.setPointerCapture(event.pointerId);
    event.preventDefault();
  };

  const pointerMove = (event) => locate(event);

  const pointerUp = (event) => {
    locate(event);
    pointer.down = false;
    pointer.released = true;
  };

  const loseFocus = () => {
    downKeys.clear();
    pointer.down = false;
  };

  window.addEventListener('keydown', keyDown);
  window.addEventListener('keyup', keyUp);
  window.addEventListener('blur', loseFocus);
  surface.addEventListener('pointerdown', pointerDown);
  surface.addEventListener('pointermove', pointerMove);
  surface.addEventListener('pointerup', pointerUp);
  surface.addEventListener('pointercancel', pointerUp);

  return {
    pointer,
    holdable: HOLDABLE,
    hold(action, on) {
      if (on) {
        if (!downKeys.has(action)) taps.add(action);
        downKeys.add(action);
      } else {
        downKeys.delete(action);
      }
    },
    press(action) {
      taps.add(action);
    },
    isDown(action) {
      return downKeys.has(action);
    },
    take(action) {
      const found = taps.has(action);
      if (found) taps.delete(action);
      return found;
    },
    pending() {
      return [...taps];
    },
    takeClick() {
      const found = pointer.clicked;
      if (found) pointer.clicked = false;
      return found;
    },
    clearHold() {
      downKeys.clear();
    },
    finish() {
      taps.clear();
      pointer.clicked = false;
      pointer.released = false;
    }
  };
}

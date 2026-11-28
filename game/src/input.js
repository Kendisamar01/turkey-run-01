const KEY_ACTIONS = {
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
  Enter: 'start',
  NumpadEnter: 'start',
  Escape: 'pause',
  KeyP: 'pause',
  KeyR: 'restart',
  KeyM: 'mute'
};

const HOLDABLE = new Set(['left', 'right', 'up', 'down', 'veil']);

export function createControls(surface, toScene) {
  const held = new Set();
  const tapped = new Set();
  const pointer = {
    x: 0, y: 0, uiX: 0, uiY: 0,
    down: false, clicked: false, released: false
  };

  function updatePointer(event) {
    const mapped = toScene(event);
    pointer.x = mapped.x;
    pointer.y = mapped.y;
    pointer.uiX = mapped.uiX;
    pointer.uiY = mapped.uiY;
  }

  function onKey(event, down) {
    const action = KEY_ACTIONS[event.code];
    if (!action) return;
    event.preventDefault();
    if (down) {
      if (!held.has(action) || !HOLDABLE.has(action)) tapped.add(action);
      held.add(action);
    } else {
      held.delete(action);
    }
  }

  window.addEventListener('keydown', (event) => onKey(event, true));
  window.addEventListener('keyup', (event) => onKey(event, false));
  window.addEventListener('blur', () => {
    held.clear();
    pointer.down = false;
  });

  surface.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    updatePointer(event);
    pointer.down = true;
    pointer.clicked = true;
  });
  surface.addEventListener('pointermove', (event) => {
    if (!pointer.down) return;
    updatePointer(event);
  });
  surface.addEventListener('pointerup', (event) => {
    updatePointer(event);
    pointer.down = false;
    pointer.released = true;
  });
  surface.addEventListener('pointercancel', () => {
    pointer.down = false;
    pointer.released = true;
  });
  surface.addEventListener('contextmenu', (event) => event.preventDefault());

  return {
    pointer,
    holdable: HOLDABLE,
    hold(action, on) {
      if (on) held.add(action);
      else held.delete(action);
    },
    press(action) {
      tapped.add(action);
    },
    isDown(action) {
      return held.has(action);
    },
    take(action) {
      if (!tapped.has(action)) return false;
      tapped.delete(action);
      return true;
    },
    takeClick() {
      if (!pointer.clicked) return false;
      pointer.clicked = false;
      return true;
    },
    clearHold() {
      held.clear();
    },
    finish() {
      tapped.clear();
      pointer.clicked = false;
      pointer.released = false;
    }
  };
}

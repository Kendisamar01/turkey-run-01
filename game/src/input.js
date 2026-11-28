const BINDINGS = [
  ['ArrowLeft', 'left'], ['KeyA', 'left'],
  ['ArrowRight', 'right'], ['KeyD', 'right'],
  ['ArrowUp', 'up'], ['KeyW', 'up'],
  ['ArrowDown', 'down'], ['KeyS', 'down'],
  ['Space', 'veil'], ['KeyH', 'veil'],
  ['ShiftLeft', 'burst'], ['ShiftRight', 'burst'],
  ['KeyF', 'lure'], ['KeyE', 'lure'],
  ['KeyG', 'frenzy'], ['KeyQ', 'frenzy'],
  ['KeyX', 'soar'], ['KeyC', 'soar'],
  ['KeyV', 'cackle'], ['KeyB', 'cackle'],
  ['KeyT', 'husk'], ['KeyJ', 'husk'],
  ['KeyN', 'glide'], ['KeyK', 'fan'], ['KeyL', 'fan'],
  ['Enter', 'start'], ['NumpadEnter', 'start'],
  ['Escape', 'pause'], ['KeyP', 'pause'],
  ['KeyR', 'restart'], ['KeyM', 'mute']
];

const ACTION_BY_CODE = Object.fromEntries(BINDINGS);
const HELD_ACTIONS = new Set(['left', 'right', 'up', 'down', 'veil']);

export function createControls(surface, toScene) {
  const pressed = new Set();
  const taps = new Set();
  const pointer = { x: 0, y: 0, uiX: 0, uiY: 0, down: false, clicked: false, released: false };

  function track(event) {
    const spot = toScene(event);
    pointer.x = spot.x;
    pointer.y = spot.y;
    pointer.uiX = spot.uiX;
    pointer.uiY = spot.uiY;
  }

  function onKey(event, down) {
    const action = ACTION_BY_CODE[event.code];
    if (!action) return;
    event.preventDefault();
    if (down) {
      if (!pressed.has(action) || !HELD_ACTIONS.has(action)) taps.add(action);
      pressed.add(action);
    } else {
      pressed.delete(action);
    }
  }

  window.addEventListener('keydown', (event) => onKey(event, true));
  window.addEventListener('keyup', (event) => onKey(event, false));
  window.addEventListener('blur', () => {
    pressed.clear();
    pointer.down = false;
  });

  surface.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    track(event);
    pointer.down = true;
    pointer.clicked = true;
  });
  surface.addEventListener('pointermove', (event) => {
    if (pointer.down) track(event);
  });
  surface.addEventListener('pointerup', (event) => {
    track(event);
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
    holdable: HELD_ACTIONS,
    hold(action, on) {
      if (on) pressed.add(action);
      else pressed.delete(action);
    },
    press(action) {
      taps.add(action);
    },
    isDown(action) {
      return pressed.has(action);
    },
    take(action) {
      const fired = taps.has(action);
      taps.delete(action);
      return fired;
    },
    takeClick() {
      const fired = pointer.clicked;
      pointer.clicked = false;
      return fired;
    },
    clearHold() {
      pressed.clear();
    },
    finish() {
      taps.clear();
      pointer.clicked = false;
      pointer.released = false;
    }
  };
}

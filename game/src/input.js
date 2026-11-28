const COMMANDS = Object.freeze({
  ArrowLeft: 'left', KeyA: 'left',
  ArrowRight: 'right', KeyD: 'right',
  ArrowUp: 'up', KeyW: 'up',
  ArrowDown: 'down', KeyS: 'down',
  Space: 'veil', KeyH: 'veil',
  ShiftLeft: 'burst', ShiftRight: 'burst',
  KeyF: 'lure', KeyE: 'lure',
  KeyG: 'frenzy', KeyQ: 'frenzy',
  KeyX: 'soar', KeyC: 'soar',
  Enter: 'confirm', NumpadEnter: 'confirm',
  Escape: 'pause', KeyP: 'pause',
  KeyR: 'again', KeyM: 'mute'
});

const SUSTAINED = new Set(['left', 'right', 'up', 'down', 'veil']);

export function createControls(surface, toScene) {
  const held = new Set();
  const tapped = new Set();
  const pointer = { x: 0, y: 0, down: false, clicked: false };

  function remember(action, repeat) {
    if (!repeat) tapped.add(action);
    if (SUSTAINED.has(action)) held.add(action);
  }

  function commandFor(event) {
    return COMMANDS[event.code || event.key] || null;
  }

  function keyDown(event) {
    const action = commandFor(event);
    if (!action) return;
    event.preventDefault();
    remember(action, event.repeat);
  }

  function keyUp(event) {
    const action = commandFor(event);
    if (!action || !SUSTAINED.has(action)) return;
    event.preventDefault();
    held.delete(action);
  }

  function locate(event) {
    const spot = toScene(event);
    pointer.x = spot.x;
    pointer.y = spot.y;
  }

  function pressedDown(event) {
    locate(event);
    pointer.down = true;
    pointer.clicked = true;
    tapped.add('confirm');
    if (surface.setPointerCapture) surface.setPointerCapture(event.pointerId);
  }

  function pressedUp(event) {
    pointer.down = false;
    if (surface.releasePointerCapture) surface.releasePointerCapture(event.pointerId);
  }

  function forgotten() {
    held.clear();
    tapped.clear();
    pointer.down = false;
    pointer.clicked = false;
  }

  window.addEventListener('keydown', keyDown);
  window.addEventListener('keyup', keyUp);
  window.addEventListener('blur', forgotten);
  surface.addEventListener('pointerdown', pressedDown);
  surface.addEventListener('pointermove', locate);
  surface.addEventListener('pointerup', pressedUp);
  surface.addEventListener('pointercancel', pressedUp);
  surface.addEventListener('contextmenu', (event) => event.preventDefault());

  return {
    pointer,
    press(action) { tapped.add(action); },
    hold(action, on) {
      if (!SUSTAINED.has(action)) return;
      if (on) held.add(action);
      else held.delete(action);
    },
    clearHold() { held.clear(); },
    isDown(action) { return held.has(action); },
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
    finish() {
      tapped.clear();
      pointer.clicked = false;
    }
  };
}

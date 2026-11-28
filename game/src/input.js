export function createInput(canvas, toLogical) {
  const held = new Set();
  const pressed = new Set();
  const pointer = { x: 0, y: 0, down: false, clicked: false };

  function remember(event, action) {
    if (!event.repeat) pressed.add(action);
    held.add(action);
  }

  function onKeyDown(event) {
    const key = event.code || event.key;
    const map = {
      ArrowLeft: 'left', KeyA: 'left',
      ArrowRight: 'right', KeyD: 'right',
      ArrowUp: 'up', KeyW: 'up',
      ArrowDown: 'down', KeyS: 'down',
      Space: 'hide',
      ShiftLeft: 'dash', ShiftRight: 'dash',
      KeyF: 'decoy', KeyE: 'decoy',
      Enter: 'confirm', NumpadEnter: 'confirm',
      Escape: 'pause', KeyP: 'pause',
      KeyR: 'restart', KeyM: 'mute'
    };
    const action = map[key];
    if (!action) return;
    event.preventDefault();
    remember(event, action);
  }

  function onKeyUp(event) {
    const key = event.code || event.key;
    const map = {
      ArrowLeft: 'left', KeyA: 'left',
      ArrowRight: 'right', KeyD: 'right',
      ArrowUp: 'up', KeyW: 'up',
      ArrowDown: 'down', KeyS: 'down',
      Space: 'hide',
      ShiftLeft: 'dash', ShiftRight: 'dash'
    };
    const action = map[key];
    if (action) held.delete(action);
  }

  function updatePointer(event) {
    const point = toLogical(event);
    pointer.x = point.x;
    pointer.y = point.y;
  }

  function onPointerDown(event) {
    updatePointer(event);
    pointer.down = true;
    pointer.clicked = true;
    pressed.add('confirm');
    canvas.setPointerCapture?.(event.pointerId);
  }

  function onPointerMove(event) {
    updatePointer(event);
  }

  function onPointerUp(event) {
    pointer.down = false;
    canvas.releasePointerCapture?.(event.pointerId);
  }

  function onBlur() {
    held.clear();
    pressed.clear();
    pointer.down = false;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onBlur);
  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('pointercancel', onPointerUp);
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());

  return {
    pointer,
    tap(action) { pressed.add(action); },
    isHeld(action) { return held.has(action); },
    consume(action) {
      if (!pressed.has(action)) return false;
      pressed.delete(action);
      return true;
    },
    consumeClick() {
      if (!pointer.clicked) return false;
      pointer.clicked = false;
      return true;
    },
    clear() { pressed.clear(); pointer.clicked = false; },
    endFrame() { pressed.clear(); pointer.clicked = false; }
  };
}

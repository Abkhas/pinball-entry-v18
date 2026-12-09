// Keyboard, mouse and touch input. Z fires the left flipper, M (or /) the
// right; Space charges and releases the plunger; V pulls the steam valve;
// arrow keys nudge. Clicking the left/right half of the table fires that
// flipper; clicking the plunger charges it.
export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;

export function createInput(canvas, hooks) {
  let actions = 0;
  let leftDown = false;
  let rightDown = false;

  function pressLeft(down) {
    if (down && !leftDown) hooks.onFlipper('left', true);
    if (!down && leftDown) hooks.onFlipper('left', false);
    leftDown = down;
  }
  function pressRight(down) {
    if (down && !rightDown) hooks.onFlipper('right', true);
    if (!down && rightDown) hooks.onFlipper('right', false);
    rightDown = down;
  }

  const keyMap = {
    KeyZ: () => pressLeft(true),
    ArrowLeft: () => pressLeft(true),
    KeyM: () => pressRight(true),
    Slash: () => pressRight(true),
    ArrowRight: () => pressRight(true),
    Space: () => hooks.onPlunger(true),
    KeyV: () => hooks.onValve(),
    Enter: () => {
      actions |= ACTION_CONFIRM;
    },
    KeyP: () => {
      actions |= ACTION_PAUSE;
    },
  };
  const keyUpMap = {
    KeyZ: () => pressLeft(false),
    ArrowLeft: () => pressLeft(false),
    KeyM: () => pressRight(false),
    Slash: () => pressRight(false),
    ArrowRight: () => pressRight(false),
    Space: () => hooks.onPlunger(false),
  };

  function onKeyDown(e) {
    if (e.repeat) return;
    const fn = keyMap[e.code];
    if (fn) {
      e.preventDefault();
      fn();
    } else if (e.code === 'ArrowUp') {
      e.preventDefault();
      hooks.onNudge(0, -1);
    } else if (e.code === 'ArrowDown') {
      e.preventDefault();
      hooks.onNudge(0, 1);
    }
  }
  function onKeyUp(e) {
    const fn = keyUpMap[e.code];
    if (fn) {
      e.preventDefault();
      fn();
    }
  }
  function onPointerDown(e) {
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 900;
    if (x > 826) hooks.onPlunger(true);
    else if (x < 450) pressLeft(true);
    else pressRight(true);
  }
  function onPointerUp(e) {
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 900;
    if (x > 826) hooks.onPlunger(false);
    else {
      pressLeft(false);
      pressRight(false);
    }
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointerup', onPointerUp);

  return {
    takeActions() {
      const a = actions;
      actions = 0;
      return a;
    },
  };
}

// Keyboard and mouse input mapped to named courier actions.
export function createInput(canvas, onWaypoint) {
  const keys = new Set();
  const pressed = new Set();
  addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
    if (!keys.has(k)) pressed.add(k);
    keys.add(k);
  });
  addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
  canvas.addEventListener('pointerdown', (e) => {
    const r = canvas.getBoundingClientRect();
    onWaypoint(
      (e.clientX - r.left) * (canvas.width / r.width),
      (e.clientY - r.top) * (canvas.height / r.height),
    );
  });
  const down = (...names) => names.some((n) => keys.has(n));
  return {
    axis() {
      let x = 0, y = 0;
      if (down('a', 'arrowleft')) x -= 1;
      if (down('d', 'arrowright')) x += 1;
      if (down('w', 'arrowup')) y -= 1;
      if (down('s', 'arrowdown')) y += 1;
      const len = Math.hypot(x, y) || 1;
      return { x: x / len, y: y / len, moving: x !== 0 || y !== 0 };
    },
    sprint: () => down('shift'),
    boost: () => down(' '),
    justPressed(name) { const hit = pressed.has(name); pressed.delete(name); return hit; },
    clearPressed: () => pressed.clear(),
    pressForTest(name) { pressed.add(name); },
    holdForTest(name, on) { if (on) keys.add(name); else keys.delete(name); },
  };
}

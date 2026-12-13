// input.js — mouse and keyboard. Hitboxes are rebuilt every render
// frame by render.js/screens.js; this module maps pointer positions
// and keys onto the action dispatcher in main.js.

export function attachInput(canvas, G, dispatch) {
  function toGameCoords(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  function topHit(x, y) {
    // Later hitboxes were drawn on top, so search in reverse.
    for (let i = G.hitboxes.length - 1; i >= 0; i--) {
      const box = G.hitboxes[i];
      if (x >= box.x && x <= box.x + box.w && y >= box.y && y <= box.y + box.h) {
        return box;
      }
    }
    return null;
  }

  canvas.addEventListener('mousemove', (event) => {
    const pos = toGameCoords(event);
    G.mouse = pos;
    const box = topHit(pos.x, pos.y);
    G.hover = box ? { action: box.action, data: box.data } : null;
    canvas.style.cursor = box ? 'pointer' : 'default';
  });

  canvas.addEventListener('click', (event) => {
    const pos = toGameCoords(event);
    const box = topHit(pos.x, pos.y);
    if (box) dispatch(box.action, box.data);
    else dispatch('click-empty', null);
  });

  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (key >= '1' && key <= '9') dispatch('key-card', Number(key) - 1);
    else if (key === 'e' || key === 'enter') dispatch('end-turn', null);
    else if (key === 'm') dispatch('mute', null);
    else if (key === 'h') dispatch('help', null);
    else if (key === 'escape') dispatch('escape', null);
    else if (key === ' ') { event.preventDefault(); dispatch('space', null); }
  });
}

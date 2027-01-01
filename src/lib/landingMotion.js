// Sample the original wordmark along an expanding wave, keeping the SVG at rest.
function createRipple(image, canvas) {
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return;
  const { width, height } = canvas;
  ctx.drawImage(image, 0, 0, width, height);
  const source = new Uint32Array(ctx.getImageData(0, 0, width, height).data.buffer);
  const frame = ctx.createImageData(width, height);
  const pixels = new Uint32Array(frame.data.buffer);

  return (cx, cy, progress) => {
    pixels.set(source);
    const radius = progress * 440;
    const extent = radius + 65;
    const amplitude = 22 * (1 - progress) ** 2;
    for (let y = Math.max(0, Math.floor(cy - extent)); y < Math.min(height, cy + extent); y++) {
      for (let x = Math.max(0, Math.floor(cx - extent)); x < Math.min(width, cx + extent); x++) {
        const dx = x - cx;
        const dy = y - cy;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const phase = (distance - radius) / 65;
        if (Math.abs(phase) >= 1) continue;
        const offset = amplitude * Math.sin(phase * 6) * (1 - phase * phase) ** 2 / (distance || 1);
        const sx = Math.round(x + dx * offset);
        const sy = Math.round(y + dy * offset);
        pixels[y * width + x] = sx >= 0 && sx < width ? source[sy * width + sx] : 0;
      }
    }
    ctx.putImageData(frame, 0, 0);
  };
}

export function listenToPointer(hero) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const stage = hero.querySelector('.home-stage');
  const image = hero.querySelector('h1 img');
  const canvas = hero.querySelector('h1 canvas');
  let ripple, wave, frame;
  let lastMove = 0;
  let strength = 0;

  function animate(now) {
    const elapsed = Math.max(0, now - lastMove);
    const shake = strength * Math.max(0, 1 - elapsed / 260) ** 2;
    if (shake) {
      stage.style.setProperty('--shake', `${shake * Math.sin(now / 23)}px ${shake * Math.cos(now / 17)}px`);
    } else {
      stage.style.removeProperty('--shake');
    }

    if (wave && now - wave.start < 720) {
      ripple(wave.x, wave.y, Math.max(0, now - wave.start) / 720);
      canvas.hidden = false;
    } else {
      wave = null;
      canvas.hidden = true;
    }
    frame = wave || shake ? requestAnimationFrame(animate) : null;
  }

  function move(event) {
    if (event.pointerType !== 'mouse' || reduced.matches) return;
    lastMove = performance.now();
    strength = Math.min(2.8, Math.hypot(event.movementX, event.movementY) * 0.16);
    const rect = image.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    if (x >= 0 && x <= 1 && y >= 0 && y <= 1 && image.naturalWidth && (!wave || lastMove - wave.start > 300)) {
      ripple ??= createRipple(image, canvas);
      if (ripple) wave = { x: x * canvas.width, y: y * canvas.height, start: lastMove };
    }
    frame ??= requestAnimationFrame(animate);
  }

  function reset() {
    cancelAnimationFrame(frame);
    frame = null;
    wave = null;
    canvas.hidden = true;
    stage.style.removeProperty('--shake');
  }

  hero.addEventListener('pointermove', move);
  reduced.addEventListener('change', reset);
  return () => {
    hero.removeEventListener('pointermove', move);
    reduced.removeEventListener('change', reset);
    reset();
  };
}

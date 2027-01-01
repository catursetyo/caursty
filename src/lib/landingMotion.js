export function listenToPointer(hero) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const stage = hero.querySelector('.home-stage');
  let frame;
  let previous = 0;
  let travel = 0;
  let energy = 0;
  let strength = 0;

  function move(event) {
    if (event.pointerType !== 'mouse' || reduced.matches) return;
    travel += Math.hypot(event.movementX, event.movementY);
    if (!frame) {
      previous = performance.now() - 16;
      frame = requestAnimationFrame(animate);
    }
  }

  function animate(now) {
    const dt = Math.max(1, now - previous);
    previous = now;
    const time = now / 1000;
    // Smooth speed and decay in real time, independent of mouse polling rate.
    energy = Math.max(energy * Math.exp(-dt / 155), Math.min(travel / dt, 1.8));
    travel = 0;
    strength += (energy - strength) * (1 - Math.exp(-dt / 80));
    if (strength > 0.01) {
      const x = strength * (Math.sin(time * 9) + 0.35 * Math.sin(time * 17));
      const y = strength * Math.cos(time * 12);
      stage.style.setProperty('--shake', `${x}px ${y}px`);
      frame = requestAnimationFrame(animate);
    } else {
      reset();
    }
  }

  function reset() {
    cancelAnimationFrame(frame);
    frame = null;
    stage.style.removeProperty('--shake');
    travel = energy = strength = 0;
  }

  hero.addEventListener('pointermove', move);
  reduced.addEventListener('change', reset);
  document.addEventListener('visibilitychange', reset);
  return () => {
    hero.removeEventListener('pointermove', move);
    reduced.removeEventListener('change', reset);
    document.removeEventListener('visibilitychange', reset);
    reset();
  };
}

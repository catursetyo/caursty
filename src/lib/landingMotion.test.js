import { expect, test } from 'bun:test';
import { canGrabHit, stepSimulationClock, viewportMetrics } from './landingMotion';

test('stepSimulationClock accumulates dt without time-skipping across pause/resume', () => {
  const clock = { previous: 0, elapsed: 0 };

  expect(stepSimulationClock(clock, 1000, false)).toBe(0);
  expect(clock.elapsed).toBe(0);

  expect(stepSimulationClock(clock, 1016, false)).toBeCloseTo(0.016, 6);
  expect(clock.elapsed).toBeCloseTo(0.016, 6);

  // Paused renders freeze elapsed time and dt.
  expect(stepSimulationClock(clock, 1050, true)).toBe(0);
  expect(clock.elapsed).toBeCloseTo(0.016, 6);

  // Simulate resuming 10 seconds later after resetting previous on resume.
  clock.previous = 11050;
  expect(stepSimulationClock(clock, 11066, false)).toBeCloseTo(0.016, 6);
  expect(clock.elapsed).toBeCloseTo(0.032, 6);

  // Large frame gap without pause is still clamped to 0.1s.
  expect(stepSimulationClock(clock, 12066, false)).toBe(0.1);
  expect(clock.elapsed).toBeCloseTo(0.132, 6);
});

test('viewportMetrics guards zero and negative dimensions against NaN and Infinity', () => {
  expect(viewportMetrics(0, 800)).toBeNull();
  expect(viewportMetrics(1200, 0)).toBeNull();
  expect(viewportMetrics(0, 0)).toBeNull();
  expect(viewportMetrics(-10, 500)).toBeNull();

  const standard = viewportMetrics(1440, 900);
  expect(standard.aspect).toBeCloseTo(1.6, 5);
  expect(standard.renderWidth).toBe(1440);
  expect(standard.renderHeight).toBe(900);

  const highRes = viewportMetrics(3840, 2160);
  expect(highRes.renderWidth * highRes.renderHeight).toBeCloseTo(2_000_000, -1);
});

test('canGrabHit enforces capacity only when detaching from wall, not when grabbing airborne sheets', () => {
  const wall = { id: 'wall' };
  const air = { id: 'air' };

  expect(canGrabHit(null, wall, 5, 64)).toBe(false);
  expect(canGrabHit({ object: wall, instanceId: 0 }, wall, 63, 64)).toBe(true);
  expect(canGrabHit({ object: wall, instanceId: 0 }, wall, 64, 64)).toBe(false);

  // Airborne sheets remain grabbable even at full capacity.
  expect(canGrabHit({ object: air, instanceId: 12 }, wall, 64, 64)).toBe(true);
  expect(canGrabHit({ object: air, instanceId: 64 }, wall, 64, 64)).toBe(false);
  expect(canGrabHit({ object: air, instanceId: -1 }, wall, 64, 64)).toBe(false);
});

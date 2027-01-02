import { expect, test } from 'bun:test';
import { Matrix4, PerspectiveCamera, Vector3 } from 'three';
import { createPaperWall, detachSheet, loosenSheets, peelLayer, refillSheet } from './paperWall';

test('pulling a page preserves its pose and leaves the other pages intact', () => {
  const { wall } = createPaperWall(null);
  wall.position.set(3, 0, -5);
  wall.updateMatrixWorld();
  const pose = new Matrix4();
  const positions = () => Array.from({ length: wall.count }, (_, i) => {
    wall.getMatrixAt(i, pose);
    return pose.clone().premultiply(wall.matrixWorld);
  });
  const before = positions();
  const page = detachSheet(wall, 3);
  expect(page.matrix).toEqual(before[3]);
  before[3] = before.pop();
  expect(positions()).toEqual(before);
});

test('entry removes distinct visible sheets and keeps the backing and offscreen pages', () => {
  const { wall } = createPaperWall(null);
  const camera = new PerspectiveCamera(53, 1, .1, 60);
  wall.position.z = -6;
  wall.updateMatrixWorld();
  wall.count = 5;
  wall.setMatrixAt(0, new Matrix4());
  for (const i of [1, 2, 3, 4]) {
    wall.setMatrixAt(i, new Matrix4().makeTranslation(i - 1, 0, .41));
  }
  const pages = peelLayer(wall, camera, 2);
  const removed = new Set(pages.map(page => page.matrix.elements[12]));
  expect(wall.count).toBe(3);
  expect(removed.size).toBe(2);
  expect(removed.has(3)).toBe(false);
  expect(pages.every(page => page.matrix.elements[14] > -6)).toBe(true);
});

test('lightning moves only nearby outer sheets and replenishes their slots', () => {
  const { wall } = createPaperWall(null);
  wall.count = 5;
  wall.setMatrixAt(0, new Matrix4());
  for (const i of [1, 2, 3, 4]) {
    wall.setMatrixAt(i, new Matrix4().makeTranslation(i - 1, 0, .41));
  }
  const impact = new Vector3(0, 0, .41);
  const loose = loosenSheets(wall, impact, 3);
  expect(loose.map(page => page.slot.elements[12]).sort()).toEqual([0, 1, 2]);
  expect(wall.count).toBe(2);
  expect(loosenSheets(wall, impact, 3)).toHaveLength(0);
  for (const page of loose) refillSheet(wall, page.slot, 4);
  expect(wall.count).toBe(5);
  expect(loosenSheets(wall, impact, 2)).toHaveLength(2);
});

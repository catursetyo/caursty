import {
  CanvasTexture, Color, MathUtils, Matrix4, Object3D, PerspectiveCamera, Quaternion,
  Raycaster, Scene, SRGBColorSpace, Vector3, WebGLRenderer,
} from 'three';
import { createPaperWall, detachSheet, loosenSheets, peelLayer, refillSheet } from './paperWall';
import { digitalLight } from './digitalLight';

function manuscript() {
  const sheet = document.createElement('canvas');
  sheet.width = 192;
  sheet.height = 264;
  const ink = sheet.getContext('2d');
  ink.fillStyle = '#e8f5ff';
  ink.fillRect(0, 0, sheet.width, sheet.height);
  ink.fillStyle = '#92b2d1';
  for (let line = 0; line < 27; line++) {
    const end = line % 7 === 6 ? 120 : 172;
    for (let x = 17; x < end; x += 3.5) {
      if (Math.random() < .1) continue;
      ink.fillRect(x, 24 + line * 8, 2 + Math.random() * 2, 2 + Math.random() * 2);
    }
  }
  const texture = new CanvasTexture(sheet);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

export function viewportMetrics(width, height) {
  if (!(width > 0 && height > 0)) return null;
  const ratio = Math.min(1, Math.sqrt(2_000_000 / (width * height)));
  return {
    renderWidth: width * ratio,
    renderHeight: height * ratio,
    aspect: width / height,
  };
}

export function stepSimulationClock(clock, now, paused) {
  const rawDt = clock.previous ? Math.min(Math.max((now - clock.previous) / 1000, 0), .1) : 0;
  clock.previous = now;
  if (paused) return 0;
  clock.elapsed += rawDt;
  return rawDt;
}

export function canGrabHit(hit, wall, pageCount, capacity) {
  if (!hit) return false;
  if (hit.object === wall) return pageCount < capacity;
  return hit.instanceId >= 0 && hit.instanceId < pageCount;
}

export function animatePages(hero, context, opening) {
  const canvas = context.canvas;
  const renderer = new WebGLRenderer({ canvas, context });
  const scene = new Scene();
  scene.background = new Color(0x040d20);
  // At distance d the camera sees d units vertically.
  const camera = new PerspectiveCamera(2 * Math.atan(.5) * 180 / Math.PI, 1, .1, 60);
  const texture = manuscript();
  const { wall, air } = createPaperWall(texture);
  scene.add(wall, air);
  const light = digitalLight(scene, wall, camera);
  const { time, pointer } = wall.material.uniforms;
  let pulse = 0;
  const ray = new Raycaster();
  const sheet = new Object3D();
  const heldRotation = new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), -.18);
  const pages = [
    [.54, .16, .055], [.58, .31, .087], [.55, .53, .105],
    [.45, .73, .14], [.8, .64, .19],
  ].map((rest, i) => ({ rest, seed: i * .19, matrix: new Matrix4() }));

  let width = 0, height = 0, frame;
  let paused = hero.dataset.panel === 'true';
  const clock = { previous: 0, elapsed: 0 };
  let release = opening ? 0 : 1;
  let pending = opening;
  let grabbed;
  let picked = false;

  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const metrics = viewportMetrics(width, height);
    if (!metrics) return;
    renderer.setSize(metrics.renderWidth, metrics.renderHeight, false);
    const { aspect } = metrics;
    camera.aspect = aspect;
    wall.position.set(3 * aspect, 0, -5.2);
    wall.scale.z = Math.min(aspect, 1);
    wall.rotation.set(-.16, -Math.PI / 2 + Math.atan(.1 * aspect), -.15 * Math.min(1, aspect), 'ZXY');
    camera.updateProjectionMatrix();
    if (paused) render(performance.now());
  }

  function pick(event) {
    if (!(width > 0 && height > 0)) return;
    pointer.value.set(event.clientX / width * 2 - 1, 1 - event.clientY / height * 2);
    if (grabbed || paused) return;
    ray.setFromCamera(pointer.value, camera);
    return ray.intersectObjects([wall, air], false)[0];
  }

  function move(event) {
    if (!event.isPrimary) return;
    const hit = pick(event);
    const grabbable = canGrabHit(hit, wall, pages.length, air.instanceMatrix.count);
    canvas.style.cursor = grabbed ? 'grabbing' : grabbable ? 'grab' : '';
  }

  function leave() {
    if (!grabbed) pointer.value.set(-10, -10);
  }

  function launch(page, delay = 0) {
    page.rest = null;
    page.initialCurl = page.curl ?? 0;
    page.start = time.value + delay;
    page.origin = new Vector3();
    page.rotation = new Quaternion();
    page.size = new Vector3();
    page.matrix.decompose(page.origin, page.rotation, page.size);
    page.duration = 1.85 + .55 * page.seed;
  }

  function grab(event) {
    if (!event.isPrimary || event.button !== 0 || grabbed) return;
    picked = false;
    const hit = pick(event);
    if (!canGrabHit(hit, wall, pages.length, air.instanceMatrix.count)) return;
    picked = true;
    if (hit.object === wall) {
      grabbed = detachSheet(wall, hit.instanceId);
      pages.push(grabbed);
    } else {
      grabbed = pages[hit.instanceId];
    }
    canvas.setPointerCapture(event.pointerId);
    canvas.style.cursor = 'grabbing';
    grabbed.pointerId = event.pointerId;
    grabbed.offset = hit.point.sub(new Vector3().setFromMatrixPosition(grabbed.matrix));
    pulse = .72;
  }

  function drop(event) {
    if (event.pointerId !== grabbed?.pointerId) return;
    launch(grabbed);
    grabbed = null;
    canvas.style.cursor = '';
    if (event.pointerType !== 'mouse') leave();
  }

  function click(event) {
    // A tap on a page should never activate the opening area's click handler.
    if (picked) event.stopPropagation();
    picked = false;
  }

  function floatPage(page) {
    const [x, y, size] = page.rest;
    const phase = time.value * .65 + page.seed * 12;
    const scale = Math.min(camera.aspect, 1);
    const depth = 4.7 - page.seed * 1.72;
    sheet.position.set(
      ((x - .5 - release * .075) * camera.aspect + scale * .024 * Math.sin(phase)) * depth,
      (.5 - y + release * .06 - scale * .018 * Math.cos(phase)) * depth,
      -depth,
    );
    sheet.scale.setScalar(scale * depth * size / 1.66);
    sheet.rotation.set(.72 + Math.sin(phase) * .36, -.55 + Math.cos(phase) * .4, .33 * Math.sin(phase + release));
  }

  function followPointer(page, dt) {
    page.matrix.decompose(sheet.position, sheet.quaternion, sheet.scale);
    const ease = 1 - Math.exp(-13 * dt);
    const depth = MathUtils.lerp(-sheet.position.z, 3, ease);
    page.offset.multiplyScalar(1 - ease);
    sheet.position.set(
      camera.position.x + pointer.value.x * depth * camera.aspect / 2 - page.offset.x,
      camera.position.y + pointer.value.y * depth / 2 - page.offset.y,
      -depth,
    );
    sheet.scale.setScalar(MathUtils.lerp(sheet.scale.y, .46 * Math.min(camera.aspect, 1), ease));
    sheet.quaternion.slerp(heldRotation, ease);
  }

  function fly(page, t) {
    const { origin, size, rotation, seed } = page;
    const ease = t * t * (3 - 2 * t);
    const arc = Math.sin(Math.PI * ease);
    // Converge on the camera, then pass to one side of the lens and behind it.
    const depth = -origin.z * (1 - ease) - 1.25 * t ** 3;
    const angle = seed * Math.PI * 2;
    const radius = size.y * (1.35 + (seed * 7 % 1) * 2.7);
    sheet.position.copy(origin).lerp(camera.position, ease);
    sheet.position.z = -depth;
    sheet.position.x += ease * Math.cos(angle) * radius * Math.min(1, .6 + camera.aspect * .4)
      - arc * depth * camera.aspect * .19;
    sheet.position.y += ease * Math.sin(angle) * radius + arc * depth * .08 * Math.cos(angle * 5);
    sheet.scale.copy(size);
    sheet.quaternion.copy(rotation);
    sheet.rotateY(ease * (1.1 + seed * 2.7));
    sheet.rotateX(arc * .6 * Math.cos(angle * 3));
    sheet.rotateZ(ease * (seed * 5 % 1 - .5) * 4.5);
  }

  function animateAir(dt) {
    for (let i = pages.length - 1; i >= 0; i--) {
      const page = pages[i];
      const held = page === grabbed;
      let curl = 1;
      if (held) {
        followPointer(page, dt);
        curl = MathUtils.damp(page.curl ?? 0, 1, 12, dt);
      } else if (page.rest) floatPage(page);
      else {
        const t = Math.max(0, (time.value - page.start) / page.duration);
        if (t >= 1) {
          if (page.slot) refillSheet(wall, page.slot, time.value);
          pages.splice(i, 1);
          continue;
        }
        fly(page, t);
        curl = MathUtils.lerp(page.initialCurl, 1, MathUtils.smoothstep(t, 0, .36));
      }
      sheet.updateMatrix();
      page.matrix.copy(sheet.matrix);
      page.curl = curl;
    }
    air.count = pages.length;
    const leaves = air.geometry.attributes.leaf;
    pages.forEach((page, i) => {
      air.setMatrixAt(i, page.matrix);
      leaves.setXYZ(i, page.seed, page.curl, Number(page === grabbed));
    });
    air.instanceMatrix.needsUpdate = leaves.needsUpdate = true;
    air.boundingSphere = null;
  }

  function render(now) {
    if (!(width > 0 && height > 0)) return;
    const dt = stepSimulationClock(clock, now, paused);
    time.value = clock.elapsed;
    const entered = hero.dataset.entered === 'true';
    release = MathUtils.damp(release, Number(entered), 2.5, dt);
    const hovering = pointer.value.x >= -1;
    camera.position.x = MathUtils.damp(camera.position.x, hovering ? pointer.value.x * .15 : 0, 3, dt);
    camera.position.y = MathUtils.damp(camera.position.y, hovering ? pointer.value.y * .1 : 0, 3, dt);
    wall.position.z = -5.2 + release * .32 + Math.sin(clock.elapsed * .32) * .05;
    pulse *= Math.exp(-3.5 * dt);
    if (entered && pending) {
      pending = false;
      wall.updateMatrixWorld();
      camera.updateMatrixWorld();
      const count = Math.min(width <= 640 ? 9 : 18, air.instanceMatrix.count - pages.length);
      const layer = peelLayer(wall, camera, count);
      if (!paused) {
        layer.forEach((page, i) => launch(page, i * .63 / count));
        pages.push(...layer);
        pulse = 1;
      }
    }
    const impact = light.update(time.value, pulse, paused);
    if (impact) {
      const count = Math.min(width <= 640 ? 2 : 3, air.instanceMatrix.count - pages.length);
      const loose = loosenSheets(wall, impact, count);
      loose.forEach((page, i) => launch(page, .09 + i * .08));
      pages.push(...loose);
    }
    animateAir(dt);
    renderer.render(scene, camera);
  }

  function draw(now) {
    frame = requestAnimationFrame(draw);
    const fps = grabbed || pages.some(page => !page.rest) ? 60 : 30;
    if (now - clock.previous >= 1000 / fps - 1) render(now);
  }

  function setPaused(value) {
    paused = value;
    cancelAnimationFrame(frame);
    if (paused) {
      if (grabbed) {
        if (canvas.hasPointerCapture?.(grabbed.pointerId)) {
          canvas.releasePointerCapture(grabbed.pointerId);
        }
        launch(grabbed);
      }
      grabbed = null;
      leave();
      canvas.style.cursor = '';
      render(performance.now());
    } else {
      if (clock.previous > 0) clock.previous = performance.now();
      frame = requestAnimationFrame(draw);
    }
  }

  resize();
  const events = new AbortController();
  window.addEventListener('resize', resize, { signal: events.signal });
  const handlers = { pointermove: move, pointerdown: grab, pointerleave: leave, pointerup: drop, lostpointercapture: drop, click };
  for (const [type, handler] of Object.entries(handlers)) {
    canvas.addEventListener(type, handler, { signal: events.signal });
  }
  setPaused(paused);

  function dispose() {
    cancelAnimationFrame(frame);
    events.abort();
    [wall, air].forEach(batch => {
      batch.geometry.dispose();
      batch.dispose();
    });
    wall.material.dispose();
    texture.dispose();
    light.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
  }

  return { setPaused, dispose };
}

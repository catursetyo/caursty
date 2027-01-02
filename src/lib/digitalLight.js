import { AdditiveBlending, CanvasTexture, Raycaster, Sprite, SpriteMaterial, SRGBColorSpace, Vector2, Vector3 } from 'three';

function glowTexture(size, paint) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.shadowColor = '#008cff';
  ctx.strokeStyle = '#c3faff';
  ctx.lineJoin = 'round';
  paint?.(ctx);
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  return map;
}

function lightning(ctx) {
  ctx.clearRect(0, 0, 768, 768);
  ctx.shadowColor = '#007bffba';
  ctx.lineCap = 'round';
  // Each fork grows from a point on the parent channel.
  function arc(x, y, endX, endY, width, forks = 0) {
    const points = [[x, y], [endX, endY]];
    for (let step = 0; step < 6; step++) {
      for (let i = points.length - 1; i > 0; i--) {
        const [ax, ay] = points[i - 1];
        const [bx, by] = points[i];
        const kink = (Math.random() - .5) * .6;
        points.splice(i, 0, [(ax + bx) / 2 + (by - ay) * kink, (ay + by) / 2 - (bx - ax) * kink]);
      }
    }
    function taper(color) {
      const gradient = ctx.createLinearGradient(x, y, endX, endY);
      gradient.addColorStop(0, color);
      gradient.addColorStop(.64, color);
      gradient.addColorStop(1, 'transparent');
      return gradient;
    }
    ctx.beginPath();
    points.forEach(([px, py]) => ctx.lineTo(px, py));
    ctx.shadowBlur = 25;
    ctx.strokeStyle = taper('#007eff40');
    ctx.lineWidth = width * 2.4;
    ctx.stroke();
    ctx.shadowBlur = 9;
    ctx.strokeStyle = taper('#22cdffcc');
    ctx.lineWidth = width * 1.4;
    ctx.stroke();
    ctx.shadowColor = '#c3fdff';
    ctx.shadowBlur = 8;
    ctx.strokeStyle = taper('#ffffff');
    ctx.lineWidth = width;
    ctx.stroke();
    ctx.shadowColor = '#007bffba';
    const angle = Math.atan2(endY - y, endX - x);
    const length = Math.hypot(endX - x, endY - y);
    for (let i = 0; i < forks; i++) {
      const [px, py] = points[Math.floor(5 + (i + Math.random()) * 46 / forks)];
      const direction = angle + (i % 2 ? 1 : -1) * (.48 + Math.random() * .92);
      const reach = length * (.22 + Math.random() * .35);
      arc(px, py, px + Math.cos(direction) * reach, py + Math.sin(direction) * reach,
        width * .48, forks > 3 ? 2 : 0);
    }
  }
  arc(384, 384, 58 + Math.random() * 54, 306 + Math.random() * 156, 2.1, 3);
  arc(384, 384, 580 + Math.random() * 102, 270 + Math.random() * 228, 1.4, 2);
  ctx.shadowColor = 'transparent';
  const glow = ctx.createRadialGradient(384, 384, 0, 384, 384, 48);
  glow.addColorStop(0, '#ffffff');
  glow.addColorStop(.18, '#eaffffaa');
  glow.addColorStop(1, '#b8ffff00');
  ctx.fillStyle = glow;
  ctx.fillRect(336, 336, 96, 96);
}

function fragment(ctx) {
  ctx.beginPath();
  ctx.moveTo(45, 40);
  ctx.lineTo(80, 32);
  ctx.lineTo(85, 71);
  ctx.lineTo(52, 96);
  ctx.closePath();
  ctx.shadowBlur = 24;
  ctx.fillStyle = '#29baffad';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.shadowBlur = 6;
  ctx.stroke();
}

export function digitalLight(scene, wall, camera) {
  const { strike, flash } = wall.material.uniforms;
  const map = glowTexture(768);
  const bolt = new Sprite(new SpriteMaterial({ map, depthWrite: false }));
  bolt.visible = false;
  scene.add(bolt);
  const ray = new Raycaster();
  const target = new Vector2();
  const impact = new Vector3();
  let band = Math.random();
  let next;
  let started = -Infinity;
  let strength;
  let repeat = false;
  let far = false;

  function discharge(time) {
    if (repeat) {
      repeat = false;
      next = time + 2.1 + Math.random() * 2.8;
    } else if (Math.random() < .5) {
      repeat = true;
      next = time + .23 + Math.random() * .2;
    } else {
      next = time + 2.1 + Math.random() * 2.8;
    }
    // Spread successive impacts across the visible wall, away from the menu.
    band = (band + .25 + Math.random() * .5) % 1;
    far = !far;
    target.set((far ? -.01 : .48) + Math.random() * (far ? .34 : .4), band * 1.54 - .7);
    wall.updateMatrixWorld();
    camera.updateMatrixWorld();
    ray.setFromCamera(target, camera);
    let hit = ray.intersectObject(wall, false)[0];
    if (!hit && far) {
      target.x = .18;
      ray.setFromCamera(target, camera);
      hit = ray.intersectObject(wall, false)[0];
    }
    if (!hit) return;
    impact.copy(wall.worldToLocal(hit.point));
    started = time;
    strength = .88 + Math.random() * .12;
    // At the top and bottom, aim the long branch back into the frame.
    bolt.material.rotation = target.y * .75 + (Math.random() - .5) * 1.95;
    lightning(map.image.getContext('2d'));
    map.needsUpdate = true;
    return impact;
  }

  const shard = glowTexture(128, fragment);
  const sprites = Array.from({ length: 19 }, () => {
    const sprite = new Sprite(new SpriteMaterial({ map: shard, blending: AdditiveBlending, depthWrite: false }));
    scene.add(sprite);
    return sprite;
  });

  function update(time, pulse, paused) {
    const aspect = camera.aspect;
    const scale = Math.sqrt(Math.min(aspect, 1));
    next ??= time + .7;
    const hit = !paused && time >= next && discharge(time);
    const age = time - started;
    bolt.visible = age < .65;
    flash.value = 0;
    if (age < 1.15) {
      // The front of the arc sits above the paper, on the same camera ray as its contact point.
      const point = wall.localToWorld(strike.value.copy(impact));
      bolt.position.copy(point).lerp(camera.position, .18);
      point.sub(camera.position);
      bolt.scale.setScalar(-point.z * .68 * scale);

      bolt.material.opacity = Math.min(1, strength * (1.28 * Math.exp(-age * 5.6)));
      flash.value = strength * (Math.exp(-age * 4.3));
    }

    sprites.forEach((sprite, index) => {
      const i = index + 2;
      const phase = time * .63 + i * 2.4;
      const depth = 2 + i % 5 * .6;
      const x = .04 + .105 * Math.cos(i * 4.1) + .026 * Math.sin(phase);
      const y = .44 * Math.sin(i * 7.7) + .04 * Math.cos(phase);
      sprite.position.set(x * aspect * depth, y * depth, -depth);
      sprite.scale.setScalar((.025 + (i % 6) * .032) * scale * (1 + pulse * .3));
      sprite.material.rotation = phase * .56;
      sprite.material.opacity = .58 + .28 * Math.sin(phase) + .14 * pulse;
    });
    return hit;
  }

  function dispose() {
    map.dispose();
    bolt.material.dispose();
    shard.dispose();
    sprites.forEach(sprite => sprite.material.dispose());
  }
  return { update, dispose };
}

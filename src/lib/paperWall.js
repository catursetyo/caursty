import {
  DoubleSide, InstancedBufferAttribute, InstancedMesh, Matrix4, Object3D, PlaneGeometry,
  ShaderMaterial, Vector2, Vector3,
} from 'three';

function paperBatch(count, material, segments) {
  const geometry = new PlaneGeometry(1.22, 1.66, segments, segments * 1.5);
  // Keep each sheet's variation when it moves between the wall and the air.
  geometry.setAttribute('leaf', new InstancedBufferAttribute(new Float32Array(count * 3), 3));
  return new InstancedMesh(geometry, material, count);
}

export function createPaperWall(texture) {
  const material = new ShaderMaterial({
    side: DoubleSide,
    uniforms: {
      manuscript: { value: texture },
      time: { value: 0 },
      strike: { value: new Vector3() },
      flash: { value: 0 },
      pointer: { value: new Vector2(-10, -10) },
    },
    vertexShader: `
      uniform float time;
      uniform vec3 strike;
      uniform float flash;
      uniform vec2 pointer;
      attribute vec3 leaf;
      varying vec2 page;
      varying vec3 view;
      varying vec3 state;
      void main() {
        page = uv;
        state = vec3(leaf.xy, max(0., leaf.z));
        float seed = leaf.x;
        float free = leaf.y;
        mat4 sheet = modelViewMatrix * instanceMatrix;
        vec4 center = projectionMatrix * sheet[3];
        vec2 offset = (center.xy / center.w - pointer) / vec2(projectionMatrix[0][0], projectionMatrix[1][1]);
        float lift = 1.0 - smoothstep(0., .18, length(offset));
        float wind = sin(time * 1.45 + sheet[3].y * .9 + sheet[3].z * .7 + seed * 3.);
        float flutter = sin(time * 2.1 + seed * 28. + uv.x * 2.);
        float corner = (1. - uv.y) * (1. - uv.x);
        vec3 p = position;
        // A wave lifts successive rows from the bottom while their top edges stay pinned.
        float curl = corner * (.06 + .085 * pow(seed, 5.) + .05 * flutter + .13 * lift);
        curl += (1. - uv.y) * (.07 + .07 * wind) * (.45 + seed);
        p.z += mix(curl, .145 * sin(uv.y * 5. + uv.x * 2. + time * 3. + seed * 8.), free);
        p.y += curl * .34 * (1. - free);
        p.x += curl * .25 * (1. - free);
        // Keep the overlapping backing closed while the outer layers shake.
        if (flash > 0. && free < 1. && instanceMatrix[3].z != 0.) {
          float d = distance(sheet[3].xyz, strike);
          float shake = flash * (1. - smoothstep(.6, 3., d)) * (1. - free);
          float phase = time * 48. - d * 4. + seed * 8.;
          p.z += shake * (.36 * sin(phase) + .24) * (1. - uv.y);
          p.y += shake * .085 * cos(phase * .83);
        }
        // Let the next layer slide up behind the stack after a strike.
        if (leaf.z < 0.) p.z -= 1.5 * (1. - smoothstep(0., .9, time + leaf.z));
        view = (sheet * vec4(p, 1.)).xyz;
        gl_Position = projectionMatrix * vec4(view, 1.);
      }
    `,
    fragmentShader: `
      uniform sampler2D manuscript;
      uniform vec3 strike;
      uniform float flash;
      varying vec2 page;
      varying vec3 view;
      varying vec3 state;
      void main() {
        float depth = -view.z;
        vec3 normal = normalize(cross(dFdx(view), dFdy(view)));
        float light = max(0., dot(normal, normalize(vec3(-.55, .75, .35))));
        float edge = min(page.y, page.x);
        float shade = smoothstep(.16, .52, 1. - max(page.x, page.y));
        vec3 paper = texture2D(manuscript, page).rgb;
        paper *= mix(vec3(.12,.22,.39), vec3(.79,.99,1.19), light);
        paper *= mix(.34 + .66 * shade, .95, state.y) * (.72 + .33 * state.x);
        paper += state.y * vec3(.07,.14,.21);
        paper += .25 * (1. - smoothstep(0., .012, edge));
        float halo = exp(-.022 * pow(abs(depth - 11.), 2.) - .05 * pow(abs(view.y - 3.), 2.));
        paper += vec3(.50,.73,1.) * halo * .54;
        float haze = smoothstep(10., 30., depth);
        vec3 mist = mix(vec3(.06,.14,.32), vec3(.0012,.004,.0144), smoothstep(12., 29., depth));
        paper = mix(paper, mist, haze);
        float rim = 1. - smoothstep(.0, .05, min(edge, 1. - max(page.x, page.y)));
        paper += vec3(.03,.48,1.) * (rim + .16) * state.z;
        if (flash > 0.) {
          vec3 delta = (strike - view) / max(1., -strike.z * .16);
          float falloff = exp(-dot(delta, delta));
          float facing = max(0., dot(normal, normalize(delta + vec3(-.35,.15,.2))));
          float energy = flash * falloff * (.26 + facing + rim * 1.3);
          paper += vec3(.36, 1.16, 3.6) * energy;
        }
        gl_FragColor = vec4(paper, 1.);
        #include <colorspace_fragment>
        gl_FragColor.rgb *= 1. - .57 * state.y * (1. - state.z) * (1. - smoothstep(.5, 3.8, depth));
      }
    `,
  });

  const sheet = new Object3D();
  const matrices = [];
  function addSheet(x, y, z, size, tilt) {
    sheet.position.set(x, y, z);
    sheet.scale.setScalar(size);
    sheet.rotation.set(-.028, .04, tilt);
    sheet.updateMatrix();
    matrices.push(sheet.matrix.clone());
  }

  // A tightly lapped backing keeps the sky from showing through the loose piles.
  for (let column = -2; column < 32; column++) {
    const extent = Math.ceil(5 + column * .6);
    const offset = Math.random();
    for (let row = -extent; row <= extent; row++) {
      const x = -column * .84;
      const y = row * 1.08 + offset;
      addSheet(x, y, 0, 1, (Math.random() - .5) * .12);
      if (column < 23 && Math.random() < .85) {
        const layer = (column + row) % 2 === 0 ? .21 : .41;
        addSheet(x + Math.random() * .8, y + Math.random(), layer,
          .53 + Math.random() * .52, (Math.random() - .5) * .34);
      }
    }
  }
  const wall = paperBatch(matrices.length, material, 6);
  const leaves = wall.geometry.attributes.leaf;
  matrices.forEach((matrix, index) => {
    wall.setMatrixAt(index, matrix);
    leaves.setX(index, Math.random());
  });
  const air = paperBatch(64, material, 16);
  air.count = 0;
  air.frustumCulled = false;
  return { wall, air };
}

// Swap the last instance into the vacated slot so no copy stays on the wall.
export function detachSheet(wall, index) {
  const matrix = new Matrix4();
  wall.getMatrixAt(index, matrix);
  matrix.premultiply(wall.matrixWorld);
  const leaf = wall.geometry.attributes.leaf;
  const seed = leaf.getX(index);
  wall.count--;
  leaf.copyAt(index, leaf, wall.count);
  wall.instanceMatrix.copyAt(index, wall.instanceMatrix, wall.count);
  wall.instanceMatrix.needsUpdate = leaf.needsUpdate = true;
  return { matrix, seed };
}

export function peelLayer(wall, camera, count) {
  const center = new Vector3();
  const candidates = [];
  for (let i = 0; i < wall.count; i++) {
    const offset = i * 16 + 12;
    center.fromArray(wall.instanceMatrix.array, offset);
    if (center.z < .4) continue;
    center.applyMatrix4(wall.matrixWorld);
    if (center.z < -15) continue;
    center.project(camera);
    if (Math.abs(center.y) < .97 && Math.abs(center.x) < .97) candidates.push(i);
  }
  // Sample without replacement, then remove from the end so indices remain valid.
  while (candidates.length > count) candidates.splice(Math.floor(Math.random() * candidates.length), 1);
  return candidates.reverse().map(index => detachSheet(wall, index));
}

// Only lightning replenishes its outer sheets. Clicks and entry stay permanent.
export function loosenSheets(wall, impact, count) {
  const near = [];
  const center = new Vector3();
  for (let i = 0; i < wall.count; i++) {
    center.fromArray(wall.instanceMatrix.array, i * 16 + 12);
    if (center.z <= 0) continue;
    const distance = center.distanceToSquared(impact);
    if (distance < 6.25) near.push({ index: i, distance });
  }
  return near.sort((a, b) => a.distance - b.distance).slice(0, count)
    .sort((a, b) => b.index - a.index).map(({ index }) => {
      const slot = new Matrix4();
      wall.getMatrixAt(index, slot);
      return { ...detachSheet(wall, index), slot };
    });
}

export function refillSheet(wall, slot, time) {
  const index = wall.count++;
  wall.setMatrixAt(index, slot);
  const leaf = wall.geometry.attributes.leaf;
  leaf.setXYZ(index, Math.random(), 0, -time);
  wall.instanceMatrix.needsUpdate = leaf.needsUpdate = true;
}

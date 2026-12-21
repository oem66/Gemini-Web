import { clamp, earth, mix, smooth, worlds } from './geometry';
import { sourceFragment, sourceVertex } from './shaders';

// Radius, spin-axis inclination, initial longitude, atmosphere, incidence.
const data: [number, number, number, number[], number][] = [
  [1.02, 0.28, 0.535, [0.2, 0.52, 1.0], 0.36],
  [0.94, -0.23, 0.47, [1, 0.31, 0.09], 0.25],
  [1.08, -0.14, 0.724, [1, 0.57, 0.32], 0.41],
  [0.59, 0.34, 0.56, [1, 0.74, 0.43], 0.47],
  [0.91, 1.24, 0.55, [0.26, 0.93, 1], 0.19],
  [1, -0.46, 0.48, [0.1, 0.35, 1], 0.37],
  [0.81, 0.42, 0.56, [0.65, 0.65, 0.9], 0.23]
];
const extent = (i: number) => (i === 3 ? 2.37 : i === 4 ? 1.78 : 1.5);
interface Body {
  i: number;
  x: number;
  y: number;
  r: number;
  opacity: number;
  drift: number;
}

function createRenderer(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl', {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    depth: false,
    stencil: false
  });
  if (!gl) return null;
  const program = gl.createProgram();
  const buffer = gl.createBuffer();
  const textures = new Map<number, WebGLTexture>();
  function release(i: number) {
    gl!.deleteTexture(textures.get(i) ?? null);
    textures.delete(i);
  }
  function dispose() {
    textures.forEach((_, i) => release(i));
    gl!.deleteBuffer(buffer);
    gl!.deleteProgram(program);
    gl!.getExtension('WEBGL_lose_context')?.loseContext();
  }
  try {
    if (!program || !buffer) throw Error();
    for (const [type, source] of [
      [gl.VERTEX_SHADER, sourceVertex],
      [gl.FRAGMENT_SHADER, sourceFragment]
    ] as const) {
      const shader = gl.createShader(type);
      if (!shader) throw Error();
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error();
    gl.useProgram(program);
    const location = (name: string) => gl.getUniformLocation(program, name);
    const rect = location('rect'),
      box = location('box'),
      longitude = location('longitude'),
      axis = location('axis'),
      air = location('air'),
      light = location('incidence'),
      blend = location('blend'),
      ring = location('ring'),
      edge = location('edge'),
      blue = location('earth');
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const attr = gl.getAttribLocation(program, 'aPos');
    gl.enableVertexAttribArray(attr);
    gl.vertexAttribPointer(attr, 2, gl.FLOAT, false, 0, 0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    return {
      dispose,
      release,
      upload(i: number, img?: ImageBitmap) {
        const texture = textures.get(i) ?? gl.createTexture();
        if (!texture) throw Error();
        gl.bindTexture(gl.TEXTURE_2D, texture);
        if (img) {
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
          if (gl.getError() !== gl.NO_ERROR) throw Error();
          return;
        }
        // Give the shader a one-pixel surface until the real albedo arrives.
        // Lighting, scale, shadows and rings work even on a cold jump.
        textures.set(i, texture);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        const rgb = parseInt(worlds[i].tint.slice(1), 16);
        const pixel = new Uint8Array([rgb >> 16, rgb >> 8, rgb, 255]);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
      },
      draw(items: Body[], clock: number, W: number, H: number) {
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.clear(gl.COLOR_BUFFER_BIT);
        for (const { i, x, y, r, opacity, drift } of items) {
          const texture = textures.get(i);
          if (!texture) continue;
          gl.bindTexture(gl.TEXTURE_2D, texture);
          const [, inclination, lon, atmosphere, incidence] = data[i];
          const size = extent(i);
          gl.uniform4f(rect, (x / W) * 2 - 1, 1 - (y / H) * 2, (2 * size * r) / W, (2 * size * r) / H);
          gl.uniform1f(box, size);
          gl.uniform1f(longitude, lon + drift + 0.093 * Math.sin(clock * 0.000049 + i * 0.12));
          gl.uniform2f(axis, Math.cos(inclination), Math.sin(inclination));
          gl.uniform3fv(air, atmosphere);
          gl.uniform1f(light, incidence);
          gl.uniform1f(blend, opacity);
          gl.uniform1f(blue, i === 0 ? 1 : 0);
          gl.uniform1f(ring, i === 3 ? 1 : i === 4 ? 2 : 0);
          gl.uniform1f(edge, (0.82 * W) / (r * canvas.width));
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }
      }
    };
  } catch {
    dispose();
    return null;
  }
}

export function createOrbits(layer: HTMLElement, stars: HTMLCanvasElement, wake: () => void) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1;
  let renderer = typeof createImageBitmap === 'function' ? createRenderer(canvas) : null;
  const preview = document.createElement('div');
  preview.className = 'planet-preview';
  const images = new Map<number, { request?: AbortController; still?: HTMLImageElement }>();
  const pool = data.map((_, i) => ({ i, x: 0, y: 0, r: 0, opacity: 0, drift: 0 }));
  const items: Body[] = [];
  let W = 0,
    H = 0,
    dirty = true,
    center = -1;
  if (renderer) {
    layer.append(canvas);
    canvas.addEventListener('webglcontextlost', fallback);
  }
  function evict(i: number) {
    const entry = images.get(i);
    entry?.request?.abort();
    if (entry?.still) {
      if (!entry.still.complete) entry.still.removeAttribute('src');
      entry.still.remove();
    }
    renderer?.release(i);
    images.delete(i);
  }
  function clear() {
    for (const id of images.keys()) evict(id);
    canvas.removeEventListener('webglcontextlost', fallback);
    canvas.remove();
    preview.remove();
    renderer?.dispose();
    renderer = null;
  }
  function fallback() {
    clear();
    // Switch to the matching pre-rendered still, even mid-transition.
    cache(center);
    dirty = true;
    wake();
  }
  async function prepare(i: number) {
    if (!worlds[i] || images.has(i)) return;
    const file = worlds[i].name + '.webp';
    if (renderer) {
      const request = new AbortController();
      images.set(i, { request });
      let bitmap: ImageBitmap | undefined;
      try {
        renderer.upload(i);
        // Decode the compressed texture once, outside the render loop.
        const response = await fetch('assets/ascent/' + file, { signal: request.signal });
        if (!response.ok) throw Error();
        bitmap = await createImageBitmap(await response.blob());
        if (request.signal.aborted) return;
        renderer.upload(i, bitmap);
      } catch {
        if (!request.signal.aborted) fallback();
        return;
      } finally {
        bitmap?.close();
      }
    } else {
      const still = new Image();
      images.set(i, { still });
      still.alt = '';
      still.hidden = true;
      still.decoding = 'async';
      still.fetchPriority = i === center ? 'high' : 'low';
      still.src = 'assets/ascent/gl-' + file;
      try {
        await still.decode();
      } catch {
        return; // Keep the lit placeholder when the still is unavailable.
      }
      if (images.get(i)?.still !== still) return;
      layer.append(still);
    }
    dirty = true;
    wake();
  }
  function cache(index: number) {
    center = index;
    for (const id of images.keys()) {
      if (Math.abs(id - index) > 1) evict(id);
    }
    void prepare(index);
    void prepare(index + 1);
    void prepare(index - 1);
  }
  function resize(width: number, height: number) {
    if (W === width && H === height) return;
    W = width;
    H = height;
    if (renderer) {
      const ratio = Math.min(devicePixelRatio || 1, 2, 2320 / W, 1550 / H, Math.sqrt(2500000 / (W * H)));
      canvas.width = Math.round(W * ratio);
      canvas.height = Math.round(H * ratio);
    }
    let seed = 85423;
    function rnd() {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    }
    const dpr = Math.min(devicePixelRatio || 1, 1.7, Math.sqrt(1800000 / (W * H)));
    stars.width = W * dpr * 1.16;
    stars.height = H * dpr * 1.25;
    stars.style.width = '116%';
    stars.style.height = '125%';
    stars.style.left = '-8%';
    stars.style.top = '-12.5%';
    const c = stars.getContext('2d');
    if (!c) return;
    c.scale(dpr, dpr);
    for (let i = 0; i < (W * H) / 940; i++) {
      const x = W * 1.16 * rnd(),
        y = H * 1.25 * rnd(),
        s = 0.25 + Math.pow(rnd(), 10) * 1.08;
      c.fillStyle = 'rgba(201,220,255,' + (0.18 + rnd() * 0.68) + ')';
      c.beginPath();
      c.arc(x, y, s, 0, 2 * Math.PI);
      c.fill();
      if (i % 51 === 0) {
        const g = c.createRadialGradient(x, y, 0, x, y, s * 9);
        g.addColorStop(0, '#c6dcff66');
        g.addColorStop(1, '#92b2ff00');
        c.fillStyle = g;
        c.fillRect(x - s * 9, y - s * 9, 18 * s, 18 * s);
      }
    }
    dirty = true;
  }
  function position(p: number, px: number, py: number, mobile: boolean, reduce: boolean) {
    const index = Math.max(0, Math.round(p) - earth);
    if (index !== center) cache(index);
    dirty = true;
    stars.style.transform = 'translate3d(' + -px * 14 + 'px,' + ((p - 8.5) * H * 0.021 - py * 10) + 'px,0)';
    // Keep a gap above the selector, including in landscape on phones.
    const base = mobile
      ? Math.min(0.275 * W, (H < 740 ? 0.117 : 0.13) * H)
      : Math.min(0.208 * W, (H < 591 ? 0.245 : 0.299) * H);
    const cx = (mobile ? 0.5 : 0.72) * W + px * 18,
      cy = (mobile ? (H < 740 ? 0.687 : 0.672) : 0.463) * H + py * 17;
    items.length = 0;
    for (let i = 0; i <= 6; i++) {
      const delta = p - (i + 6);
      if (Math.abs(delta) > 1) continue;

      const entry = i === 0 && delta < 0;
      const a = smooth(clamp((Math.abs(delta) - 0.17) / 0.75));
      let x = cx + (delta > 0 ? 1 : -1) * a * W * 0.16,
        y = cy + Math.sign(delta) * a * H * 0.76;
      let r = base * data[i][0] * (1 - 0.78 * a),
        opacity = 1 - smooth(clamp((a - 0.48) / 0.47));
      if (entry) {
        const z = smooth(clamp(-delta));
        x = mix(cx, W * 0.68, z);
        y = mix(cy, H * 1.52, z);
        r = mix(base, H * 1.17, z);
        opacity = smooth(clamp((1 - z) * 3.5));
      }
      if (opacity > 0.001) {
        const body = pool[i];
        body.x = x;
        body.y = y;
        body.r = r;
        body.opacity = opacity;
        body.drift = reduce ? 0 : delta * 0.068 + px * 0.035;
        items.push(body);
      }
    }
  }
  function render(clock: number, reduce: boolean) {
    if (!dirty && (reduce || !renderer)) return;
    dirty = false;
    if (renderer) {
      renderer.draw(items, reduce ? 0 : clock, W, H);
      return;
    }
    // An offline or pending still should never leave an empty stage.
    const body = pool[center];
    if (items.includes(body) && !images.get(center)?.still?.parentNode) {
      if (!preview.parentNode) layer.append(preview);
      preview.style.backgroundColor = worlds[center].tint;
      place(preview, body, body.r, 128);
    } else preview.remove();
    for (const [id, entry] of images) {
      const img = entry.still;
      if (!img?.parentNode) continue;
      const item = pool[id];
      img.hidden = !items.includes(item);
      if (img.hidden) continue;
      place(img, item, item.r * extent(id), 768);
    }
  }
  function place(el: HTMLElement, item: Body, radius: number, halfWidth: number) {
    el.style.opacity = String(item.opacity);
    el.style.transform =
      'translate3d(' +
      (item.x - radius) +
      'px,' +
      (item.y - radius) +
      'px,0) scale(' +
      radius / halfWidth +
      ')';
  }
  return { resize, position, render, clear, prepare, sized: () => W > 0, animated: () => !!renderer };
}

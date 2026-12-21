import {
  buildTrail,
  cameraFrames,
  clamp,
  earth,
  last,
  mix,
  sceneProgress,
  smooth,
  stops,
  strideFor,
  summit
} from './geometry';
import { createOrbits } from './orbits';

interface Trip {
  start: number;
  end: number;
  time: number;
  duration: number;
}
interface Callbacks {
  chapter(index: number): void;
  depth(scroll: number, total: number): void;
  motion(reduced: boolean): void;
  visibility(): void;
}

/** Owns only the scene, native input and frame clock. Run outside Angular.
 * Chapter updates are discrete, all other animation stays on the render side. */
export function createJourney(host: HTMLElement, callbacks: Callbacks) {
  const one = <T extends HTMLElement = HTMLElement>(selector: string) => host.querySelector<T>(selector)!;
  const view = one('#view'),
    camera = one('#camera'),
    land = one('#land'),
    sky = one('#cosmos'),
    atmosphere = one('#atmosphere'),
    beacons = one('#beacons'),
    scrollRange = one('#scroll'),
    chapter = one('#chapter'),
    next = one('#next span');
  const buttons = Array.from(beacons.querySelectorAll('button'));
  const sparks = Array.from(host.querySelectorAll<HTMLElement>('.spark'));
  const trail = buildTrail(one<HTMLCanvasElement>('#path'));
  const events = new AbortController();
  const { signal } = events;
  const prefer = matchMedia('(prefers-reduced-motion: reduce)');
  let manualReduction = false;
  try {
    manualReduction = localStorage.getItem('geminiMotion') === 'reduce';
  } catch {}
  let reduced = prefer.matches || manualReduction;
  let W = 0,
    H = 0,
    portrait = false,
    stride = 1;
  let frames: ReturnType<typeof cameraFrames>;
  let orbits: ReturnType<typeof createOrbits> | undefined;
  let progress = 0,
    target = 0,
    current = -1,
    trip: Trip | null = null;
  let previous = 0,
    clock = 0,
    request = 0,
    mouseX = 0,
    mouseY = 0,
    px = 0,
    py = 0,
    paused = false;
  let warmup = 0;
  let release = 0;
  let textAnimation: Animation | undefined;
  let actionAnimation: Animation | undefined;
  const stars = one<HTMLCanvasElement>('#stars');
  const stage = one('#planetStage');
  const restoration = history.scrollRestoration;
  history.scrollRestoration = 'manual';

  function layout() {
    if (paused) return; // The on-screen keyboard must not move the mountain.
    W = window.innerWidth;
    H = window.innerHeight;
    portrait = W <= H;
    stride = strideFor(H);
    scrollRange.style.height = stride * last + H + 'px';
    frames = cameraFrames(W, H);
    if (progress >= summit - 1) orbits?.resize(W, H);
    window.scrollTo(0, Math.round(target * stride));
    refresh();
    wake();
  }

  function setChapter(index: number) {
    if (index === current) return;
    const prev = current;
    current = index;
    clearTimeout(release);
    if (index === 0 && orbits) {
      // A quick reversal stays instant. At rest, return the orbital GPU
      // buffers and decoded images to the browser.
      release = window.setTimeout(() => {
        orbits?.clear();
        orbits = undefined;
        stars.width = stars.height = 1;
      }, 10000);
    }
    callbacks.chapter(index);
    if (!reduced && prev !== -1) {
      textAnimation?.cancel();
      actionAnimation?.cancel();
      textAnimation = chapter.animate(
        [
          { opacity: 0, transform: 'translateY(' + (index > prev ? 15 : -15) + 'px)' },
          { opacity: 1, transform: 'translateY(0)' }
        ],
        { duration: 380, easing: 'cubic-bezier(.17,.7,.23,1)' }
      );
      actionAnimation = next.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 360 });
    }
  }

  function prepareRenderer() {
    orbits ??= createOrbits(stage, stars, wake);
  }

  // Context creation and shader linking can block for several frames. Warm
  // the tiny, texture-free renderer between moves, not during the climb.
  function warmRenderer() {
    warmup = 0;
    if (current >= 2 && !paused && !document.hidden && !trip && progress === target) {
      if (!orbits) prepareRenderer();
      else orbits.resize(W, H);
    }
  }

  function refresh() {
    const p = sceneProgress(progress, reduced),
      idx = Math.round(p);
    setChapter(idx);
    if (p >= summit - 1) {
      prepareRenderer();
      orbits?.resize(W, H);
      if (p <= summit) void orbits?.prepare(0);
    }
    land.style.visibility = p < earth ? 'visible' : 'hidden';
    sky.style.visibility = p > summit ? 'visible' : 'hidden';
    if (p > summit) orbits?.position(p, px, py, portrait, reduced);
    if (p >= earth) return;
    const lift = smooth(clamp(p - summit)),
      ascent = Math.min(p, summit);
    land.style.opacity = String(1 - smooth(clamp((p - 5.16) / 0.75)));
    const j = Math.floor(ascent),
      k = Math.min(j + 1, summit);
    const t = mix(ascent - j, smooth(ascent - j), 0.52);
    let { x, y, z, sy } = frames[j];
    x = mix(x, frames[k].x, t) + px * 9 * clamp(p);
    y = mix(y, frames[k].y, t) + py * 6 * clamp(p) + lift * H * 0.86;
    z = mix(z, frames[k].z, t);
    sy = mix(sy, frames[k].sy, t);
    x = clamp(x, W - z * 1672, 0);
    if (!portrait) y = Math.max(H - sy * 941, y);
    camera.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) scale(' + z + ',' + sy + ')';
    atmosphere.style.opacity = String(clamp(p));
    beacons.style.opacity = String(1 - lift);
    for (let i = 0; i < buttons.length; i++) {
      const b = buttons[i];
      const sx = x + stops[i].x * z,
        ey = y + stops[i].y * sy;
      const visible =
        idx < earth &&
        sx > 0 &&
        sx < W &&
        ey > H * 0.095 &&
        (portrait || sx < W * 0.68 || ey > 0.045 * H + 65) &&
        ey < H * 0.91 &&
        (!portrait || ey > H * (p < 0.45 ? 0.405 : 0.51));
      if (b.hidden === visible) b.hidden = !visible;
      if (!visible) continue;
      b.style.transform = 'translate3d(' + sx + 'px,' + ey + 'px,0)';
      b.classList.toggle('flip', sx > W - (portrait ? 130 : 190));
    }
    if (trail && !reduced) {
      const { pathTable, distances } = trail;
      const a = pathTable[Math.round(mix(distances[j], distances[k], t))];
      sparks[0].style.transform = 'translate3d(' + a.x + 'px,' + a.y + 'px,0) scale(' + 1.15 / z + ')';
      sparks[0].style.opacity = ascent % 1 === 0 ? '0' : '1';
    }
  }
  function glimmers() {
    if (!trail) return;
    const n = trail.pathTable.length - 1;
    for (let i = 1; i < sparks.length; i++) {
      const u = (clock * 0.000052 + i * 0.251) % 1;
      const a = trail.pathTable[Math.floor(n * u)];
      sparks[i].style.transform =
        'translate3d(' + a.x + 'px,' + a.y + 'px,0) scale(' + (1.07 - u * 0.71) + ')';
      sparks[i].style.opacity = String(Math.min(1, u * 14, (1 - u) * 18));
    }
  }

  function wake() {
    if (!request && !paused && !document.hidden && !signal.aborted) request = requestAnimationFrame(tick);
  }
  function tick(time: number) {
    request = 0;
    if (paused || document.hidden) return;
    const dt = Math.min(64, time - previous || 16);
    previous = time;
    if (!reduced) clock += dt;
    const old = progress,
      ox = px,
      oy = py;
    if (trip) {
      const t = clamp((time - trip.time) / trip.duration);
      progress = mix(trip.start, trip.end, smooth(t));
      if (t >= 1) {
        progress = target = trip.end;
        trip = null;
      }
    } else if (Math.abs(progress - target) > 0.0001 && !reduced)
      progress += (target - progress) * (1 - Math.exp(-dt / 82));
    else progress = target;
    const damping = 1 - Math.exp(-dt / 330);
    px = mix(px, mouseX, damping);
    py = mix(py, mouseY, damping);
    if (Math.abs(px - mouseX) < 0.0005) px = mouseX;
    if (Math.abs(py - mouseY) < 0.0005) py = mouseY;
    if (old !== progress || ox !== px || oy !== py) refresh();
    // Allocate the orbital canvas and draw stars in a separate idle slot.
    if (!warmup && current >= 2 && !trip && progress === target && !orbits?.sized()) {
      warmup =
        typeof window.requestIdleCallback === 'function'
          ? window.requestIdleCallback(warmRenderer)
          : window.setTimeout(warmRenderer, 0);
    }
    if (progress < earth && !reduced) glimmers();
    if (progress > summit) orbits?.render(clock, reduced);
    if (
      trip ||
      progress !== target ||
      px !== mouseX ||
      py !== mouseY ||
      (!reduced && (progress < earth || orbits?.animated()))
    )
      wake();
  }
  function jump(index: number) {
    index = clamp(index, 0, last);
    const distance = Math.abs(index - progress);
    target = index;
    window.scrollTo(0, index * stride);
    if (reduced || distance > 1.8 || distance < 0.001) {
      trip = null;
      progress = index;
      refresh();
      if (!reduced && distance > 1.8)
        view.animate([{ opacity: 0.12 }, { opacity: 1 }], { duration: 520, easing: 'ease-out' });
    } else
      trip = {
        start: progress,
        end: index,
        time: performance.now(),
        duration: index === earth || index === summit ? 1190 : 950
      };
    wake();
  }
  function motion(value: boolean, persist = true) {
    reduced = value;
    if (persist) {
      manualReduction = value;
      try {
        localStorage.setItem('geminiMotion', reduced ? 'reduce' : 'full');
      } catch {}
    }
    mouseX = mouseY = px = py = 0;
    progress = target;
    trip = null;
    if (reduced) {
      for (const el of [view, chapter, next]) el.getAnimations().forEach((a) => a.cancel());
      sparks.forEach((el) => (el.style.opacity = '0'));
    }
    callbacks.motion(reduced);
    refresh();
    wake();
  }
  window.addEventListener(
    'scroll',
    () => {
      if (paused) return;
      const v = clamp(scrollY / stride, 0, last);
      callbacks.depth(scrollY, stride * last);
      if (Math.abs(v - target) < 0.003) return;
      trip = null;
      target = v;
      wake();
    },
    { passive: true, signal }
  );
  window.addEventListener('resize', layout, { signal });
  window.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType !== 'mouse' || reduced || portrait || paused) return;
      mouseX = e.clientX / W - 0.5;
      mouseY = e.clientY / H - 0.5;
      wake();
    },
    { passive: true, signal }
  );
  document.addEventListener(
    'visibilitychange',
    () => {
      if (!document.hidden) wake();
      callbacks.visibility();
    },
    { signal }
  );
  document.addEventListener(
    'keydown',
    (e) => {
      if (
        paused ||
        e.defaultPrevented ||
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        e.shiftKey ||
        (e.target instanceof HTMLElement && e.target.closest('input,textarea,select,[contenteditable]'))
      )
        return;
      let index = trip?.end ?? current;
      if (['ArrowDown', 'ArrowRight', 'PageDown'].includes(e.key)) index++;
      else if (['ArrowUp', 'ArrowLeft', 'PageUp'].includes(e.key)) index--;
      else if (e.key === 'Home') index = 0;
      else if (e.key === 'End') index = last;
      else return;
      e.preventDefault();
      jump(index);
    },
    { signal }
  );
  prefer.addEventListener('change', () => motion(prefer.matches || manualReduction, false), { signal });
  callbacks.motion(reduced);
  layout();
  return {
    jump,
    motion,
    pause(value: boolean) {
      paused = value;
      if (!paused) layout();
    },
    destroy() {
      events.abort();
      cancelAnimationFrame(request);
      if (warmup) {
        if (typeof window.cancelIdleCallback === 'function') window.cancelIdleCallback(warmup);
        else clearTimeout(warmup);
      }
      clearTimeout(release);
      actionAnimation?.cancel();
      textAnimation?.cancel();
      orbits?.clear();
      history.scrollRestoration = restoration;
    }
  };
}

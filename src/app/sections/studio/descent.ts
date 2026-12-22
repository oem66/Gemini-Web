import { clamp, smooth } from '../../ascent/geometry';

// Scrolling past the introduction takes the visitor from orbit to the surface.
// A brief overlap hides the seam between the globe and its habitat.
export function descent(progress: number, reduced: boolean) {
  if (reduced) {
    return { scale: 1, planet: progress < 0.5 ? 1 : 0, life: progress < 0.5 ? 0 : 1 };
  }
  const distance = smooth(clamp(progress / 0.86));
  return {
    scale: Math.pow(4.8, distance),
    planet: 1 - smooth(clamp((progress - 0.47) / 0.32)),
    life: smooth(clamp((progress - 0.33) / 0.37))
  };
}

// The scroller lives in the Studio dialog, independent of the home camera.
// Read dimensions only on resize, direct navigation or disclosure changes.
export function createDescent(
  viewport: HTMLElement,
  reduced: () => boolean,
  activate: (index: number) => void
) {
  const scenes = Array.from(viewport.querySelectorAll<HTMLElement>('.world'), (world) => ({
    world,
    hero: world.querySelector<HTMLElement>('.orbit')!,
    caption: world.querySelector<HTMLElement>('aside')!,
    stage: world.querySelector<HTMLElement>('.scene')!,
    top: 0,
    height: 0,
    crossing: 0,
    progress: -1
  }));
  let frame = 0;
  let current = -1;
  let height = 0;
  let width = 0;
  let lastY = 0;

  function draw() {
    frame = 0;
    if (!height) return;
    // A shorter document can clamp scrollTop before ResizeObserver runs.
    // Keep the last reading position until the new offsets are available.
    if (width !== viewport.clientWidth || height !== viewport.clientHeight) {
      measure();
      return;
    }
    const y = viewport.scrollTop;
    lastY = y;
    let index = scenes.length - 1;
    while (index > 0 && scenes[index].top > y + height * 0.42) index--;
    if (index >= 0 && index !== current) {
      current = index;
      activate(index);
    }
    for (const scene of scenes) {
      const offset = y - scene.top;
      if (offset < -height || offset > scene.height) continue;
      const progress = clamp(offset / scene.crossing);
      if (scene.progress === progress) continue;
      scene.progress = progress;
      const staticView = reduced();
      const { scale, planet, life } = descent(progress, staticView);
      // Fade the orbital data before it would cross the illuminated limb.
      const label = staticView ? Number(progress < 0.15) : 1 - smooth(clamp(progress / 0.19));
      scene.hero.style.setProperty('--label', String(label));
      scene.hero.classList.toggle('departed', !label);
      scene.caption.style.opacity = String(staticView ? life : smooth(clamp((progress - 0.7) / 0.2)));
      const style = scene.stage.style;
      style.setProperty('--zoom', String(scale));
      style.setProperty('--orbital', String(planet));
      style.setProperty('--life', String(life));
    }
  }

  function requestDraw() {
    if (!frame) frame = requestAnimationFrame(draw);
  }

  function measure() {
    // Rotation reflows every preceding story. Anchor the current orbit or
    // reading position to its new size without moving it on disclosure toggles.
    const active = scenes[current];
    const resized = height !== viewport.clientHeight || width !== viewport.clientWidth;
    width = viewport.clientWidth;
    height = viewport.clientHeight;
    if (!height) return;
    let crossing = 0;
    let reading = 0;
    if (active && resized) {
      const previous = lastY - active.top;
      // Smooth scrolling can finish a few CSS pixels short during rotation.
      const offset = Math.abs(previous - active.crossing) < 6 ? active.crossing : previous;
      crossing = Math.min(1, offset / active.crossing);
      reading = Math.max(0, offset - active.crossing) / (active.height - active.crossing);
    }
    for (const scene of scenes) {
      scene.top = scene.world.offsetTop;
      scene.height = scene.world.offsetHeight;
      scene.crossing = scene.hero.offsetHeight;
      scene.progress = -1;
    }
    if (active && resized) {
      const top = active.top + crossing * active.crossing + reading * (active.height - active.crossing);
      viewport.scrollTo({ top, behavior: 'instant' });
    }
    requestDraw();
  }

  const observer = new ResizeObserver(measure);
  observer.observe(viewport);
  scenes.forEach(({ world }) => observer.observe(world));
  viewport.addEventListener('scroll', requestDraw, { passive: true });

  return {
    enter(index: number) {
      current = -1;
      measure();
      current = index;
      viewport.scrollTo({ top: scenes[index].top, behavior: 'instant' });
      cancelAnimationFrame(frame);
      draw();
    },
    move(index: number, surface: boolean) {
      const scene = scenes[index];
      viewport.scrollTo({
        top: scene.top + (surface ? scene.crossing : 0),
        behavior: reduced() ? 'instant' : 'smooth'
      });
    },
    measure,
    destroy() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      viewport.removeEventListener('scroll', requestDraw);
    }
  };
}

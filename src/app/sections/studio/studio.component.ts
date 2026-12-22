import {
  Component,
  DestroyRef,
  ElementRef,
  NgZone,
  computed,
  effect,
  inject,
  input,
  output,
  viewChild
} from '@angular/core';
import { AnalyticsService } from '../../core/analytics.service';
import { LanguageService } from '../../core/language.service';
import { FaqComponent } from '../faq/faq.component';
import { createDescent } from './descent';
import { destinations, planetSlug, studioPages } from './worlds';

@Component({
  selector: 'app-studio',
  standalone: true,
  imports: [FaqComponent],
  templateUrl: './studio.component.html',
  styleUrl: './studio.component.scss'
})
export class StudioComponent {
  private readonly analytics = inject(AnalyticsService);
  private readonly seen = new Set<string>();
  private readonly zone = inject(NgZone);
  private readonly viewport = viewChild.required<ElementRef<HTMLElement>>('viewport');
  private readonly nav = viewChild.required<ElementRef<HTMLElement>>('nav');
  private readonly language = inject(LanguageService);
  private director?: ReturnType<typeof createDescent>;
  readonly t = this.language.t;
  readonly page = input.required<string>();
  readonly reduced = input(false);
  readonly navigate = output<string>();
  readonly scrolled = output<string>();
  readonly process = output<void>();
  readonly year = new Date().getFullYear();
  readonly active = computed(() => studioPages.indexOf(this.page()));
  readonly worlds = computed(() => {
    const t = this.t();
    return destinations.map((world) => {
      const id = world.id;
      const slug = planetSlug(world.name);
      const label =
        t.header.nav.find((item) => item.id === id)?.label ??
        (id === 'shift' ? t.studio.impact : t.ascent.studio);
      const title =
        id === 'studio'
          ? t.ascent.small + '\n' + t.ascent.big
          : id === 'shift'
            ? t.hero.title.join(' ').replace(/\.$/, '')
            : t[id].title;
      return {
        ...world,
        label,
        title,
        intro: id === 'studio' ? t.ascent.description : t[id].copy,
        period: world.days.toLocaleString(this.language.locale()),
        story: t.studio[id],
        asset: 'assets/studio/' + slug,
        source: 'https://science.nasa.gov/exoplanet-catalog/' + slug + '/'
      };
    });
  });

  constructor() {
    effect(() => {
      this.reduced();
      this.zone.runOutsideAngular(() => this.director?.measure());
    });
    inject(DestroyRef).onDestroy(() => this.stop());
  }

  // Called once the native dialog has dimensions, including on deep links.
  enter(id: string) {
    const index = studioPages.indexOf(id);
    this.focusTitle(index, false);
    this.zone.runOutsideAngular(() => {
      this.director ??= createDescent(this.viewport().nativeElement, this.reduced, (i) => {
        this.centerLink(i);
        this.zone.run(() => this.scrolled.emit(studioPages[i]));
      });
      this.director.enter(index);
      this.centerLink(index);
    });
  }

  stop() {
    this.director?.destroy();
    this.director = undefined;
  }

  private centerLink(index: number) {
    const nav = this.nav().nativeElement;
    const link = nav.querySelectorAll('a')[index];
    if (link) nav.scrollLeft = link.offsetLeft - (nav.clientWidth - link.offsetWidth) / 2;
  }

  move(index: number, surface: boolean) {
    this.director?.move(index, surface);
    this.focusTitle(index, surface);
  }

  private focusTitle(index: number, surface: boolean) {
    const world = this.viewport().nativeElement.querySelectorAll('.world')[index];
    world.querySelector<HTMLElement>(surface ? '.field-notes' : 'h2')?.focus({ preventScroll: true });
  }

  viewed(event: Event, key: string) {
    if ((event.target as HTMLDetailsElement).open && !this.seen.has(key)) {
      this.seen.add(key);
      this.analytics.capture('service_viewed', { service: key });
    }
  }
}

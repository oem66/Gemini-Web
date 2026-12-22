import {
  ChangeDetectorRef,
  Component,
  DestroyRef,
  ElementRef,
  NgZone,
  afterNextRender,
  computed,
  inject,
  signal,
  viewChild
} from '@angular/core';
import { AnalyticsService } from './core/analytics.service';
import { LanguageService } from './core/language.service';
import { ThemeService, THEME_ORDER } from './core/theme.service';
import { ContactComponent } from './sections/contact/contact.component';
import { StudioComponent } from './sections/studio/studio.component';
import { studioPages } from './sections/studio/worlds';
import { LanguageOptionsComponent } from './layout/language-options.component';
import { earth, last, stops, worlds } from './ascent/geometry';
import { createJourney } from './ascent/journey';
import { Soundscape } from './ascent/soundscape';

const panels: readonly string[] = [...studioPages, 'route', 'read', 'preferences', 'contact'];

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [LanguageOptionsComponent, ContactComponent, StudioComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
  host: { '[class.reduce]': 'reduced()', '[class.paused]': '!!panel()' }
})
export class AppComponent {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly zone = inject(NgZone);
  private readonly changes = inject(ChangeDetectorRef);
  private readonly destroyRef = inject(DestroyRef);
  private readonly analytics = inject(AnalyticsService);
  private readonly modal = viewChild.required<ElementRef<HTMLDialogElement>>('modal');
  private readonly studioView = viewChild.required(StudioComponent);
  private journey?: ReturnType<typeof createJourney>;
  private sound?: Soundscape;
  private opener?: HTMLElement;
  readonly language = inject(LanguageService);
  readonly theme = inject(ThemeService);
  readonly themes = THEME_ORDER;
  readonly t = this.language.t;
  readonly a = computed(() => this.t().ascent);
  readonly index = signal(0);
  readonly chapter = computed(() => this.a().chapters[this.index()]);
  readonly headline = computed(() => [this.chapter().first, this.chapter().second].filter(Boolean).join('\n'));
  readonly last = last;
  readonly earth = earth;
  readonly stops = stops;
  readonly worlds = worlds;
  readonly altitudes = computed(() =>
    stops.map((s) => s.altitude.toLocaleString(this.language.locale()) + ' m')
  );
  readonly reduced = signal(false);
  readonly audio = signal<'off' | 'on' | 'error'>('off');
  readonly panel = signal('');
  readonly studio = computed(() => studioPages.some((id) => this.panel() === id));
  readonly dialogLabel = computed(() => {
    switch (this.panel()) {
      case 'route':
        return this.a().route;
      case 'shift':
        return this.t().studio.impact;
      case 'read':
        return this.a().read;
      case 'preferences':
        return this.t().footer.settingsLabel;
      case 'contact':
        return this.t().header.cta;
      default:
        return this.t().header.nav.find((i) => i.id === this.panel())?.label ?? this.a().about;
    }
  });
  constructor() {
    afterNextRender(() => {
      this.analytics.setContext({
        site_language: this.language.lang(),
        theme_preference: this.theme.preference(),
        resolved_theme: this.theme.theme()
      });
      this.analytics.startEngagementTracking();
      this.zone.runOutsideAngular(() => {
        this.journey = createJourney(this.host, {
          chapter: (i) =>
            this.zone.run(() => {
              this.index.set(i);
              this.sound?.chime(i);
              this.analytics.trackSectionViewed(
                i === 0 ? 'top' : i < earth ? 'approach' : worlds[i - earth].name
              );
            }),
          depth: (scroll, total) => this.analytics.trackScrollPosition(scroll, total, 0),
          motion: (value) => this.zone.run(() => this.reduced.set(value)),
          visibility: () => this.sound?.visibility()
        });
      });
      window.addEventListener('hashchange', this.followHash);
      this.followHash();
      this.destroyRef.onDestroy(() => {
        window.removeEventListener('hashchange', this.followHash);
        this.journey?.destroy();
        this.sound?.destroy();
      });
    });
  }

  private readonly followHash = () => {
    const id = location.hash.slice(1);
    if (panels.includes(id)) this.open(id, undefined, false);
    else {
      this.close(false);
      if (id === 'top') this.jump(0);
      if (id === 'main') this.skip();
    }
  };

  open(id: string, event?: Event, update = true) {
    if (!panels.includes(id)) return;
    const modal = this.modal().nativeElement;
    if (!modal.open) {
      // Safari does not focus buttons clicked with a pointer.
      const trigger = event?.currentTarget ?? document.activeElement;
      this.opener = trigger instanceof HTMLElement ? trigger : undefined;
      this.journey?.pause(true);
    }
    if (update && location.hash !== '#' + id) {
      if (modal.open) history.replaceState(history.state, '', '#' + id);
      else {
        // Returning from the map must not replay a previous skip or home link.
        if (location.hash === '#top' || location.hash === '#main') {
          history.replaceState(history.state, '', location.pathname + location.search);
        }
        history.pushState({ geminiDialog: true }, '', '#' + id);
      }
    }
    if (this.studio() && !studioPages.includes(id)) this.studioView().stop();
    this.panel.set(id);
    this.analytics.trackSectionViewed(id);
    if (update)
      this.analytics.capture('navigation_clicked', { location: modal.open ? 'menu' : 'header', target: id });
    if (id === 'route') this.analytics.capture('mobile_menu_opened');
    this.changes.detectChanges();
    if (!modal.open) modal.showModal();
    modal.scrollTop = 0;
    if (this.studio()) this.studioView().enter(id);
    else modal.querySelector<HTMLElement>('.close')?.focus({ preventScroll: true });
  }

  studioScrolled(id: string) {
    if (!this.studio() || id === this.panel()) return;
    this.panel.set(id);
    this.analytics.trackSectionViewed(id);
    history.replaceState(history.state, '', '#' + id);
  }

  // Returning false from an Angular click binding would cancel the native
  // behavior of every label, checkbox and summary inside the dialog.
  backdrop(event: Event): void {
    if (event.target === this.modal().nativeElement) this.close();
  }

  close(update = true) {
    const modal = this.modal().nativeElement;
    if (!modal.open) return;
    if (this.panel() === 'route') this.analytics.capture('mobile_menu_closed');
    if (update && panels.includes(location.hash.slice(1))) {
      // A panel opened here has one entry. An incoming deep link has no
      // such entry, so closing it must keep the visitor on this site.
      if (history.state?.geminiDialog) history.back();
      else history.replaceState(null, '', location.pathname + location.search);
    }
    if (this.studio()) this.studioView().stop();
    modal.close();
    this.panel.set('');
    // Browser history can close the dialog outside Angular's event loop.
    // Detach the hidden scenes immediately, even if no input follows.
    this.changes.detectChanges();
    this.opener?.focus({ preventScroll: true });
    this.zone.runOutsideAngular(() => this.journey?.pause(false));
  }

  trap(event: KeyboardEvent) {
    if (event.key !== 'Tab') return;
    const modal = this.modal().nativeElement;
    const focusable = Array.from(
      modal.querySelectorAll<HTMLElement>('button:enabled,a[href],input:enabled,textarea,summary')
    ).filter((el) => el.tabIndex >= 0 && el.getClientRects().length);
    const first = focusable[0],
      last = focusable[focusable.length - 1];
    if (!first || !last) return;
    if (event.shiftKey ? document.activeElement === first : document.activeElement === last) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus();
    }
  }

  jump(i: number) {
    this.close();
    this.zone.runOutsideAngular(() => this.journey?.jump(i));
  }
  skip() {
    this.host.querySelector('main')?.focus({ preventScroll: true });
  }
  motion(value: boolean) {
    this.zone.runOutsideAngular(() => this.journey?.motion(value));
  }
  async toggleAudio() {
    try {
      this.sound ??= new Soundscape();
      const on = this.audio() !== 'on';
      await this.sound.set(on, this.index());
      this.audio.set(on ? 'on' : 'off');
    } catch {
      this.audio.set('error');
    }
  }
}

import { Component, computed, inject, input, output } from '@angular/core';
import { AnalyticsService } from '../../core/analytics.service';
import { LanguageService } from '../../core/language.service';
import { FaqComponent } from '../faq/faq.component';

export const studioPages = ['studio', 'services', 'approach', 'difference', 'faq', 'shift'] as const;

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
  readonly t = inject(LanguageService).t;
  readonly page = input.required<string>();
  readonly navigate = output<string>();
  readonly process = output<void>();
  readonly year = new Date().getFullYear();
  readonly links = computed(() => [{ id: 'studio', label: this.t().ascent.studio }, ...this.t().header.nav]);

  viewed(event: Event, key: string) {
    if ((event.target as HTMLDetailsElement).open && !this.seen.has(key)) {
      this.seen.add(key);
      this.analytics.capture('service_viewed', { service: key });
    }
  }
}

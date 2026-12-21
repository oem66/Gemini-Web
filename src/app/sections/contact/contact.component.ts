import { Component, DestroyRef, ElementRef, computed, inject, signal } from '@angular/core';
import { AnalyticsService } from '../../core/analytics.service';
import { ChoiceOption, MessageStarter, format } from '../../core/i18n';
import { LanguageService } from '../../core/language.service';
import { ContactError, ContactService } from './contact.service';
import { FormField, ProjectFormModel, STEP_COUNT } from './project-form.model';

type Status = 'editing' | 'sending' | 'sent' | 'failed';

interface RequestSummary {
  email: string;
  services: string[];
  budget: string | null;
  timeline: string | null;
}

/** Where focus goes when a field needs attention. */
const FIELD_TARGET: Record<FormField, string> = {
  services: '.chips input',
  message: '#pf-message',
  name: '#pf-name',
  email: '#pf-email'
};

@Component({
  selector: 'app-contact',
  standalone: true,
  templateUrl: './contact.component.html',
  styleUrl: './contact.component.scss'
})
export class ContactComponent {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private focusTimer = 0;
  private readonly destroyRef = inject(DestroyRef);
  private readonly contact = inject(ContactService);
  private readonly analytics = inject(AnalyticsService);
  private readonly language = inject(LanguageService);

  readonly t = this.language.t;
  readonly form = computed(() => this.t().contact.form);
  readonly model = new ProjectFormModel();
  readonly stepCount = STEP_COUNT;

  readonly status = signal<Status>('editing');
  /** +1 moving forward, −1 going back: the next step slides in from that side. */
  readonly direction = signal<1 | -1>(1);
  readonly submitted = signal<RequestSummary | null>(null);

  readonly copyState = signal<'idle' | 'copied' | 'manual'>('idle');
  readonly brief = computed(() => {
    const request = this.model.toRequest();
    const form = this.form();
    return [
      request.services.map((value) => labelFor(form.services, value)).join(', '),
      request.budget && labelFor(form.budgets, request.budget),
      request.timeline && labelFor(form.timelines, request.timeline),
      request.message,
      request.name,
      request.company,
      request.email
    ]
      .filter(Boolean)
      .join('\n');
  });

  async copyBrief(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.brief());
      this.copyState.set('copied');
    } catch {
      this.copyState.set('manual');
      this.focus('.manual-copy');
    }
  }

  readonly errors = this.model.visibleErrors;

  readonly progressText = computed(() =>
    format(this.form().progress, { current: this.model.step() + 1, total: STEP_COUNT })
  );

  readonly countText = computed(() =>
    format(this.form().messageCount, { count: this.model.messageLength() })
  );

  readonly sentCopy = computed(() => {
    const request = this.submitted();
    return request ? format(this.form().sentCopy, { email: request.email }) : '';
  });

  readonly sentLines = computed(() => {
    const request = this.submitted();
    if (!request) {
      return [];
    }
    const form = this.form();
    const lines = [request.services.map((value) => labelFor(form.services, value)).join(', ')];
    if (request.budget) {
      lines.push(`${form.budgetTitle}: ${labelFor(form.budgets, request.budget)}`);
    }
    if (request.timeline) {
      lines.push(`${form.timelineTitle}: ${labelFor(form.timelines, request.timeline)}`);
    }
    return lines;
  });

  constructor() {
    this.destroyRef.onDestroy(() => clearTimeout(this.focusTimer));
  }

  /** Enter in a single-line field moves on; on the last step it sends. */
  onSubmit(): void {
    if (this.submitted()) {
      return;
    }

    if (this.model.step() < STEP_COUNT - 1) {
      this.next();
      return;
    }

    void this.send();
  }

  next(): void {
    const step = this.model.step();
    if (this.model.next()) {
      this.direction.set(1);
      this.analytics.capture('contact_form_step_completed', { step: step + 1 });
      this.focusStep();
      return;
    }

    this.reportInvalid();
  }

  back(): void {
    this.direction.set(-1);
    this.model.back();
    this.status.set('editing');
    this.focusStep();
  }

  /** Lets the visitor go straight back to a finished step from the progress bar. */
  goTo(step: number): void {
    if (step < this.model.step()) {
      this.direction.set(-1);
      this.model.step.set(step as 0 | 1 | 2);
      this.focusStep();
    }
  }

  useStarter(starter: MessageStarter): void {
    const current = this.model.message().trim();
    const isStarter = this.form().starters.some((item) => item.text.trim() === current);
    this.model.message.set(
      current.length === 0 || isStarter ? starter.text : `${current}\n\n${starter.text}`
    );

    const textarea = this.host.querySelector<HTMLTextAreaElement>('#pf-message');
    if (textarea) {
      textarea.value = this.model.message();
      textarea.focus();
      textarea.setSelectionRange(textarea.value.length, textarea.value.length);
    }
  }

  /** Cmd/Ctrl + Enter in the message moves on, as it does in most composers. */
  onMessageKeydown(event: KeyboardEvent): void {
    if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
      event.preventDefault();
      this.next();
    }
  }

  startOver(): void {
    this.submitted.set(null);
    this.status.set('editing');
    this.direction.set(1);
    this.focusStep();
  }

  private async send(): Promise<void> {
    if (!this.model.validateAll()) {
      const step = this.model.firstInvalidStep();
      if (step !== null && step !== this.model.step()) {
        this.direction.set(-1);
        this.model.step.set(step);
      }
      this.reportInvalid();
      return;
    }

    const request = this.model.toRequest();
    const language = this.language.lang();
    this.status.set('sending');
    this.submitted.set({
      email: request.email,
      services: request.services,
      budget: request.budget,
      timeline: request.timeline
    });
    this.focus('.sent-title');

    try {
      // Bots fill the hidden field. They get a success screen and nothing is sent.
      if (!this.model.isLikelyBot()) {
        await this.contact.send(request, language);
      }

      this.analytics.capture('contact_form_submitted', {
        services: request.services,
        budget: request.budget ?? 'not_specified',
        timeline: request.timeline ?? 'not_specified',
        language
      });

      this.copyState.set('idle');
      this.model.reset();
      this.status.set('sent');
    } catch (error) {
      const restoreFocus = this.host.contains(this.host.ownerDocument.activeElement);
      this.status.set('failed');
      this.submitted.set(null);
      if (restoreFocus) {
        this.focus('.submit', false);
      }
      this.analytics.capture('contact_form_failed', {
        reason: error instanceof ContactError ? error.reason : 'unknown'
      });
    }
  }

  private reportInvalid(): void {
    const field = this.model.firstInvalidField();
    this.analytics.capture('contact_form_validation_failed', { step: this.model.step() + 1, field });
    if (field) {
      this.focus(FIELD_TARGET[field]);
    }
  }

  private focusStep(): void {
    this.focus('.step-title');
  }

  // Only move the form's scroll container. The document drives the ascent.
  private focus(selector: string, reposition = true): void {
    clearTimeout(this.focusTimer);
    this.focusTimer = window.setTimeout(() => {
      const target = this.host.querySelector<HTMLElement>(selector);
      if (!target || this.host.closest('dialog:not([open])')) return;
      target.focus({ preventScroll: true });
      target.scrollIntoView({ block: reposition ? 'center' : 'nearest', behavior: 'instant' });
      if (target instanceof HTMLTextAreaElement && target.readOnly) target.select();
    });
  }
}

function labelFor(options: ChoiceOption[], value: string): string {
  return options.find((option) => option.value === value)?.label ?? value;
}

import { Component, inject, output } from '@angular/core';
import { LanguageService } from '../core/language.service';
import { LanguageCode } from '../core/i18n';

@Component({
  selector: 'app-language-options',
  standalone: true,
  host: {
    role: 'group',
    '[attr.aria-label]': 'language.t().header.languageLabel'
  },
  template: `
    @for (option of language.languages; track option.code) {
      <button
        type="button"
        [attr.aria-pressed]="language.lang() === option.code"
        [attr.aria-label]="option.name"
        [attr.lang]="option.code"
        [title]="option.name"
        (click)="choose(option.code)"
      >
        <img class="language-flag" [src]="'assets/flags/' + option.flag + '.svg'" width="24" height="16" alt="" />
      </button>
    }
  `,
  styleUrl: './language-options.component.scss'
})
export class LanguageOptionsComponent {
  readonly language = inject(LanguageService);
  readonly chosen = output<void>();

  choose(code: LanguageCode): void {
    void this.language.set(code);
    this.chosen.emit();
  }
}

import { Component } from '@angular/core';

/** The Gemini SWE logo, traced from the supplied artwork to preserve the lettering. */
@Component({
  selector: 'app-brand-mark',
  standalone: true,
  template: `
    <svg viewBox="0 0 1094 199" aria-hidden="true" focusable="false">
      <path fill="var(--brand-ink)" d="M1 137 89 21C99 8 110 1 126 1H232L194 50H145C130 50 123 55 114 67L62 137Z" />
      <path fill="var(--brand-metal)" d="M50 198 88 148H137C151 148 158 142 167 131L220 65H282L194 178C183 192 173 198 158 198Z" />
      <path fill="var(--brand-red)" d="M124 79H161L158.5 116H121Z" />
      <g fill="var(--brand-ink)">
        <path d="M346 138.2C318.1 130.9 305.3 97.9 319.5 70 332 45.6 373.6 39 394.6 58.2 400.6 63.7 404.1 70.4 405 73.3L386.6 78C378 64 358.6 60.4 344.5 70 331.6 78.8 330.2 103.7 341.9 115.1 355 127.8 380.7 125.2 387.8 105H363V88H408V99C406.7 130.5 378.2 146.6 346 138.2Z" />
        <path d="M423 49H490V66H442V85H487V102H442V121H491V138H423Z" />
        <path d="M507 49H529.5L557 98 583.7 49H607V138H588V79.5L563.8 122H549.5L526 79.5V138H507Z" />
        <path d="M625 49H644V138H625ZM764 49H783V138H764Z" />
        <path d="M663 49H683L725.5 107V49H745V138H724.2L682 79.7V138H663Z" />
        <path d="M847.2 138.5C833.8 135.5 826.3 127.7 823.4 116.4L833.1 113.1C839.8 135.1 877.5 135.6 879.7 115.6 880.8 106.1 876.1 102.4 856.5 97.5 833.6 91.7 826 85.3 826 72 826 44 879.7 37.8 889 68.5L879 72.4C872.5 51.9 837 54.6 837 71.7 837 80 840.7 82.6 859.1 87.5 881.2 93.4 887.7 97.8 890.1 108.7 894.7 129.3 873 144.4 847.2 138.5Z" />
        <path d="M895 49H906.3L927.9 120.2 950.5 49H961.4L982.9 120.2 1005.4 49H1016L989.3 138H977.9L956.1 67.8 933.5 138H922Z" />
        <path d="M1030 49H1092V59H1040V88H1087V98H1040V128.5H1092V138H1030Z" />
      </g>
    </svg>
  `,
  styles: [':host { display: block; }', 'svg { display: block; width: 100%; height: auto; }']
})
export class BrandMarkComponent {}

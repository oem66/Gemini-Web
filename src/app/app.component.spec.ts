import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AppComponent } from './app.component';
import { LanguageService } from './core/language.service';
import { en } from './core/i18n';

describe('AppComponent', () => {
  beforeEach(async () => {
    localStorage.removeItem('gemini-lang');
    document.documentElement.lang = 'en';

    await TestBed.configureTestingModule({
      imports: [AppComponent]
    }).compileComponents();
  });

  function render() {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    return { fixture, element: fixture.nativeElement as HTMLElement };
  }

  it('renders every section the navigation points to', () => {
    const { element } = render();
    for (const id of ['top', 'services', 'approach', 'difference', 'faq', 'contact']) {
      expect(element.querySelector(`#${id}`)).withContext(id).not.toBeNull();
    }
  });

  it('has a section for every navigation link', () => {
    const { element } = render();
    for (const item of en.header.nav) {
      expect(element.querySelector(`section#${item.id}`)).withContext(item.id).not.toBeNull();
    }
  });

  it('renders the hero headline, with a real space between its lines', () => {
    const { element } = render();
    const expected = 'Build the impossible.';
    expect(element.querySelector('h1')?.textContent?.replace(/\s+/g, ' ').trim()).toBe(expected);
  });

  it('switches content when the language changes', async () => {
    const { fixture, element } = render();
    const language = TestBed.inject(LanguageService);

    await language.set('de');
    fixture.detectChanges();
    expect(element.querySelector('h1')?.textContent).toContain('Unmögliches');
    expect(document.documentElement.lang).toBe('de');

    await language.set('fr');
    fixture.detectChanges();
    expect(element.querySelector('h1')?.textContent).toContain('l’impossible.');
  });

  it('keeps the latest choice when languages are switched quickly', async () => {
    const { fixture, element } = render();
    const language = TestBed.inject(LanguageService);

    await Promise.all([language.set('sv'), language.set('it')]);
    fixture.detectChanges();
    expect(language.lang()).toBe('it');
    expect(element.querySelector('h1')?.textContent).toContain('l’impossibile.');
  });

  it('shows no phone number, email address or location anywhere on the page', () => {
    const { element } = render();
    const text = element.textContent ?? '';
    const links = Array.from(element.querySelectorAll('a')).map((link) => link.getAttribute('href') ?? '');

    expect(text).not.toMatch(/St\.?\s*Gallen|Switzerland/i);
    expect(text).not.toMatch(/[\w.-]+@[\w-]+\.[a-z]{2,}/i);
    expect(links.filter((href) => /^(mailto|tel):/.test(href))).toEqual([]);
    expect(links.filter((href) => /facebook|instagram/.test(href))).toEqual([]);
  });

  it('shows no placeholder clients, testimonials or metrics', () => {
    const { element } = render();
    expect(element.textContent).not.toMatch(/Siemens|Bosch|Telekom|ICA Banken|Department of Justice/);
    expect(element.textContent).not.toMatch(/\d+\s?%/);
  });

  it('offers the entire route in reading order, including every outcome', () => {
    const { element } = render();
    expect(element.querySelectorAll('#routes button').length).toBe(13);
    const articles = Array.from(element.querySelectorAll('#read article'));
    expect(articles.length).toBe(13);
    en.ascent.chapters.forEach((c, i) => {
      expect(articles[i].textContent).toContain(c.copy);
      if (c.out) expect(articles[i].textContent).toContain(c.out);
    });
  });

  it('removes all mountain focus targets on a direct jump to space', () => {
    const { fixture, element } = render();
    TestBed.inject(ApplicationRef).tick();
    fixture.componentInstance.jump(9);
    fixture.detectChanges();
    expect(element.querySelector<HTMLElement>('#beacons')?.inert).toBeTrue();
    expect(element.querySelector<HTMLElement>('#beacons')?.hidden).toBeTrue();
    expect(element.querySelector('#orbit-nav [aria-current]')?.textContent).toContain('Saturn');
    fixture.componentInstance.jump(0);
    fixture.detectChanges();
    expect(element.querySelector<HTMLElement>('#beacons')?.hidden).toBeFalse();
    expect(element.querySelector<HTMLElement>('#orbit-nav')?.hidden).toBeTrue();
  });

  it('toggles motion through the native label and shares the setting between dialogs', () => {
    const { fixture, element } = render();
    TestBed.inject(ApplicationRef).tick();
    const app = fixture.componentInstance;
    const before = app.reduced();
    app.open('route', undefined, false);
    element.querySelector<HTMLLabelElement>('#route .switch')!.click();
    fixture.detectChanges();
    expect(app.reduced()).toBe(!before);
    expect(element.querySelector<HTMLInputElement>('#route input')!.checked).toBe(!before);
    app.open('preferences', undefined, false);
    expect(element.querySelector<HTMLInputElement>('#preferences input')!.checked).toBe(!before);
    app.close(false);
    localStorage.removeItem('geminiMotion');
  });

  it('returns focus and leaves the chapter alone while a dialog handles keys', () => {
    const { fixture, element } = render();
    TestBed.inject(ApplicationRef).tick();
    const button = element.querySelector<HTMLButtonElement>('#routeButton')!;
    button.focus();
    fixture.componentInstance.open('route', undefined, false);
    expect(document.activeElement).toBe(element.querySelector('.close'));
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'End' }));
    fixture.componentInstance.close(false);
    expect(document.activeElement).toBe(button);
    expect(fixture.componentInstance.index()).toBe(0);
  });

  it('loads only the open Studio world and its neighbors and releases them on exit', () => {
    const { fixture, element } = render();
    TestBed.inject(ApplicationRef).tick();
    const app = fixture.componentInstance;
    const images = () => element.querySelectorAll('app-studio img');
    const viewport = element.querySelector<HTMLElement>('app-studio .voyage')!;
    expect(images().length).toBe(0);
    app.open('approach', undefined, false);
    expect(images().length).toBe(6);
    expect(element.querySelector('#studio img')).toBeNull();
    expect(element.querySelector('#approach picture img')?.getAttribute('src')).toContain('toi-700-d-life');
    expect(element.querySelector('app-studio [aria-current]')?.getAttribute('href')).toBe('#approach');
    expect(document.activeElement).toBe(element.querySelector('#title-approach'));
    expect(viewport.scrollTop).toBe(element.querySelector<HTMLElement>('#approach')!.offsetTop);
    app.open('faq', undefined, false);
    expect(images().length).toBe(4);
    expect(viewport.scrollTop).toBe(element.querySelector<HTMLElement>('#faq')!.offsetTop);
    app.open('contact', undefined, false);
    expect(images().length).toBe(0);
    app.close(false);
  });

  it('offers the project form', () => {
    const { element } = render();
    expect(element.querySelector('#contact form')).not.toBeNull();
  });
});
